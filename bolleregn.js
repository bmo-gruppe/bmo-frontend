const regnLag = document.querySelector("#bolle-regn");

// Hvor mange boller der regner ned på én gang
const ANTAL_BOLLER = 25;

// Laver antal boller billeder af en bolle med ost med en tilfældig placering
function lavBolleRegn() {
    for (let i = 0; i < ANTAL_BOLLER; i++) {
        const bolle = document.createElement("img");
        bolle.setAttribute("src", "bolle.svg");
        bolle.setAttribute("alt", "");
        bolle.setAttribute("class", "regn-bolle");

        // Math.random() giver et tilfældigt tal mellem 0 og 1
        const venstre = Math.random() * 100;          // 0–100 % fra venstre
        const stoerrelse = 30 + Math.random() * 40;   // 30–70 px
        const fart = 6 + Math.random() * 8;           // 6–14 sekunder om at falde
        const start = Math.random() * 14;             // hvor langt den er nået

        // En negativ forsinkelse betyder, at bollen allerede er på vej ned,
        // når siden åbner så skærmen ikke starter tom
        bolle.setAttribute("style",
            "left: " + venstre + "%;" +
            " width: " + stoerrelse + "px;" +
            " animation-duration: " + fart + "s;" +
            " animation-delay: -" + start + "s;"
        );

        regnLag.appendChild(bolle);
    }
}

lavBolleRegn();