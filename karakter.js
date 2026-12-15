// =========================================================
// Giv din karakter – karakter.js
// Brugeren vælger et sted og giver karakterer fra 1 til 6.
// Karaktererne sendes til API'et med en POST-request og gemmes
// i tabellen brugerkarakter. Bagefter vises BMO's score ved
// siden af community'ets gennemsnit.
// =========================================================

const API_URL = "http://localhost:3000";

// ===== Elementer fra HTML =====
const karakterForm = document.querySelector("#karakter-form");
const stedSelect = document.querySelector("#karakter-sted");
const bolleInput = document.querySelector("#karakter-bolle");
const smorInput = document.querySelector("#karakter-smor");
const ostInput = document.querySelector("#karakter-ost");
const kaffeInput = document.querySelector("#karakter-kaffe");
const sodtInput = document.querySelector("#karakter-sodt");
const karakterBesked = document.querySelector("#karakter-besked");

const forslagForm = document.querySelector("#forslag-form");
const forslagNavn = document.querySelector("#forslag-navn");
const forslagBydel = document.querySelector("#forslag-bydel");
const forslagHvorfor = document.querySelector("#forslag-hvorfor");
const forslagBesked = document.querySelector("#forslag-besked");

const sammenligning = document.querySelector("#sammenligning");
const bmoTal = document.querySelector("#sammenligning-bmo");
const communityTal = document.querySelector("#sammenligning-community");
const sammenligningAntal = document.querySelector("#sammenligning-antal");


// ===== HENT STEDERNE TIL DROPDOWN'EN, NÅR SIDEN ÅBNER =====
fetch(API_URL + "/steder?sorter=navn")
    .then((response) => response.json())
    .then((steder) => {
        for (const sted of steder) {
            const option = document.createElement("option");
            option.value = sted.id;
            option.textContent = sted.Navn + " (" + sted.By + ")";
            stedSelect.appendChild(option);
        }
    })
    .catch((fejl) => {
        console.log(fejl);
        visBesked(karakterBesked, "Kunne ikke hente stederne. Kører backenden på port 3000?", "fejl");
    });


// ===== SEND KARAKTEREN (POST) =====
karakterForm.addEventListener("submit", (event) => {
    // Forhindrer browseren i at genindlæse siden, når formularen sendes
    event.preventDefault();

    // Det objekt, der sendes til API'et.
    // Number() laver teksten fra input-felterne om til tal
    const karakter = {
        sted_id: Number(stedSelect.value),
        bolle: Number(bolleInput.value),
        smor: Number(smorInput.value),
        ost: Number(ostInput.value),
        kaffe: Number(kaffeInput.value),
        sodt: Number(sodtInput.value)
    };

    fetch(API_URL + "/karakter", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(karakter)
    })
        .then((response) => response.json())
        .then((svar) => {
            // API'et sender enten { besked: ... } eller { fejl: ... }
            if (svar.fejl) {
                visBesked(karakterBesked, svar.fejl, "fejl");
                return;
            }

            visBesked(karakterBesked, svar.besked, "succes");
            karakterForm.reset();
            stedSelect.value = karakter.sted_id;   // Behold det valgte sted efter reset

            // Vis den nye sammenligning for stedet
            visSammenligning(karakter.sted_id);
        })
        .catch((fejl) => {
            console.log(fejl);
            visBesked(karakterBesked, "Noget gik galt. Prøv igen.", "fejl");
        });
});


// ===== SEND ET FORSLAG TIL ET NYT STED (POST) =====
forslagForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const forslag = {
        navn: forslagNavn.value,
        bydel: forslagBydel.value,
        hvorfor: forslagHvorfor.value
    };

    fetch(API_URL + "/forslag", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(forslag)
    })
        .then((response) => response.json())
        .then((svar) => {
            if (svar.fejl) {
                visBesked(forslagBesked, svar.fejl, "fejl");
                return;
            }

            visBesked(forslagBesked, svar.besked, "succes");
            forslagForm.reset();
        })
        .catch((fejl) => {
            console.log(fejl);
            visBesked(forslagBesked, "Noget gik galt. Prøv igen.", "fejl");
        });
});


// Når man vælger et sted, vises sammenligningen med det samme
stedSelect.addEventListener("change", () => {
    if (stedSelect.value === "") {
        sammenligning.hidden = true;
        return;
    }
    visSammenligning(stedSelect.value);
});


// ===== FUNKTIONER =====

// Henter BMO's score og community'ets gennemsnit for ét sted (GET)
function visSammenligning(stedId) {
    fetch(API_URL + "/karakter?sted_id=" + stedId)
        .then((response) => response.json())
        .then((data) => {
            bmoTal.textContent = Number(data.BMO_Score);

            if (data.antal === 0) {
                communityTal.textContent = "–";
                sammenligningAntal.textContent = "Ingen har givet karakter endnu. Bliv den første!";
            } else {
                communityTal.textContent = Number(data.community_score);
                sammenligningAntal.textContent = "Baseret på " + data.antal + " karakterer";
            }

            sammenligning.hidden = false;
        })
        .catch((fejl) => {
            console.log(fejl);
        });
}

// Viser en grøn (succes) eller rød (fejl) besked under en formular.
// "element" er det <p>, beskeden skal stå i.
// setAttribute erstatter hele class-attributten, fx "besked fejl"
function visBesked(element, tekst, type) {
    element.textContent = tekst;
    element.setAttribute("class", "besked " + type);
}