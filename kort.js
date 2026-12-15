// =========================================================
// BMO-kortet – kort.js
// Henter stederne fra vores API og viser dem som nåle på et kort.
// Når man ændrer et filter, tegnes nålene forfra.
// =========================================================

const API_URL = "http://localhost:3000";

// ===== Elementer fra HTML =====
const scoreSelect = document.querySelector("#kort-score");
const ostSelect = document.querySelector("#kort-ost");
const kunJagtCheckbox = document.querySelector("#kun-jagt");
const antalTekst = document.querySelector("#kort-antal");

const kbhKnap = document.querySelector("#knap-kbh");
const aarhusKnap = document.querySelector("#knap-aarhus");
const danmarkKnap = document.querySelector("#knap-danmark");

// Alle steder fra API'et gemmes her, når de er hentet
let alleSteder = [];

// Id'er på de steder, brugeren fandt i Bollejagten (gemt af bollejagten.js)
let jagtFund = [];
const gemteFund = localStorage.getItem("bollejagtFund");
if (gemteFund !== null) {
    jagtFund = JSON.parse(gemteFund);
}


// ===== 1. OPRET KORTET =====
// Kortet starter over København (midtpunkt og zoom)
const kort = L.map("kort").setView([55.6867, 12.5700], 12);

// Selve kortbilledet kommer fra OpenStreetMap
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
}).addTo(kort);

// Et lag til nålene, så vi kan fjerne dem alle på én gang
const naaleLag = L.layerGroup().addTo(kort);


// ===== 2. HENT DATA FRA API'ET =====
// Stederne til nålene
fetch(API_URL + "/steder")
    .then((response) => response.json())
    .then((data) => {
        alleSteder = data;
        tegnNaale();
    })
    .catch((fejl) => {
        console.log(fejl);
        antalTekst.textContent = "Kunne ikke hente stederne. Kører backenden på port 3000?";
    });


// Fylder ost-dropdown'en med alle ostetyper.
// API'et (/oste) sender dem allerede uden dubletter og i alfabetisk rækkefølge
function fyldOstDropdown() {
    fetch(API_URL + "/oste")
        .then((response) => response.json())
        .then((oste) => {
            for (const ost of oste) {
                const option = document.createElement("option");
                option.value = ost.Oste_type;
                option.textContent = ost.Oste_type;
                ostSelect.appendChild(option);
            }
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}


// Tegner nålene for de steder, der passer til filtrene
function tegnNaale() {
    naaleLag.clearLayers();

    const minScore = Number(scoreSelect.value);
    const valgtOst = ostSelect.value;
    const kunJagt = kunJagtCheckbox.checked;

    let antal = 0;

    for (const sted of alleSteder) {
        // MySQL sender decimaltal som tekst, fx "5.8", så de laves om til tal
        const score = Number(sted.BMO_Score);
        const erJagtFund = jagtFund.includes(sted.id);

        // Passer stedet til alle tre filtre?
        const passerScore = score >= minScore;
        const passerOst = valgtOst === "alle" || sted.Oste_type === valgtOst;
        const passerJagt = !kunJagt || erJagtFund;

        // Nålen tegnes kun, hvis stedet passer til alle filtrene
        if (passerScore && passerOst && passerJagt) {
            const naal = L.marker([Number(sted.lat), Number(sted.lng)], {
                icon: lavIkon(score, erJagtFund)
            });

            naal.bindPopup(lavPopup(sted));
            naal.addTo(naaleLag);
            antal++;
        }
    }

    if (antal === 1) {
        antalTekst.textContent = "Viser 1 sted på kortet";
    } else {
        antalTekst.textContent = "Viser " + antal + " steder på kortet";
    }
}

// Laver nålen: en rund prik med en ost. Farven viser scoren (se CSS)
function lavIkon(score, erJagtFund) {
    let klasse = "score-lav";

    if (score >= 5) {
        klasse = "score-top";
    } else if (score >= 4) {
        klasse = "score-god";
    }

    if (erJagtFund) {
        klasse = "jagt-fund";
    }

    return L.divIcon({
        className: "bolle-naal " + klasse,
        html: '<img src="bolle.svg" alt="">',
        iconSize: [36, 36]
    });
}

// Laver indholdet i popup-boksen med DOM-elementer
function lavPopup(sted) {
    const boks = document.createElement("div");

    const navn = document.createElement("h3");
    navn.textContent = sted.Navn;

    const bydel = document.createElement("p");
    bydel.textContent = sted.By;

    const score = document.createElement("p");
    score.setAttribute("class", "popup-score");
    score.textContent = "BMO-score: " + sted.BMO_Score;

    let prisTekst = "pris ukendt";
    if (sted.Pris_BMO !== null) {
        prisTekst = Number(sted.Pris_BMO) + " kr";
    }

    const info = document.createElement("p");
    info.textContent = sted.Oste_type + " · " + prisTekst;

    const link = document.createElement("a");
    link.href = sted.Link;
    link.target = "_blank";
    link.textContent = "Læs anmeldelsen";

    boks.appendChild(navn);
    boks.appendChild(bydel);
    boks.appendChild(score);
    boks.appendChild(info);
    boks.appendChild(link);

    return boks;
}

// Fyld ost-dropdown'en, når siden åbner
fyldOstDropdown();


// ===== 4. EVENT LISTENERS =====

// Filtrene: tegn nålene igen, når et filter ændres
scoreSelect.addEventListener("change", tegnNaale);
ostSelect.addEventListener("change", tegnNaale);
kunJagtCheckbox.addEventListener("change", tegnNaale);

// Knapperne: flyt kortet til et nyt midtpunkt og zoom
kbhKnap.addEventListener("click", () => {
    kort.setView([55.6867, 12.5700], 12);
});

aarhusKnap.addEventListener("click", () => {
    kort.setView([56.1560, 10.2100], 13);
});

danmarkKnap.addEventListener("click", () => {
    kort.setView([56.1000, 10.8000], 7);
});