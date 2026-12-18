let scoreJoueur = 0;
let scoreOrdinateur = 0;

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

    document.getElementById("scoreJoueur").textContent = 0;
    document.getElementById("scoreOrdinateur").textContent = 0;

    document.getElementById("choixJoueur").textContent = "";
    document.getElementById("choixOrdinateur").textContent = "";
    document.getElementById("resultat").textContent = "";
});