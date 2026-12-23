// =================================
// 1. Menu hamburger
// =================================

const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");

// Ouvrir ou fermer le menu
hamburger.addEventListener("click", function () {
    menu.classList.toggle("ouvert");

    if (menu.classList.contains("ouvert")) {
        hamburger.textContent = "✕";
        hamburger.setAttribute("aria-expanded", "true");
        hamburger.setAttribute("aria-label", "Fermer le menu");
    } else {
        hamburger.textContent = "☰";
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.setAttribute("aria-label", "Ouvrir le menu");
    }
});

// Fermer le menu après un clic sur un lien
const liens = document.querySelectorAll(".menu a");

liens.forEach(function (lien) {
    lien.addEventListener("click", function () {
        menu.classList.remove("ouvert");
        hamburger.textContent = "☰";
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.setAttribute("aria-label", "Ouvrir le menu");
    });
});


// =================================
// 2. Filtrage des plats
// =================================

const filtres = document.querySelectorAll(".filtre");
const plats = document.querySelectorAll(".plat-card");

filtres.forEach(function (filtre) {

    filtre.addEventListener("click", function () {

        // Retirer la classe actif des boutons
        filtres.forEach(function (bouton) {
            bouton.classList.remove("actif");
        });

        // Activer le bouton sélectionné
        filtre.classList.add("actif");

        const categorie = filtre.dataset.categorie;

        // Afficher les plats de la catégorie choisie
        plats.forEach(function (plat) {

            if (categorie === "tous" ||
                plat.dataset.categorie === categorie) {

                plat.classList.remove("masque");

            } else {

                plat.classList.add("masque");

            }
        });
    });
});


// =================================
// 3. Formulaire de réservation
// =================================

const formulaire = document.getElementById("reservation-form");
const confirmation = document.getElementById("confirmation");

// Récupérer la date du jour
const maintenant = new Date();

const annee = maintenant.getFullYear();
const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
const jour = String(maintenant.getDate()).padStart(2, "0");

const aujourdHui = annee + "-" + mois + "-" + jour;

// Empêcher la sélection d'une date passée
document.getElementById("date").min = aujourdHui;

// Vérifier les données du formulaire
formulaire.addEventListener("submit", function (event) {

    // Empêcher le rechargement de la page
    event.preventDefault();

    // Récupérer les valeurs
    const nom = document.getElementById("nom").value.trim();
    const email = document.getElementById("email").value.trim();
    const date = document.getElementById("date").value;
    const heure = document.getElementById("heure").value;
    const personnes = document.getElementById("personnes").value;

    let valide = true;

    // Effacer les anciens messages
    const erreurs = document.querySelectorAll(".erreur");

    erreurs.forEach(function (erreur) {
        erreur.textContent = "";
    });

    confirmation.textContent = "";

    // Vérification du nom
    if (nom.length < 2) {
        document.getElementById("erreur-nom").textContent =
            "Veuillez saisir un nom valide.";

        valide = false;
    }

    // Vérification de l'adresse email
    const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatEmail.test(email)) {
        document.getElementById("erreur-email").textContent =
            "Veuillez saisir une adresse email valide.";

        valide = false;
    }

    // Vérification de la date
    if (date === "" || date < aujourdHui) {
        document.getElementById("erreur-date").textContent =
            "Veuillez choisir une date valide.";

        valide = false;
    }

    // Vérification de l'heure
    if (heure === "") {
        document.getElementById("erreur-heure").textContent =
            "Veuillez choisir une heure.";

        valide = false;
    }

    // Vérification du nombre de personnes
    if (personnes === "" ||
        Number(personnes) < 1 ||
        Number(personnes) > 10 ||
        !Number.isInteger(Number(personnes))) {

        document.getElementById("erreur-personnes").textContent =
            "Veuillez choisir entre 1 et 10 personnes.";

        valide = false;
    }

    // Afficher la confirmation si tout est valide
    if (valide === true) {

        const dateFormatee = date.split("-").reverse().join("/");

        confirmation.textContent =
            "Merci " + nom + " ! Votre réservation simulée pour " +
            personnes + " personne(s), le " + dateFormatee +
            " à " + heure + ", a été validée.";

        formulaire.reset();
    }
});