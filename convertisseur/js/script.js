let taux = {
    TND: 1,
    EUR: 3.40,
    USD: 3.10,
    GBP: 4.05,
    CAD: 2.25,
    JPY: 0.021
};
const montant = document.getElementById("montant");
const depart = document.getElementById("depart");
const arrivee = document.getElementById("arrivee");
const inverser = document.getElementById("inverser");
const resultat = document.getElementById("resultat");
const erreur = document.getElementById("erreur");
const copier = document.getElementById("copier");
const tauxChange = document.getElementById("tauxChange");
let animation;
function convertir() {
    cancelAnimationFrame(animation);
    const valeur = parseFloat(montant.value);

    if (montant.validity.badInput || montant.value === "") {
        erreur.textContent = montant.validity.badInput
            ? "Veuillez saisir un nombre valide."
            : "";

        resultat.textContent = "";
        tauxChange.textContent = "";
        copier.hidden = true;
        return;
    }

    if (isNaN(valeur) || valeur <= 0) {
        erreur.textContent = "Veuillez saisir un montant positif.";
        resultat.textContent = "";
        tauxChange.textContent = "";
        copier.hidden = true;
        return;
    }
    erreur.textContent = "";
    copier.hidden = false;
    copier.textContent = "Copier le résultat";

    const conversion = valeur * taux[depart.value] / taux[arrivee.value];

    animerResultat(conversion, arrivee.value);
    const tauxActuel = taux[depart.value] / taux[arrivee.value];

    tauxChange.textContent = "1 " + depart.value + " = " +
        tauxActuel.toFixed(4) + " " + arrivee.value;
}
montant.addEventListener("input", convertir);
montant.addEventListener("blur", function () {
    if (montant.validity.badInput) {
        erreur.textContent = "Veuillez saisir un nombre valide.";
    } else if (montant.value === "") {
        erreur.textContent = "Veuillez saisir un montant.";
    }
});

depart.addEventListener("change", convertir);

arrivee.addEventListener("change", convertir);

