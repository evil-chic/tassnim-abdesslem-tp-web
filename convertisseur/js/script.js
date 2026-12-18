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

    if (montant.value === "") {
        erreur.textContent = "";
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
    clearTimeout(delaiHistorique);

    delaiHistorique = setTimeout(function () {
        const valeur = parseFloat(montant.value);

        if (isNaN(valeur) || valeur <= 0) {
            return;
        }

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
const paireDevises = document.getElementById("paireDevises");
const variation = document.getElementById("variation");
const messageGraphique = document.getElementById("messageGraphique");
const boutonsPeriodes = document.querySelectorAll(".periodes button");

let graphique;
let periode = 30;
let requeteGraphique;

async function chargerGraphique() {
    const source = depart.value;
    const destination = arrivee.value;

    if (requeteGraphique) {
        requeteGraphique.abort();
    }

    const controleur = new AbortController();
    requeteGraphique = controleur;

    paireDevises.textContent = source + " / " + destination;
    variation.textContent = "";
    variation.className = "";

    if (graphique) {
        graphique.destroy();
        graphique = null;
    }

    if (source === destination) {
        messageGraphique.textContent = "Les deux devises sont identiques.";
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
                    localStorage.setItem(cleCache, JSON.stringify({
                        date: Date.now(),
                        donnees: donnees
                    }));
                } catch { }
            }
        }

        if (controleur.signal.aborted) {
            return;
        }

        const historiqueTaux = donnees
            .filter(d => Number.isFinite(d.rate) && d.rate > 0)
            .sort((a, b) => a.date.localeCompare(b.date));

        if (historiqueTaux.length < 2) {
            throw new Error();
        }

        const dates = historiqueTaux.map(d =>
            new Date(d.date).toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "short",
                timeZone: "UTC"
            })
        );

        const valeurs = historiqueTaux.map(d => d.rate);

        const premier = valeurs[0];
        const dernier = valeurs[valeurs.length - 1];

        const pourcentage = ((dernier - premier) / premier) * 100;

        const contexte = courbe.getContext("2d");

        const degrade = contexte.createLinearGradient(0, 0, 0, 240);

        degrade.addColorStop(0, "rgba(212, 175, 118, 0.45)");
        degrade.addColorStop(1, "rgba(212, 175, 118, 0)");

        graphique = new Chart(contexte, {
            type: "line",

            data: {
                labels: dates,
                datasets: [{
                    label: source + " / " + destination,
                    data: valeurs,
                    borderColor: "#E8BE7B",
                    backgroundColor: degrade,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    pointHoverBackgroundColor: "#F2E2CD",
                    pointHoverBorderColor: "#D4AF76",
                    pointHoverBorderWidth: 2
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: 350,
                    easing: "easeOutQuart"
                },

                interaction: {
                    mode: "index",
                    intersect: false
                },

                plugins: {
                    legend: {
                        display: false
                    },

                    tooltip: {
                        backgroundColor: "#21140F",
                        titleColor: "#D4AF76",
                        bodyColor: "#F2E2CD",
                        borderColor: "#D4AF76",
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 10,
                        displayColors: false,

                        callbacks: {
                            label: function (context) {
                                return "1 " + source + " = " +
                                    context.parsed.y.toFixed(5) +
                                    " " + destination;
                            }
                        }
                    }
                },

                scales: {
                    x: {
                        grid: {
                            display: false
                        },

                        ticks: {
                            color: "#B99A78",
                            maxTicksLimit: 5,
                            maxRotation: 0,
                            font: {
                                size: 10
                            }
                        }
                    },

                    y: {
                        position: "right",

                        grid: {
                            color: "rgba(212, 175, 118, 0.08)"
                        },

                        ticks: {
                            color: "#B99A78",
                            maxTicksLimit: 5,
                            font: {
                                size: 10
                            }
                        }
                    }
                }
            }
        });

        variation.textContent =
            (pourcentage >= 0 ? "↗ +" : "↘ ") +
            pourcentage.toFixed(2) + " %";

        variation.className = pourcentage >= 0
            ? "positif"
            : "negatif";

        messageGraphique.textContent = "Source : Frankfurter";

    } catch (error) {
        if (controleur.signal.aborted) {
            return;
        }

        messageGraphique.textContent =
            "Graphique temporairement indisponible.";

        console.error(error);
    }
}

boutonsPeriodes.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        boutonsPeriodes.forEach(function (element) {
            element.classList.remove("active");
        });

        bouton.classList.add("active");
        periode = Number(bouton.dataset.jours);

        chargerGraphique();
    });
});

depart.addEventListener("change", chargerGraphique);
arrivee.addEventListener("change", chargerGraphique);
inverser.addEventListener("click", chargerGraphique);

chargerGraphique();