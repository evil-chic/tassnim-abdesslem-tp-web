const formulaire = document.getElementById("formulaire");
const champTache = document.getElementById("tache");
const listeTaches = document.getElementById("listeTaches");
const compteur = document.getElementById("compteur");
const erreur = document.getElementById("erreur");
// Au chargement, on récupère les tâches sauvegardées. Au premier lancement, la liste est vide.
const taches = JSON.parse(localStorage.getItem("todoListTaches")) || [];
// localStorage conserve du texte : on convertit donc le tableau en JSON avant de le sauvegarder.
function sauvegarderTaches() {
    localStorage.setItem("todoListTaches", JSON.stringify(taches));
}
let filtreActuel = "toutes";
const boutonsFiltres = document.querySelectorAll(".filtres button");

for (const bouton of boutonsFiltres) {
    bouton.addEventListener("click", function () {
        filtreActuel = bouton.dataset.filtre;

        for (const autreBouton of boutonsFiltres) {
            autreBouton.setAttribute("aria-pressed", autreBouton === bouton);
        }

        afficherTaches();
    });
}
// On reconstruit la liste après chaque changement pour afficher les tâches à jour.
function afficherTaches() {
    listeTaches.textContent = "";
    let restantes = 0;

    for (const tache of taches) {
        const ligne = document.createElement("li");
        const etiquette = document.createElement("label");

        const caseTache = document.createElement("input");
        caseTache.type = "checkbox";
        caseTache.checked = tache.terminee;

        const texte = document.createElement("span");
        texte.textContent = tache.texte;

        etiquette.append(caseTache, texte);
        ligne.appendChild(etiquette);
        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.type = "button";
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.className = "supprimer";
        ligne.appendChild(boutonSupprimer);
        const boutonModifier = document.createElement("button");
        boutonModifier.type = "button";
        boutonModifier.textContent = "Modifier";

        ligne.insertBefore(boutonModifier, boutonSupprimer);
        // Le formulaire remplace le contenu de la ligne. Le texte de la tâche est modifié après validation.
        boutonModifier.addEventListener("click", function () {
            const edition = document.createElement("form");

            const champ = document.createElement("input");
            champ.type = "text";
            champ.value = tache.texte;
            champ.required = true;
            champ.setAttribute("aria-label", "Modifier la tâche");

            const enregistrer = document.createElement("button");
            enregistrer.type = "submit";
            enregistrer.textContent = "Enregistrer";

            const annuler = document.createElement("button");
            annuler.type = "button";
            annuler.textContent = "Annuler";

            edition.append(champ, enregistrer, annuler);
            ligne.replaceChildren(edition);
            champ.focus();
            champ.select();

            annuler.addEventListener("click", afficherTaches);

            edition.addEventListener("submit", function (event) {
                event.preventDefault();
                const nouveauTexte = champ.value.trim();

                if (nouveauTexte === "") {
                    champ.setCustomValidity("Écrivez le nom de la tâche.");
                    champ.reportValidity();
                    return;
                }

                tache.texte = nouveauTexte;
                sauvegarderTaches();
                afficherTaches();
            });

            champ.addEventListener("input", function () {
                champ.setCustomValidity("");
            });
        });
        boutonSupprimer.addEventListener("click", function () {
            const position = taches.indexOf(tache);
            taches.splice(position, 1);
            sauvegarderTaches();
            afficherTaches();
        });
        caseTache.addEventListener("change", function () {
            tache.terminee = caseTache.checked;
            sauvegarderTaches();
            afficherTaches();
        });
        // Le filtre change les tâches affichées. Le compteur tient compte de toutes les tâches actives.
        const visible = filtreActuel === "toutes"
            || (filtreActuel === "actives" && !tache.terminee)
            || (filtreActuel === "terminees" && tache.terminee);

        if (visible) {
            listeTaches.appendChild(ligne);
        }

        if (!tache.terminee) {
            restantes++;
        }
    }

    compteur.textContent = restantes + (
        restantes > 1 ? " tâches restantes" : " tâche restante"
    );
}

formulaire.addEventListener("submit", function (event) {
    event.preventDefault();
    // On retire les espaces au début et à la fin pour pouvoir refuser une saisie vide.
    const texte = champTache.value.trim();

    if (texte === "") {
        erreur.textContent = "Écrivez une tâche avant de l’ajouter.";
        champTache.focus();
        return;
    }

    taches.push({ texte: texte, terminee: false });
    sauvegarderTaches();
    erreur.textContent = "";
    champTache.value = "";
    afficherTaches();
    champTache.focus();
});

champTache.addEventListener("input", function () {
    erreur.textContent = "";
});
afficherTaches();