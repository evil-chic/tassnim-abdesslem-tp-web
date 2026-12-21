const gestes = ["Pierre", "Feuille", "Ciseaux"];

const symboles = {
    Pierre: "✊",
    Feuille: "✋",
    Ciseaux: "✌️"
};

let pointsJoueur = 0;
let pointsOrdinateur = 0;
let numeroManche = 0;

const mainJoueur = document.getElementById("mainJoueur");
const mainOrdinateur = document.getElementById("mainOrdinateur");
const choixJoueur = document.getElementById("choixJoueur");
const choixOrdinateur = document.getElementById("choixOrdinateur");

const scoreJoueur = document.getElementById("scoreJoueur");
const scoreOrdinateur = document.getElementById("scoreOrdinateur");
const resultat = document.getElementById("resultat");
const detail = document.getElementById("detail");

const boutons = document.querySelectorAll("[data-choix]");
const boutonRejouer = document.getElementById("reinitialiser");
const boutonHistorique = document.getElementById("ouvrirHistorique");

const journal = document.getElementById("journal");
const tableau = document.getElementById("tableau");
const historique = document.getElementById("historique");
const historiqueVide = document.getElementById("historiqueVide");
const confettis = document.getElementById("confettis");

function determinerResultat(joueur, ordinateur) {
    if (joueur === ordinateur) {
        return "Égalité";
    }

    if (joueur === "Pierre" && ordinateur === "Ciseaux") {
        return "Gagné";
    }

    if (joueur === "Feuille" && ordinateur === "Pierre") {
        return "Gagné";
    }

    if (joueur === "Ciseaux" && ordinateur === "Feuille") {
        return "Gagné";
    }

    return "Perdu";
}

function afficherGestes(joueur, ordinateur) {
    mainJoueur.textContent = symboles[joueur];
    mainOrdinateur.textContent = symboles[ordinateur];

    choixJoueur.textContent = joueur;
    choixOrdinateur.textContent = ordinateur;
}

function ajouterHistorique(joueur, ordinateur, verdict) {
    // La manche la plus récente apparaît en haut du tableau.
    const ligne = historique.insertRow(0);

    ligne.insertCell().textContent = numeroManche;
    ligne.insertCell().textContent = joueur;
    ligne.insertCell().textContent = ordinateur;
    ligne.insertCell().textContent = verdict;

    tableau.hidden = false;
    historiqueVide.hidden = true;
}

function lancerConfettis() {
    // On évite les confettis si l’utilisateur a demandé à réduire les animations.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const couleurs = ["#FFE349", "#57EBCC", "#C08AFF", "#FF75A0"];

    for (let i = 0; i < 50; i++) {
        const morceau = document.createElement("span");

        morceau.className = "confetti";
        // Le modulo permet de reprendre la première couleur après la dernière.
        morceau.style.backgroundColor = couleurs[i % couleurs.length];
        morceau.style.left = Math.random() * 100 + "%";
        morceau.style.animationDelay = Math.random() + "s";

        confettis.appendChild(morceau);
        // On retire chaque confetti de la page dès que sa chute est terminée.
        morceau.addEventListener("animationend", function () {
            morceau.remove();
        });
    }
}

function jouer(joueur) {
    if (pointsJoueur >= 5 || pointsOrdinateur >= 5) {
        return;
    }

    // Un seul tirage par manche garantit que la main affichée correspond au choix utilisé pour calculer le score.
    const index = Math.floor(Math.random() * gestes.length);
    const ordinateur = gestes[index];
    const verdict = determinerResultat(joueur, ordinateur);

    numeroManche++;
    afficherGestes(joueur, ordinateur);

    if (verdict === "Gagné") {
        pointsJoueur++;
        resultat.textContent = "Manche gagnée !";
    } else if (verdict === "Perdu") {
        pointsOrdinateur++;
        resultat.textContent = "Manche perdue !";
    } else {
        resultat.textContent = "Égalité !";
    }

    scoreJoueur.textContent = pointsJoueur;
    scoreOrdinateur.textContent = pointsOrdinateur;

    detail.textContent = "Manche " + numeroManche +
        " · Vous : " + joueur + " · Ordi : " + ordinateur;

    ajouterHistorique(joueur, ordinateur, verdict);

    const partieTerminee = pointsJoueur === 5 || pointsOrdinateur === 5;

    for (const bouton of boutons) {
        // Seul le bouton dont le data-choix correspond au geste du joueur garde la classe « choisi ».
        bouton.classList.toggle("choisi", bouton.dataset.choix === joueur);
        bouton.disabled = partieTerminee;
    }

    if (pointsJoueur === 5) {
        resultat.textContent = "🏆 Vous avez remporté la partie !";
        lancerConfettis();
    } else if (pointsOrdinateur === 5) {
        resultat.textContent = "L’ordinateur a remporté la partie !";
    }

    if (partieTerminee) {
        boutonRejouer.focus();
    }
}

function reinitialiser() {
    pointsJoueur = 0;
    pointsOrdinateur = 0;
    numeroManche = 0;

    scoreJoueur.textContent = "0";
    scoreOrdinateur.textContent = "0";

    mainJoueur.textContent = symboles.Pierre;
    mainOrdinateur.textContent = symboles.Pierre;
    choixJoueur.textContent = "Prêt ?";
    choixOrdinateur.textContent = "En attente";

    resultat.textContent = "À vous de jouer !";
    detail.textContent = "Choisissez votre geste";

    historique.textContent = "";
    confettis.textContent = "";
    tableau.hidden = true;
    historiqueVide.hidden = false;

    for (const bouton of boutons) {
        bouton.disabled = false;
        bouton.classList.remove("choisi");
    }
}

for (const bouton of boutons) {
    bouton.addEventListener("click", function () {
        jouer(bouton.dataset.choix);
    });
}

boutonRejouer.addEventListener("click", reinitialiser);

boutonHistorique.addEventListener("click", function () {
    journal.showModal();
});