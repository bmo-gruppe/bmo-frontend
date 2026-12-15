const API_URL = "http://localhost:3000";

const forside = document.querySelector("#forside");
const bolleRegn = document.querySelector("#bolle-regn");
const quiz = document.querySelector("#quiz");
const resultat = document.querySelector("#resultat");

const startKnap = document.querySelector("#start-knap");
const tilbageKnap = document.querySelector("#tilbage-knap");
const afslutBoks = document.querySelector("#afslut-boks");
const afslutKnap = document.querySelector("#afslut-knap");
const proevIgenKnap = document.querySelector("#proev-igen-knap");
const delKnap = document.querySelector("#del-knap");
const delTekst = document.querySelector("#del-tekst");

const taeller = document.querySelector("#spoergsmaal-taeller");
const fremskridtFyld = document.querySelector("#fremskridt-fyld");

// Alle 6 spørgsmål
const alleSpoergsmaal = document.querySelectorAll(".spoergsmaal");
const ANTAL_SPOERGSMAAL = alleSpoergsmaal.length;
const MINDST_ANTAL_SVAR = 3;

// Resultat
const fundBoks = document.querySelector("#fund-boks");
const ingenFund = document.querySelector("#ingen-fund");
const matchProcent = document.querySelector("#match-procent");
const matchNavn = document.querySelector("#match-navn");
const matchBydel = document.querySelector("#match-bydel");
const personlighedTitel = document.querySelector("#personlighed-titel");
const personlighedTekst = document.querySelector("#personlighed-tekst");
const matchBmoScore = document.querySelector("#match-bmo-score");
const matchKitScore = document.querySelector("#match-kit-score");
const matchOst = document.querySelector("#match-ost");
const matchPris = document.querySelector("#match-pris");
const matchInstagram = document.querySelector("#match-instagram");
const andreOverskrift = document.querySelector("#andre-overskrift");
const andreMatch = document.querySelector("#andre-match");




// Brugerens svar gemmes i et objekt
let svar = {};

// Hvilket spørgsmål brugeren er på
let nuvaerende = 1;

// Det bedste fund og diagrammet
let bedsteFund = null;
let diagram = null;

// "Personligheden" afhænger af den ost, man vælger
const personligheder = {
    "gammel knas": {
        titel: "Knas-kenderen",
        tekst: "Du vil have en ost med krystaller og karakter. Mild er bare ikke nok."
    },
    "vesterhavsost": {
        titel: "Vesterhavs-vikingen",
        tekst: "Du er klassisk, men med kant. Saltet, nøddeagtigt og altid et sikkert valg."
    },
    "comté": {
        titel: "Comté-snobben",
        tekst: "Du har smagt dig rundt i Frankrig og ved, at god ost tager tid."
    },
    "danbo": {
        titel: "Danbo-klassikeren",
        tekst: "Du er ærlig og hyggelig. En bolle med ost skal smage som i barndommen."
    },
    "alle": {
        titel: "Eventyreren",
        tekst: "Du lader dig gerne overraske. Den bedste ost er den, du ikke har smagt endnu."
    }
};

// Eventlisteners
startKnap.addEventListener("click", () => {
    forside.hidden = true;
    bolleRegn.hidden = true;   // Regnen stopper, når jagten går i gang
    quiz.hidden = false;
    visSpoergsmaal();
});

// Hver svarknap i hvert spørgsmål får en click-listener
alleSpoergsmaal.forEach((spoergsmaal) => {
    const noegle = spoergsmaal.getAttribute("data-noegle");
    const knapper = spoergsmaal.querySelectorAll(".svar-knap");

    knapper.forEach((knap) => {
        knap.addEventListener("click", () => {
            svar[noegle] = knap.getAttribute("data-svar");

            // Marker den valgte knap (og fjern markeringen fra de andre)
            knapper.forEach((andenKnap) => {
                andenKnap.setAttribute("class", "svar-knap");
            });
            knap.setAttribute("class", "svar-knap valgt");

            naesteSpoergsmaal();
        });
    });
});

tilbageKnap.addEventListener("click", () => {
    if (nuvaerende > 1) {
        nuvaerende--;
        visSpoergsmaal();
    } else {
        // Fra spørgsmål 1 går man tilbage til forsiden
        quiz.hidden = true;
        forside.hidden = false;
        bolleRegn.hidden = false;
    }
});

afslutKnap.addEventListener("click", () => {
    findBoller();
});

proevIgenKnap.addEventListener("click", () => {
    nulstil();
});

delKnap.addEventListener("click", () => {
    delJagt();
});

// Viser det spørgsmål brugeren er på og skjuler de andre
function visSpoergsmaal() {
    alleSpoergsmaal.forEach((spoergsmaal, index) => {
        spoergsmaal.hidden = index !== nuvaerende - 1;
    });

    taeller.textContent = "Spørgsmål " + nuvaerende + " af " + ANTAL_SPOERGSMAAL;

    // Bjælken fyldes fx 3 af 6 = 50 %
    const procent = (nuvaerende / ANTAL_SPOERGSMAAL) * 100;
    fremskridtFyld.setAttribute("style", "width: " + procent + "%");

    // "Afslut jagten nu" vises, når der er svaret på mindst 3 spørgsmål
    afslutBoks.hidden = nuvaerende <= MINDST_ANTAL_SVAR;
}

