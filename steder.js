// =========================================================
// Alle steder – steder.js
// Viser listen med steder og filtrene.
// Filtrene sendes til API'et som query-parametre, fx
//   /steder?soeg=bager&by=Nørrebro&sorter=pris_bmo
// =========================================================

const API_URL = "http://localhost:3000";


// ===== Elementer fra HTML =====
const filterForm = document.querySelector("#filter-form");
const soegInput = document.querySelector("#soeg");
const bydelSelect = document.querySelector("#filter-bydel");
const filterOstSelect = document.querySelector("#filter-ost");
const sorteringSelect = document.querySelector("#sortering");
const antalSteder = document.querySelector("#antal-steder");
const stederListe = document.querySelector("#steder-liste");
const visMereKnap = document.querySelector("#vis-mere");

// Hvor mange steder der vises fra start, og hvor mange flere pr. klik
const ANTAL_FRA_START = 4;
const ANTAL_PR_KLIK = 8;

// Gemmer de steder, API'et har sendt, så "Vis mere" ikke skal hente dem igen
let alleSteder = [];
let antalVist = ANTAL_FRA_START;


// ===== HENT DATA, NÅR SIDEN ÅBNER =====
fyldDropdown("/byer", "By", bydelSelect);
fyldDropdown("/oste", "Oste_type", filterOstSelect);
hentSteder();


// ===== FUNKTIONER =====

// Henter en liste fra API'et og sætter den ind i en dropdown.
// Bruges både til bydele (/byer) og ostetyper (/oste)
function fyldDropdown(endpoint, kolonne, select) {
    fetch(API_URL + endpoint)
        .then((response) => response.json())
        .then((raekker) => {
            for (const raekke of raekker) {
                const option = document.createElement("option");
                option.value = raekke[kolonne];
                option.textContent = raekke[kolonne];
                select.appendChild(option);
            }
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}

// Bygger en URL med de valgte filtre og henter stederne fra API'et
function hentSteder() {
    let url = API_URL + "/steder?sorter=" + sorteringSelect.value;

    // Hvert filter sendes kun med, hvis brugeren har valgt eller skrevet noget.
    // encodeURIComponent gør tegn som mellemrum, æ, ø, å og & sikre i en URL
    if (soegInput.value !== "") {
        url += "&soeg=" + encodeURIComponent(soegInput.value);
    }
    if (bydelSelect.value !== "alle") {
        url += "&by=" + encodeURIComponent(bydelSelect.value);
    }
    if (filterOstSelect.value !== "alle") {
        url += "&ost=" + encodeURIComponent(filterOstSelect.value);
    }

    console.log("Henter:", url);

    fetch(url)
        .then((response) => response.json())
        .then((steder) => {
            alleSteder = steder;
            antalVist = ANTAL_FRA_START;   // Nyt filter = start forfra med de 4 bedste
            visListe();
        })
        .catch((fejl) => {
            console.log(fejl);
            antalSteder.textContent = "Kunne ikke hente stederne. Kører backenden på port 3000?";
        });
}

// Laver ét <li class="sted-kort"> pr. sted med DOM-elementer.
// Kun de første "antalVist" steder vises
function visListe() {
    // Tøm listen, før de nye steder sættes ind
    stederListe.innerHTML = "";

    // Sorterer man efter KIT-score, viser kortene KIT-scoren
    const visKit = sorteringSelect.value === "kit_score";

    // Hvor mange steder der faktisk vises: antalVist, men aldrig flere end der er
    let antalPaaSiden = antalVist;
    if (antalPaaSiden > alleSteder.length) {
        antalPaaSiden = alleSteder.length;
    }

    // En almindelig for-løkke, der kun går til og med det sidste synlige sted
    for (let i = 0; i < antalPaaSiden; i++) {
        const sted = alleSteder[i];

        const li = document.createElement("li");
        li.setAttribute("class", "sted-kort");

        const navn = document.createElement("h3");
        navn.textContent = sted.Navn;

        let prisTekst = "pris ukendt";
        if (sted.Pris_BMO !== null) {
            prisTekst = Number(sted.Pris_BMO) + " kr";
        }

        const info = document.createElement("p");
        info.textContent = sted.By + " · " + sted.Oste_type + " · " + prisTekst;

        const score = document.createElement("p");
        score.setAttribute("class", "score");
        if (visKit) {
            score.textContent = formaterScore(sted.KIT_Score);
        } else {
            score.textContent = formaterScore(sted.BMO_Score);
        }

        const link = document.createElement("a");
        link.href = sted.Link;
        link.target = "_blank";
        link.textContent = "Læs anmeldelsen";

        li.appendChild(navn);
        li.appendChild(info);
        li.appendChild(score);
        li.appendChild(link);

        stederListe.appendChild(li);
    }

    // Teksten over listen
    if (alleSteder.length === 0) {
        antalSteder.textContent = "Ingen steder passer til din søgning";
    } else if (alleSteder.length === 1) {
        antalSteder.textContent = "Viser 1 sted";
    } else {
        antalSteder.textContent = "Viser " + antalPaaSiden + " af " + alleSteder.length + " steder";
    }

    // Knappen skjules, når alle steder er vist
    if (antalPaaSiden < alleSteder.length) {
        visMereKnap.hidden = false;
    } else {
        visMereKnap.hidden = true;
    }
}

// "5.8" → "5,8"
function formaterScore(score) {
    return Number(score).toFixed(1).replace(".", ",");
}


// ===== EVENT LISTENERS =====

// Søgefeltet: søg, mens man skriver
soegInput.addEventListener("input", hentSteder);

// Dropdowns: hent igen, når man vælger noget nyt
bydelSelect.addEventListener("change", hentSteder);
filterOstSelect.addEventListener("change", hentSteder);
sorteringSelect.addEventListener("change", hentSteder);

// "Vis mere": vis 8 steder mere
visMereKnap.addEventListener("click", () => {
    antalVist = antalVist + ANTAL_PR_KLIK;
    visListe();
});

// Trykker man Enter i søgefeltet, må siden ikke genindlæses
filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
});