let scoreJoueur = 0;
let scoreOrdinateur = 0;
let numeroManche = 0;

const choix = ["Pierre", "Feuille", "Ciseaux"];
function jouer(choixJoueur) {
    const choixOrdinateur = choix[Math.floor(Math.random() * 3)];

    document.getElementById("choixJoueur").textContent = choixJoueur;
    document.getElementById("choixOrdinateur").textContent = choixOrdinateur;
    let resultat;

    if (choixJoueur === choixOrdinateur) {
        resultat = "Égalité !";
    }
    else if (
        (choixJoueur === "Pierre" && choixOrdinateur === "Ciseaux") ||
        (choixJoueur === "Feuille" && choixOrdinateur === "Pierre") ||
        (choixJoueur === "Ciseaux" && choixOrdinateur === "Feuille")
    ) {
        resultat = "Vous avez gagné !";
        scoreJoueur++;
    }
    else {
        resultat = "Vous avez perdu !";
        scoreOrdinateur++;
    }

    document.getElementById("resultat").textContent = resultat;
    document.getElementById("scoreJoueur").textContent = scoreJoueur;
    document.getElementById("scoreOrdinateur").textContent = scoreOrdinateur;
    numeroManche++;

    const historique = document.getElementById("historique");

    const ligne = historique.insertRow();

    ligne.insertCell().textContent = numeroManche;
    ligne.insertCell().textContent = choixJoueur;
    ligne.insertCell().textContent = choixOrdinateur;
    ligne.insertCell().textContent = resultat;

    if (scoreJoueur === 5 || scoreOrdinateur === 5) {

        if (scoreJoueur === 5) {
            document.getElementById("coupe").textContent = "🏆";
            lancerConfettis();
            document.getElementById("gagnant").textContent =
                "Vous avez remporté la partie !";
        } else {
            document.getElementById("gagnant").classList.add("defaite");
            document.getElementById("gagnant").textContent =
                "L'ordinateur a remporté la partie !";
        }

        document.getElementById("pierre").disabled = true;
        document.getElementById("feuille").disabled = true;
        document.getElementById("ciseaux").disabled = true;
    }
}
document.getElementById("pierre").addEventListener("click", function () {
    jouer("Pierre");
});

document.getElementById("feuille").addEventListener("click", function () {
    jouer("Feuille");
});

document.getElementById("ciseaux").addEventListener("click", function () {
    jouer("Ciseaux");
});
document.getElementById("reinitialiser").addEventListener("click", function () {
    scoreJoueur = 0;
    scoreOrdinateur = 0;
    numeroManche = 0;
    document.getElementById("historique").textContent = "";

    document.getElementById("scoreJoueur").textContent = 0;
    document.getElementById("scoreOrdinateur").textContent = 0;

    document.getElementById("choixJoueur").textContent = "";
    document.getElementById("choixOrdinateur").textContent = "";
    document.getElementById("resultat").textContent = "";
    document.getElementById("gagnant").textContent = "";
    document.getElementById("coupe").textContent = "";
    document.getElementById("confettis").textContent = "";
    document.getElementById("gagnant").classList.remove("defaite");

    document.getElementById("pierre").disabled = false;
    document.getElementById("feuille").disabled = false;
    document.getElementById("ciseaux").disabled = false;
}); function lancerConfettis() {
    const couleurs = [
        "#0A3323",
        "#839958",
        "#F7F4D5",
        "#D3968C",
        "#105666"
    ];

    const zone = document.getElementById("confettis");

    for (let i = 0; i < 80; i++) {
        const confetti = document.createElement("span");

        confetti.classList.add("confetti");

        confetti.style.left = Math.random() * 100 + "%";

        confetti.style.backgroundColor =
            couleurs[Math.floor(Math.random() * couleurs.length)];

        confetti.style.animationDelay = Math.random() * 2 + "s";

        zone.appendChild(confetti);

        confetti.addEventListener("animationend", function () {
            confetti.remove();
        });
    }
}