function naesteSpoergsmaal() {
    if (nuvaerende < ANTAL_SPOERGSMAAL) {
        nuvaerende++;
        visSpoergsmaal();
    } else {
        // Sidste spørgsmål er besvaret
        findBoller();
    }
}

// Starter forfra med en tom quiz
function nulstil() {
    svar = {};
    nuvaerende = 1;

    document.querySelectorAll(".svar-knap").forEach((knap) => {
        knap.setAttribute("class", "svar-knap");
    });

    delTekst.hidden = true;
    resultat.hidden = true;
    quiz.hidden = true;
    forside.hidden = false;
    bolleRegn.hidden = false;
}

// Sender svarene til API'et og viser resultatet
function findBoller() {
    // Spørgsmål, man ikke har svaret på, får en standardværdi
    let omraade = "alle";
    let ost = "alle";
    let vigtigst = "bolle";
    let pris = "alle";
    let kaffe = "bmo";
    let kraesen = "0";

    if (svar.omraade) { omraade = svar.omraade; }
    if (svar.ost) { ost = svar.ost; }
    if (svar.vigtigst) { vigtigst = svar.vigtigst; }
    if (svar.pris) { pris = svar.pris; }
    if (svar.kaffe) { kaffe = svar.kaffe; }
    if (svar.kraesen) { kraesen = svar.kraesen; }

    const url = API_URL + "/jagt"
        + "?omraade=" + encodeURIComponent(omraade)
        + "&ost=" + encodeURIComponent(ost)
        + "&vigtigst=" + vigtigst
        + "&pris=" + pris
        + "&kaffe=" + kaffe
        + "&kraesen=" + kraesen;

    console.log("Henter:", url);

    fetch(url)
        .then((response) => response.json())
        .then((fund) => {
            quiz.hidden = true;
            resultat.hidden = false;

            if (fund.length === 0) {
                fundBoks.hidden = true;
                ingenFund.hidden = false;
                return;
            }

            fundBoks.hidden = false;
            ingenFund.hidden = true;

            visBedsteFund(fund[0], ost);
            visAndreFund(fund);
            gemTilKortet(fund);
        })
        .catch((fejl) => {
            console.log(fejl);
            alert("Kunne ikke hente bollerne. Kører backenden på port 3000?");
        });
}

// Udfylder resultatet med det bedste fund
function visBedsteFund(sted, ost) {
    bedsteFund = sted;

    matchProcent.textContent = sted.match_procent + "% match";
    matchNavn.textContent = sted.Navn;
    matchBydel.textContent = sted.By;

    const personlighed = personligheder[ost];
    personlighedTitel.textContent = personlighed.titel;
    personlighedTekst.textContent = personlighed.tekst;

    matchBmoScore.textContent = formaterTal(sted.BMO_Score);
    matchKitScore.textContent = formaterTal(sted.KIT_Score);
    matchOst.textContent = sted.Oste_type;

    if (sted.Pris_BMO === null) {
        matchPris.textContent = "ukendt";
    } else {
        matchPris.textContent = Number(sted.Pris_BMO) + " kr";
    }

    matchInstagram.href = sted.Link;

    tegnDiagram(sted);
}

// Søjlediagram med stedets 5 delkarakterer
function tegnDiagram(sted) {

    if (diagram !== null) {
        diagram.destroy();
    }

    const ctx = document.querySelector("#delscore-diagram").getContext("2d");

    diagram = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Bolle", "Smør", "Ost", "Kaffe", "Sødt"],
            datasets: [
                {
                    label: "Karakter",
                    data: [
                        Number(sted.Bolle),
                        Number(sted.Smør),
                        Number(sted.Ost),
                        Number(sted.Kaffe),
                        Number(sted.Sødt)
                    ],
                    backgroundColor: "#F2672E",
                    borderColor: "#2B1A10",
                    borderWidth: 2,
                    borderRadius: 8
                }
            ]
        },
        options: {
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { min: 0, max: 6, title: { display: true, text: "Karakter (1–6)" } }
            }
        }
    });
}

// Viser plads 2–5 som en nummereret liste
function visAndreFund(fund) {
    andreMatch.innerHTML = "";

    // Starter ved 1 fordi plads 0 er det bedste fund
    for (let i = 1; i < fund.length; i++) {
        const sted = fund[i];

        const li = document.createElement("li");
        const navn = document.createElement("strong");
        navn.textContent = sted.Navn;

        const info = document.createElement("span");
        info.textContent = ", " + sted.By + " · " + sted.match_procent + "% match";

        li.appendChild(navn);
        li.appendChild(info);

        andreMatch.appendChild(li);
    }

    // Overskriften skjules, hvis der kun var ét fund
    andreOverskrift.hidden = fund.length < 2;
}

// Gemmer id'erne på fundene så kort.js kan vise dem på kortet
function gemTilKortet(fund) {
    const ider = fund.map((sted) => sted.id);
    localStorage.setItem("bollejagtFund", JSON.stringify(ider));
}

// Viser en kort tekst om jagten som man kan kopiere og dele
function delJagt() {
    const tekst = "Min Bollejagt fandt " + bedsteFund.Navn + " (" + bedsteFund.By + ") – "
        + bedsteFund.match_procent + "% match! 🧀 Find din på @bolle.med.ost";

    delTekst.textContent = tekst;
    delTekst.hidden = false;
}

function formaterTal(tal) {
    return Number(tal).toFixed(1).replace(".", ",");
}