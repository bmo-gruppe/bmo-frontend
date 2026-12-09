// =========================================================
// BMO-kortet – kort.js
// Henter stederne fra vores API og viser dem som nåle på et kort.
// Når man ændrer et filter, tegnes nålene forfra.
// =========================================================

const API_URL = "http://localhost:3000/steder";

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


// ===== 2. HENT STEDERNE FRA API'ET =====
fetch(API_URL)
    .then((response) => response.json())
    .then((data) => {
        alleSteder = data;
        fyldOstDropdown();
        tegnNaale();
    })
    .catch((fejl) => {
        console.log(fejl);
        antalTekst.textContent = "Kunne ikke hente stederne. Kører backenden på port 3000?";
    });


// ===== 3. FUNKTIONER =====

// Fylder ost-dropdown'en med alle ostetyper (uden dubletter)
function fyldOstDropdown() {
    const oste = [];

    for (const sted of alleSteder) {
        if (!oste.includes(sted.Oste_type)) {
            oste.push(sted.Oste_type);
        }
    }

    oste.sort();

    for (const ost of oste) {
        const option = document.createElement("option");
        option.value = ost;
        option.textContent = ost;
        ostSelect.appendChild(option);
    }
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

        // Spring stedet over, hvis det ikke passer til filtrene
        if (score < minScore) {
            continue;
        }
        if (valgtOst !== "alle" && sted.Oste_type !== valgtOst) {
            continue;
        }
        if (kunJagt && !erJagtFund) {
            continue;
        }

        const naal = L.marker([Number(sted.lat), Number(sted.lng)], {
            icon: lavIkon(score, erJagtFund)
        });

        naal.bindPopup(lavPopup(sted));
        naal.addTo(naaleLag);
        antal++;
    }

    antalTekst.textContent = "Viser " + antal + " steder på kortet";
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
        html: "🧀",
        iconSize: [32, 32]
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
    score.classList.add("popup-score");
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