copier.addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(resultat.textContent);

        copier.textContent = "✓ Copié !";

        setTimeout(function () {
            copier.textContent = "Copier le résultat";
        }, 2000);

    } catch (erreurCopie) {
        copier.textContent = "Copie impossible";
    }
});
function animerResultat(valeur, devise) {
    const duree = 700;
    const debut = performance.now();

    copier.disabled = true;

    function afficher(temps) {
        const progression = Math.min(
            Math.max((temps - debut) / duree, 0), 1
        );

        const nombre = valeur * progression;

        resultat.textContent = nombre.toLocaleString("fr-FR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " " + devise;

        if (progression < 1) {
            animation = requestAnimationFrame(afficher);
        } else {
            copier.disabled = false;
        }
    }

    animation = requestAnimationFrame(afficher);
}
const drapeaux = {
    TND: "tn",
    EUR: "eu",
    USD: "us",
    GBP: "gb",
    CAD: "ca",
    JPY: "jp"
};

function afficherDrapeaux() {
    depart.style.backgroundImage =
        `url("https://flagcdn.com/w40/${drapeaux[depart.value]}.png")`;

    arrivee.style.backgroundImage =
        `url("https://flagcdn.com/w40/${drapeaux[arrivee.value]}.png")`;
}

depart.addEventListener("change", afficherDrapeaux);
arrivee.addEventListener("change", afficherDrapeaux);


afficherDrapeaux();
const listeHistorique = document.getElementById("listeHistorique");
const effacerHistorique = document.getElementById("effacerHistorique");

let historique = JSON.parse(localStorage.getItem("historiqueDevises")) || [];
let delaiHistorique;

function afficherHistorique() {
    listeHistorique.innerHTML = "";

    historique.forEach(function (conversion) {
        const ligne = document.createElement("li");
        ligne.textContent = conversion;
        listeHistorique.appendChild(ligne);
    });

    effacerHistorique.hidden = historique.length === 0;
}

function enregistrerConversion() {
    // Chaque nouvelle saisie relance le délai de 800 ms pour éviter d’enregistrer chaque chiffre tapé.
    clearTimeout(delaiHistorique);

    delaiHistorique = setTimeout(function () {
        const valeur = parseFloat(montant.value);

        if (isNaN(valeur) || valeur <= 0) {
            return;
        }
        // On convertit d’abord le montant en dinars, puis on le divise par le prix en dinars de la devise d’arrivée.
        const conversion = valeur * taux[depart.value] / taux[arrivee.value];

        const texte = valeur + " " + depart.value +
            " → " + conversion.toFixed(2) + " " + arrivee.value;

        if (historique[0] !== texte) {
            historique.unshift(texte);
            historique = historique.slice(0, 5);

            localStorage.setItem("historiqueDevises", JSON.stringify(historique));

            afficherHistorique();
        }
    }, 800);
}

montant.addEventListener("input", enregistrerConversion);
depart.addEventListener("change", enregistrerConversion);
arrivee.addEventListener("change", enregistrerConversion);
inverser.addEventListener("click", function () {
    document.getElementById("icone").classList.toggle("rotation");

    const temporaire = depart.value;
    depart.value = arrivee.value;
    arrivee.value = temporaire;

    afficherDrapeaux();
    convertir();
    enregistrerConversion();
});

effacerHistorique.addEventListener("click", function () {
    clearTimeout(delaiHistorique);
    historique = [];
    localStorage.removeItem("historiqueDevises");
    afficherHistorique();
});

afficherHistorique();
const miseAJour = document.getElementById("miseAJour");
const indicateur = document.getElementById("indicateur");

async function chargerTaux() {
    try {
        const reponse = await fetch(
            "https://open.er-api.com/v6/latest/TND",
            { signal: AbortSignal.timeout(8000) }
        );

        if (!reponse.ok) {
            throw new Error();
        }

        const donnees = await reponse.json();

        if (donnees.result !== "success" || donnees.base_code !== "TND") {
            throw new Error();
        }

        const nouveauxTaux = {};

        for (const devise of Object.keys(taux)) {
            const valeur = donnees.rates[devise];

            if (!Number.isFinite(valeur) || valeur <= 0) {
                throw new Error();
            }
            // L’API indique combien d’unités de devise vaut 1 TND.
            // On inverse ce taux pour obtenir le prix d’une unité en dinars.
            nouveauxTaux[devise] = 1 / valeur;
        }

        taux = nouveauxTaux;

        const date = new Date(donnees.time_last_update_unix * 1000);

        miseAJour.textContent = "Mis à jour le " +
            date.toLocaleString("fr-FR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });

        indicateur.className = "en-ligne";

    } catch (error) {
        miseAJour.textContent = "Taux indicatifs de secours";
        indicateur.className = "hors-ligne";
    }

    convertir();
}

chargerTaux();
setInterval(chargerTaux, 86400000);
const courbe = document.getElementById("courbe");
const contexte = courbe.getContext("2d");
const paireDevises = document.getElementById("paireDevises");
const variation = document.getElementById("variation");
const messageGraphique = document.getElementById("messageGraphique");
const infoTaux = document.getElementById("infoTaux");
const boutonsPeriodes = document.querySelectorAll(".periodes button");
const zone = courbe.parentElement;

let periode = 30;
let points = [];
let animationGraphique;
let requeteGraphique;
let progressionCourbe = 1;
let selection = -1;

function dessinerGraphique() {
    const largeur = zone.clientWidth;
    const hauteur = zone.clientHeight;
    const densite = window.devicePixelRatio || 1;

    if (largeur < 100 || hauteur < 80) {
        return;
    }

    const pixelsX = Math.round(largeur * densite);
    const pixelsY = Math.round(hauteur * densite);

    if (courbe.width !== pixelsX || courbe.height !== pixelsY) {
        courbe.width = pixelsX;
        courbe.height = pixelsY;
    }

    contexte.setTransform(densite, 0, 0, densite, 0, 0);
    contexte.clearRect(0, 0, largeur, hauteur);

    if (points.length < 2) {
        return;
    }

    const valeurs = points.map(point => point.rate);
    const maximum = Math.max(...valeurs);
    const minimum = Math.min(...valeurs);

    const marge = (maximum - minimum) * 0.1 || maximum * 0.01;

    const haut = maximum + marge;
    const bas = minimum - marge;

    const gauche = 5;
    const droite = largeur - 72;
    const sommet = 15;
    const fond = hauteur - 30;

    const premiereDate = Date.parse(points[0].date);
    const derniereDate = Date.parse(points[points.length - 1].date);
    // La date détermine la position horizontale du point.
    // Pour la hauteur, on inverse le calcul car l’axe vertical du canvas descend vers le bas.
    function positionX(point) {
        return gauche +
            (Date.parse(point.date) - premiereDate) /
            (derniereDate - premiereDate) *
            (droite - gauche);
    }

    function positionY(valeur) {
        return fond -
            (valeur - bas) / (haut - bas) *
            (fond - sommet);
    }

    contexte.font = "12px Arial";
    contexte.fillStyle = "#F3E9D2";
    contexte.strokeStyle = "rgba(212, 175, 118, 0.15)";
    contexte.lineWidth = 1;
    contexte.textAlign = "left";

    for (let i = 0; i <= 4; i++) {
        const niveau = bas + (haut - bas) * i / 4;
        const y = positionY(niveau);

        contexte.beginPath();
        contexte.moveTo(gauche, y);
        contexte.lineTo(droite, y);
        contexte.stroke();

        contexte.fillText(
            niveau.toLocaleString("fr-FR", {
                maximumFractionDigits: 6
            }),
            droite + 7,
            y + 4,
            62
        );
    }

    const nombreDates = Math.min(
        points.length,
        largeur < 350 ? 3 : 5
    );

    for (let i = 0; i < nombreDates; i++) {
        const index = Math.round(
            i * (points.length - 1) / (nombreDates - 1)
        );

        const date = new Date(points[index].date);

        const texte = date.toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "2-digit",
            timeZone: "UTC"
        });

        contexte.textAlign = i === 0
            ? "left"
            : i === nombreDates - 1
                ? "right"
                : "center";

        contexte.fillText(
            texte,
            positionX(points[index]),
            hauteur - 7
        );
    }

    contexte.save();

    contexte.beginPath();
    contexte.rect(0, 0, largeur * progressionCourbe, hauteur);
    contexte.clip();

    contexte.beginPath();

    contexte.moveTo(
        positionX(points[0]),
        positionY(points[0].rate)
    );

    for (let i = 1; i < points.length; i++) {
        contexte.lineTo(
            positionX(points[i]),
            positionY(points[i].rate)
        );
    }

    contexte.strokeStyle = "#E8BE7B";
    contexte.lineWidth = 2.5;
    contexte.lineJoin = "round";
    contexte.lineCap = "round";
    contexte.stroke();

    contexte.lineTo(droite, fond);
    contexte.lineTo(gauche, fond);
    contexte.closePath();

    const degrade = contexte.createLinearGradient(
        0, sommet, 0, fond
    );

    degrade.addColorStop(0, "rgba(212, 175, 118, 0.45)");
    degrade.addColorStop(1, "rgba(212, 175, 118, 0)");

    contexte.fillStyle = degrade;
    contexte.fill();

    contexte.restore();

    if (selection >= 0 && selection < points.length) {
        const point = points[selection];

        const x = positionX(point);
        const y = positionY(point.rate);

        contexte.beginPath();
        contexte.moveTo(x, sommet);
        contexte.lineTo(x, fond);

        contexte.strokeStyle = "rgba(212, 175, 118, 0.4)";
        contexte.lineWidth = 1;
        contexte.setLineDash([4, 4]);
        contexte.stroke();
        contexte.setLineDash([]);

        contexte.beginPath();
        contexte.arc(x, y, 5, 0, 2 * Math.PI);

        contexte.fillStyle = "#F3E9D2";
        contexte.fill();

        contexte.strokeStyle = "#D4AF76";
        contexte.lineWidth = 2;
        contexte.stroke();
    }
}

