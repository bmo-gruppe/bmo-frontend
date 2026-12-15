const API_URL = "http://localhost:3000";

// BMO's farver (Chart.js kan ikke læse CSS-variabler, så de står her)
const ORANGE = "#F2672E";
const ORANGE_MOERK = "#B9480F";
const BRUN = "#2B1A10";


// Hent data når siden åbnes
visNoegletal();
visPrisModScore();
visBydele();
visOste();

// Nøgletal
function visNoegletal() {
    fetch(API_URL + "/statistik/noegletal")
        .then((response) => response.json())
        .then((tal) => {
            // MySQL sender decimaltal som tekst, så de laves om med Number()
            document.querySelector("#tal-antal").textContent = tal.antal;
            document.querySelector("#tal-gennemsnit").textContent = Number(tal.gennemsnit);
            document.querySelector("#tal-hoejeste").textContent = Number(tal.hoejeste);
            document.querySelector("#tal-billigste").textContent = Number(tal.billigste) + " kr";
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}

// Pris mod score
function visPrisModScore() {
    fetch(API_URL + "/statistik/pris-score")
        .then((response) => response.json())
        .then((steder) => {
            // Hvert sted bliver et punkt: x = pris, y = score
            const punkter = [];

            for (const sted of steder) {
                punkter.push({
                    x: Number(sted.Pris_BMO),
                    y: Number(sted.BMO_Score),
                    navn: sted.Navn
                });
            }

            const ctx = document.querySelector("#pris-score-graf").getContext("2d");

            new Chart(ctx, {
                type: "scatter",
                data: {
                    datasets: [
                        {
                            label: "Steder",
                            data: punkter,
                            backgroundColor: ORANGE,
                            pointRadius: 6
                        }
                    ]
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                // Viser stedets navn når man holder musen over en prik
                                label: (context) => {
                                    const punkt = context.raw;
                                    return punkt.navn + ": " + punkt.x + " kr, score " + punkt.y;
                                }
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: "Pris for en bolle med ost (kr)" } },
                        y: { title: { display: true, text: "BMO-score" }, min: 0, max: 6 }
                    }
                }
            });

            skrivKonklusion(punkter);
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}

// Sammenligner de billige og de dyre boller og skriver en konklusion
function skrivKonklusion(punkter) {
    const graense = 30;

    let billigSum = 0;
    let billigAntal = 0;
    let dyrSum = 0;
    let dyrAntal = 0;

    for (const punkt of punkter) {
        if (punkt.x < graense) {
            billigSum += punkt.y;
            billigAntal++;
        } else {
            dyrSum += punkt.y;
            dyrAntal++;
        }
    }

    const billigGennemsnit = (billigSum / billigAntal).toFixed(1).replace(".", ",");
    const dyrGennemsnit = (dyrSum / dyrAntal).toFixed(1).replace(".", ",");

    document.querySelector("#pris-score-konklusion").textContent =
        "Boller under " + graense + " kr får i gennemsnit " + billigGennemsnit +
        ", mens boller til " + graense + " kr eller mere får " + dyrGennemsnit + ".";
}

// Gennemsnit pr. bydel
function visBydele() {
    fetch(API_URL + "/statistik/bydele")
        .then((response) => response.json())
        .then((bydele) => {
            // Chart.js skal have navnene og tallene i to arrays
            const navne = bydele.map((bydel) => bydel.By + " (" + bydel.antal + ")");
            const gennemsnit = bydele.map((bydel) => Number(bydel.gennemsnit));

            const ctx = document.querySelector("#bydel-graf").getContext("2d");

            new Chart(ctx, {
                type: "bar",
                data: {
                    labels: navne,
                    datasets: [
                        {
                            label: "Gennemsnitlig BMO-score",
                            data: gennemsnit,
                            backgroundColor: ORANGE,
                            borderColor: BRUN,
                            borderWidth: 2,
                            borderRadius: 8
                        }
                    ]
                },
                options: {
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { min: 0, max: 6, title: { display: true, text: "BMO-score" } }
                    }
                }
            });
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}

// Gennemsnit pr. ostetype
function visOste() {
    fetch(API_URL + "/statistik/oste")
        .then((response) => response.json())
        .then((oste) => {
            const navne = oste.map((ost) => ost.Oste_type + " (" + ost.antal + ")");
            const gennemsnit = oste.map((ost) => Number(ost.gennemsnit));

            const ctx = document.querySelector("#ost-graf").getContext("2d");

            new Chart(ctx, {
                type: "bar",
                data: {
                    labels: navne,
                    datasets: [
                        {
                            label: "Gennemsnitlig BMO-score",
                            data: gennemsnit,
                            backgroundColor: ORANGE_MOERK,
                            borderColor: BRUN,
                            borderWidth: 2,
                            borderRadius: 8
                        }
                    ]
                },
                options: {
                    indexAxis: "y",
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { min: 0, max: 6, title: { display: true, text: "BMO-score" } }
                    }
                }
            });
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}