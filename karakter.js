
const API_URL = "http://localhost:3000";

// HTML elementer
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


// Hent stederne til dropdown når siden pbner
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


// Send karakteren (Post)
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


// Send et forslag til et nyt sted (Post)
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


// Når man vælger et sted vises sammenligningen med det samme
stedSelect.addEventListener("change", () => {
    if (stedSelect.value === "") {
        sammenligning.hidden = true;
        return;
    }
    visSammenligning(stedSelect.value);
});


// Funktioner:

// Henter BMOs score og communityets gennemsnit for et sted (Get)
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

// Viser en grøn succes eller rød fejl besked under en formular.
function visBesked(element, tekst, type) {
    element.textContent = tekst;
    element.setAttribute("class", "besked " + type);
}