function animerGraphique() {
    cancelAnimationFrame(animationGraphique);

    const debut = performance.now();
    const duree = 800;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        progressionCourbe = 1;
        dessinerGraphique();
        return;
    }

    function avancer(temps) {
        const progression = Math.min(
            Math.max((temps - debut) / duree, 0), 1
        );

        progressionCourbe = 1 - Math.pow(1 - progression, 3);

        dessinerGraphique();

        if (progression < 1) {
            animationGraphique = requestAnimationFrame(avancer);
        }
    }

    animationGraphique = requestAnimationFrame(avancer);
}

function afficherPoint(index) {
    if (points.length === 0) {
        return;
    }

    selection = Math.max(
        0, Math.min(index, points.length - 1)
    );

    const point = points[selection];

    const date = new Date(point.date).toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        }
    );

    const valeur = point.rate.toLocaleString("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 6
    });

    infoTaux.textContent = date + " • 1 " +
        depart.value + " = " + valeur +
        " " + arrivee.value;

    dessinerGraphique();
}

function survolerGraphique(event) {
    if (points.length < 2) {
        return;
    }

    const cadre = courbe.getBoundingClientRect();

    const position = (event.clientX - cadre.left - 5) /
        (cadre.width - 77);

    const debut = Date.parse(points[0].date);
    const fin = Date.parse(points[points.length - 1].date);
    // On transforme la position du pointeur en date, puis on cherche le relevé le plus proche.
    const dateRecherchee = debut + position * (fin - debut);

    let index = 0;

    for (let i = 1; i < points.length; i++) {
        const distance = Math.abs(
            Date.parse(points[i].date) - dateRecherchee
        );

        const distanceActuelle = Math.abs(
            Date.parse(points[index].date) - dateRecherchee
        );

        if (distance < distanceActuelle) {
            index = i;
        }
    }

    afficherPoint(index);
}

