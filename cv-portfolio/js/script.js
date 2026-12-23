
// ========================================
// 1. Mode sombre / clair
// ========================================

const themeToggle = document.getElementById("theme-toggle");

// Récupérer le thème enregistré par l'utilisateur
const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

// Mettre à jour l'icône et l'accessibilité du bouton
function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Activer le mode clair" : "Activer le mode sombre"
    );

    themeToggle.setAttribute("aria-pressed", String(isDark));
}

updateThemeButton();

// Changer le thème au clic
themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    // Sauvegarder le choix dans localStorage
    localStorage.setItem(
        "portfolio-theme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();
});


// ========================================
// 2. Menu de navigation responsive
// ========================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

// Ouvrir ou fermer le menu mobile
menuToggle.addEventListener("click", function () {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Fermer le menu" : "Ouvrir le menu"
    );
});

// Fonction permettant de fermer le menu
function closeMenu() {
    navLinks.classList.remove("active");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
}

// Fermer le menu après un clic sur un lien
document.querySelectorAll(".nav-links a").forEach(function (link) {

    link.addEventListener("click", closeMenu);

});

// Fermer le menu avec la touche Échap
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeMenu();
    }

});

// Réinitialiser le menu sur un grand écran
window.addEventListener("resize", function () {

    if (window.innerWidth > 768) {
        closeMenu();
    }

});


// ========================================
// 3. Bouton retour en haut
// ========================================

const backToTop = document.getElementById("back-to-top");

// Afficher le bouton après 350 pixels de défilement
function updateBackToTop() {

    if (window.scrollY > 350) {
        backToTop.classList.add("visible");
    } else {
        backToTop.classList.remove("visible");
    }

}

window.addEventListener("scroll", updateBackToTop);

updateBackToTop();

// Retourner en haut de la page
backToTop.addEventListener("click", function () {

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "instant" : "smooth"
    });

});


// ========================================
// 4. Animation des compétences
// ========================================

const skillCards = document.querySelectorAll(".skill-card");

// Observer les cartes lorsqu'elles deviennent visibles
const observer = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting) {

            entry.target.classList.add("animate");

            // L'animation ne se joue qu'une seule fois
            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.2
});

// Observer chaque carte de compétences
skillCards.forEach(function (card) {

    observer.observe(card);

});


// ========================================
// 5. Validation du formulaire de contact
// ========================================

const contactForm = document.getElementById("contact-form");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const subjectInput = document.getElementById("subject");
const messageInput = document.getElementById("message");

const formStatus = document.getElementById("form-status");


// Afficher un message d'erreur sous un champ
function showError(input, message) {

    const errorElement = document.getElementById(
        input.id + "-error"
    );

    errorElement.textContent = message;

    input.classList.add("invalid");

    input.setAttribute("aria-invalid", "true");

    input.setAttribute(
        "aria-describedby",
        errorElement.id
    );

}


// Supprimer le message d'erreur
function clearError(input) {

    const errorElement = document.getElementById(
        input.id + "-error"
    );

    errorElement.textContent = "";

    input.classList.remove("invalid");

    input.removeAttribute("aria-invalid");

    input.removeAttribute("aria-describedby");

}


// Vérifier le format de l'adresse email
function isValidEmail(email) {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);

}


// Vérifier les données lors de la soumission
contactForm.addEventListener("submit", function (event) {

    // Empêcher le rechargement de la page
    event.preventDefault();

    let isValid = true;

    formStatus.textContent = "";

    // Récupérer les valeurs sans espaces inutiles
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    // Réinitialiser les anciennes erreurs
    clearError(nameInput);
    clearError(emailInput);
    clearError(subjectInput);
    clearError(messageInput);


    // Validation du nom
    if (name.length < 2) {

        showError(
            nameInput,
            "Veuillez saisir un nom valide."
        );

        isValid = false;
    }


    // Validation de l'adresse email
    if (!isValidEmail(email)) {

        showError(
            emailInput,
            "Veuillez saisir une adresse email valide."
        );

        isValid = false;
    }


    // Validation du sujet
    if (subject.length < 3) {

        showError(
            subjectInput,
            "Veuillez préciser le sujet de votre message."
        );

        isValid = false;
    }


    // Validation du message
    if (message.length < 10) {

        showError(
            messageInput,
            "Votre message doit contenir au moins 10 caractères."
        );

        isValid = false;
    }


    // Arrêter si le formulaire contient des erreurs
    if (!isValid) {

        formStatus.textContent =
            "Veuillez corriger les champs indiqués.";

        const firstInvalid = contactForm.querySelector(".invalid");

        if (firstInvalid) {
            firstInvalid.focus();
        }

        return;
    }


    // Préparer le contenu du message
    const emailBody =
        "Nom : " + name + "\n" +
        "Email : " + email + "\n\n" +
        "Message :\n" + message;


    // Préparer un email sans serveur externe
    const mailtoLink =
        "mailto:tassnimabd55@gmail.com" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(emailBody);


    // Informer l'utilisateur
    formStatus.textContent =
        "Formulaire valide ! Envoyez votre message depuis votre application email.";


    // Ouvrir l'application de messagerie
    window.location.href = mailtoLink;

});


// Supprimer les erreurs lorsque l'utilisateur corrige un champ
const formInputs = [
    nameInput,
    emailInput,
    subjectInput,
    messageInput
];

formInputs.forEach(function (input) {

    input.addEventListener("input", function () {

        clearError(input);

        formStatus.textContent = "";

    });

});