courbe.addEventListener("pointermove", survolerGraphique);

courbe.addEventListener("pointerdown", survolerGraphique);

courbe.addEventListener("pointerleave", function () {
    afficherPoint(points.length - 1);
});

courbe.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        afficherPoint(selection - 1);
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        afficherPoint(selection + 1);
    }
});

async function chargerGraphique() {
    const source = depart.value;
    const destination = arrivee.value;
    // Si l’utilisateur change de devise ou de période, on annule l’ancienne requête
    // pour éviter qu’une réponse tardive affiche le mauvais graphique.
    if (requeteGraphique) {
        requeteGraphique.abort();
    }

    const controleur = new AbortController();
    requeteGraphique = controleur;

    cancelAnimationFrame(animationGraphique);

    paireDevises.textContent = source + " / " + destination;

    variation.textContent = "";
    variation.className = "";
    infoTaux.textContent = "";

    points = [];
    selection = -1;
    zone.hidden = true;

    if (source === destination) {
        messageGraphique.textContent =
            "Les deux devises sont identiques.";
        return;
    }

    messageGraphique.textContent = "Chargement du graphique...";

    try {
        const fin = new Date();
        const debut = new Date();

        debut.setUTCDate(debut.getUTCDate() - periode);

        const dateDebut = debut.toISOString().slice(0, 10);
        const dateFin = fin.toISOString().slice(0, 10);

        const url = `https://api.frankfurter.dev/v2/rates?from=${dateDebut}&to=${dateFin}&base=${source}&quotes=${destination}`;
        // Chaque paire de devises et chaque période ont leur propre cache.
        // Pendant 24 heures, on peut réafficher ces données sans rappeler l’API.
        const cleCache = `graphique_${source}_${destination}_${periode}`;

        let donnees;
        let cache = null;

        try {
            cache = JSON.parse(localStorage.getItem(cleCache));
        } catch {
            cache = null;
        }

        if (
            cache &&
            Array.isArray(cache.donnees) &&
            Date.now() - cache.date < 86400000
        ) {
            donnees = cache.donnees;
        } else {
            const reponse = await fetch(url, {
                signal: controleur.signal
            });

            if (!reponse.ok) {
                throw new Error();
            }

            donnees = await reponse.json();

            if (Array.isArray(donnees) && donnees.length >= 2) {
                try {
                    localStorage.setItem(
                        cleCache,
                        JSON.stringify({
                            date: Date.now(),
                            donnees: donnees
                        })
                    );
                } catch { }
            }
        }

        if (controleur.signal.aborted) {
            return;
        }

        points = donnees
            .filter(d =>
                Number.isFinite(d.rate) &&
                d.rate > 0 &&
                Number.isFinite(Date.parse(d.date))
            )
            .sort((a, b) => a.date.localeCompare(b.date));

        if (
            points.length < 2 ||
            points[0].date === points[points.length - 1].date
        ) {
            throw new Error();
        }

        const premier = points[0].rate;
        const dernier = points[points.length - 1].rate;

        const pourcentage = ((dernier - premier) / premier) * 100;

        const signe = pourcentage > 0
            ? "↗ +"
            : pourcentage < 0
                ? "↘ "
                : "";

        variation.textContent = signe +
            pourcentage.toFixed(2).replace(".", ",") + " %";

        variation.className = pourcentage > 0
            ? "positif"
            : pourcentage < 0
                ? "negatif"
                : "";

        zone.hidden = false;

        progressionCourbe = 0;

        afficherPoint(points.length - 1);
        animerGraphique();

        messageGraphique.textContent = "Source : Frankfurter";

    } catch (error) {
        if (controleur.signal.aborted) {
            return;
        }

        points = [];
        zone.hidden = true;

        messageGraphique.textContent =
            "Graphique temporairement indisponible.";
    }
}

boutonsPeriodes.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        boutonsPeriodes.forEach(function (element) {
            element.classList.remove("active");
            element.setAttribute("aria-pressed", "false");
        });

        bouton.classList.add("active");
        bouton.setAttribute("aria-pressed", "true");

        periode = Number(bouton.dataset.jours);

        chargerGraphique();
    });
});

depart.addEventListener("change", chargerGraphique);

arrivee.addEventListener("change", chargerGraphique);

inverser.addEventListener("click", chargerGraphique);

new ResizeObserver(dessinerGraphique).observe(zone);

chargerGraphique();