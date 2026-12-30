/* ------------------------------------------------------------------
   SILD'ARCADE - le moteur du site
   ------------------------------------------------------------------
   Il n'y a rien a modifier ici pour ajouter un projet : tout se passe
   dans projets.js. Ce fichier ne fait que deux choses.

   1. REMPLIR LA GRILLE. Chaque page porte un <div id="grille"
      data-machine="arcade">. On y pose les projets de cette machine.
      Sans data-machine, on pose tout.

   2. LE SAS DE LA CHAINE. Un clic sur un projet disponible ouvre la
      chaine YouTube dans un onglet, compte trois secondes, puis le
      bouton devient un vrai lien "Telecharger le patch" sur lequel on
      clique. (Ouvrir le fichier tout seul a la fin du compte a rebours
      ne marche pas : les navigateurs bloquent un onglet qui ne vient
      pas directement d'un clic.)
------------------------------------------------------------------ */

const CHAINE = "https://www.youtube.com/@laboiteavider";
const ATTENTE = 3;                       // les secondes du sas

const LIBELLE = {
    disponible: "Disponible",
    encours:    "En cours",
    chantier:   "En chantier",
    soutien:    "Soutiens"
};

function fiche(p) {
    const carte = document.createElement("article");
    carte.className = "fiche";

    const visuel = document.createElement("div");
    visuel.className = "visuel";

    /* le titre dessine sert de fond de secours : il est la meme quand
       une banniere existe, et l'image se pose par-dessus. Si l'image
       manque ou ne charge pas, on voit le titre au lieu d'un trou. */
    const sigle = document.createElement("div");
    sigle.className = "sigle";
    sigle.textContent = p.titre;
    visuel.appendChild(sigle);

    if (p.image) {
        const img = document.createElement("img");
        img.className = "banniere";
        img.src = p.image;
        img.alt = "";
        img.addEventListener("error", function () { img.remove(); });
        visuel.appendChild(img);
    }
    const etat = document.createElement("span");
    etat.className = "etat " + p.etat;
    etat.textContent = LIBELLE[p.etat] || p.etat;
    visuel.appendChild(etat);
    carte.appendChild(visuel);

    const corps = document.createElement("div");
    corps.className = "corps";

    const titre = document.createElement("h3");
    titre.textContent = p.titre;
    corps.appendChild(titre);

    if (p.fr) {
        const f = document.createElement("p");
        f.className = "titre-fr";
        f.textContent = p.fr;
        corps.appendChild(f);
    }
    if (p.genre) {
        const g = document.createElement("p");
        g.className = "genre";
        g.textContent = p.genre;
        corps.appendChild(g);
    }
    /* ce qu'il faut avoir avant : le programme d'un autre, lien officiel */
    if (p.besoin) {
        const b = document.createElement("p");
        b.className = "note";
        b.textContent = p.besoin + ". ";
        if (p.besoin_lien) {
            const v = document.createElement("a");
            v.href = p.besoin_lien;
            v.target = "_blank";
            v.rel = "noopener";
            v.textContent = p.besoin_nom || "Voir";
            b.appendChild(v);
        }
        corps.appendChild(b);
    }
    if (p.note) {
        const n = document.createElement("p");
        n.className = "note";
        n.textContent = p.note;
        corps.appendChild(n);
    }

    const bouton = document.createElement("button");
    bouton.className = "bouton";
    if (p.etat === "soutien" && p.lien) {
        /* pas de sas : on part directement sur Ko-fi */
        const a = document.createElement("a");
        a.className = "bouton soutien";
        a.href = p.lien;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Débloquer sur Ko-fi";
        corps.appendChild(a);
        carte.appendChild(corps);
        return carte;
    }
    const cartes = p.etat === "disponible" ? langues(p) : null;
    if (cartes) {
        corps.appendChild(cartes);
        carte.appendChild(corps);
        return carte;
    }
    if (p.etat === "disponible" && p.lien) {
        bouton.className = "bouton actif";
        bouton.textContent = "Télécharger";
        bouton.addEventListener("click", function () { sas(bouton, p.lien); });
    } else if (p.etat === "encours") {
        bouton.textContent = "En cours de traduction";
    } else {
        bouton.textContent = "En chantier";
    }
    corps.appendChild(bouton);

    carte.appendChild(corps);
    return carte;
}

/* UN JEU EN PLUSIEURS LANGUES : lien_fr, lien_it... dans projets.js, avec
   ver_fr, ver_it... pour la version. Une petite carte par langue dans le
   grand cadre du jeu ; chacune passe par le meme sas. */
const LANGUES = [["fr", "Français"], ["en", "Anglais"], ["es", "Espagnol"],
                 ["it", "Italien"], ["de", "Allemand"]];

function langues(p) {
    const boite = document.createElement("div");
    boite.className = "langues";
    LANGUES.forEach(function (l) {
        const lien = p["lien_" + l[0]];
        if (!lien) return;
        const carte = document.createElement("div");
        carte.className = "langue";
        const drapeau = document.createElement("span");
        drapeau.className = "drapeau " + l[0];
        const nom = document.createElement("strong");
        nom.textContent = l[1];
        const version = document.createElement("small");
        version.textContent = p["ver_" + l[0]] || "";
        const bouton = document.createElement("button");
        bouton.className = "bouton actif";
        bouton.textContent = "Télécharger";
        bouton.setAttribute("aria-label", "Télécharger " + p.titre + " en " + l[1].toLowerCase());
        bouton.addEventListener("click", function () { sas(bouton, lien, true); });
        [drapeau, nom, version, bouton].forEach(function (x) { carte.appendChild(x); });
        boite.appendChild(carte);
    });
    return boite.children.length ? boite : null;
}

/* le sas : la chaine d'abord, le fichier ensuite.
   court = dans une petite carte, ou les longues phrases ne tiennent pas */
function sas(bouton, lien, court) {
    const patience = court ? "Merci ! " : "Merci ! Lien du patch dans ";
    if (bouton.dataset.enCours === "oui") return;
    bouton.dataset.enCours = "oui";
    window.open(CHAINE, "_blank", "noopener");

    let reste = ATTENTE;
    bouton.className = "bouton attente";
    bouton.textContent = patience + reste + " s";

    const horloge = setInterval(function () {
        reste = reste - 1;
        if (reste > 0) {
            bouton.textContent = patience + reste + " s";
            return;
        }
        clearInterval(horloge);
        /* le lien s'active : c'est le visiteur qui clique, donc rien n'est bloque */
        const a = document.createElement("a");
        a.className = "bouton actif pret";
        a.href = lien;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = court ? "Prendre le patch" : "Télécharger le patch";
        bouton.replaceWith(a);
    }, 1000);
}

function remplir() {
    const grille = document.getElementById("grille");
    if (!grille || typeof PROJETS === "undefined") return;

    const machine = grille.dataset.machine || "";
    const ordre = { disponible: 0, soutien: 0, encours: 1, chantier: 2 };
    const liste = PROJETS
        .filter(function (p) { return !machine || machine.split(" ").indexOf(p.machine) >= 0; })
        .slice()
        .sort(function (a, b) { return ordre[a.etat] - ordre[b.etat]; });

    dessiner(grille, liste);
    filtres(grille, liste);
    recherche(grille, liste);

    const compte = document.getElementById("compte");
    if (compte) {
        const dispo = liste.filter(function (p) { return p.etat === "disponible"; }).length;
        const soutiens = liste.filter(function (p) { return p.etat === "soutien"; }).length;
        compte.textContent = !liste.length ? "En préparation"
            : soutiens === liste.length ? liste.length + " traductions pour les soutiens"
            : !dispo ? liste.length + (liste.length > 1 ? " projets en chantier" : " projet en chantier")
            : liste.length + (liste.length > 1 ? " projets, dont " : " projet, dont ") + dispo
              + (dispo > 1 ? " téléchargeables" : " téléchargeable");
    }
}

function dessiner(grille, liste) {
    grille.innerHTML = "";
    liste.forEach(function (p) { grille.appendChild(fiche(p)); });
    /* une machine sans projet encore : on le dit plutot qu'un trou */
    if (!liste.length) {
        const vide = document.createElement("p");
        vide.className = "vide";
        vide.textContent = "Les premiers jeux arrivent bientôt.";
        grille.appendChild(vide);
    }
}

/* ce que le visiteur a choisi : un etat (les boutons) et un mot (la
   recherche). Les deux se cumulent. */
const tri = { etat: "", mot: "" };

/* "Énigme", "enigme" et "ENIGME" doivent se trouver pareil */
function aplatir(s) {
    return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function appliquer(grille, liste) {
    const mot = aplatir(tri.mot);
    const garde = liste.filter(function (p) {
        if (tri.etat && p.etat !== tri.etat) return false;
        return !mot || aplatir(p.titre + " " + (p.fr || "")).indexOf(mot) >= 0;
    });
    if (!garde.length && liste.length) {
        grille.innerHTML = "";
        const vide = document.createElement("p");
        vide.className = "vide";
        vide.textContent = "Aucun jeu ne correspond à « " + tri.mot.trim() + " ».";
        grille.appendChild(vide);
        return;
    }
    dessiner(grille, garde);
}

/* LA RECHERCHE : une case au-dessus de la grille, qui ne garde que les
   jeux dont le titre contient ce qu'on tape. Inutile sur une page de
   quelques jeux : on ne la pose qu'a partir de 8. */
function recherche(grille, liste) {
    if (liste.length < 8) return;
    const boite = document.createElement("div");
    boite.className = "recherche";
    const champ = document.createElement("input");
    champ.type = "search";
    champ.placeholder = "Chercher un jeu…";
    champ.setAttribute("aria-label", "Chercher un jeu par son titre");
    champ.autocomplete = "off";
    champ.addEventListener("input", function () {
        tri.mot = champ.value;
        appliquer(grille, liste);
    });
    boite.appendChild(champ);
    const barre = document.getElementById("filtres");
    grille.parentNode.insertBefore(boite, barre || grille);
}

function filtres(grille, liste) {
    const barre = document.getElementById("filtres");
    if (!barre) return;
    const etats = {};
    liste.forEach(function (p) { etats[p.etat] = true; });
    if (Object.keys(etats).length < 2 && !grille.dataset.autres) { barre.innerHTML = ""; return; }
    const choix = [
        ["", "Tout"],
        ["disponible", "Disponibles"],
        ["encours", "En cours"],
        ["chantier", "En chantier"]
    ];
    barre.innerHTML = "";
    choix.forEach(function (c, i) {
        const b = document.createElement("button");
        b.textContent = c[1];
        if (i === 0) b.className = "actif";
        b.addEventListener("click", function () {
            Array.prototype.forEach.call(barre.children, function (x) { x.className = ""; });
            b.className = "actif";
            tri.etat = c[0];
            appliquer(grille, liste);
        });
        barre.appendChild(b);
    });
    /* la page des VF des autres groupes, au bout de la barre */
    if (grille.dataset.autres) {
        const a = document.createElement("a");
        a.className = "vers-autres";
        a.href = grille.dataset.autres;
        a.textContent = "Autres groupes";
        barre.appendChild(a);
    }
}

/* les nombres des tuiles : une machine, ou un constructeur entier */
const MARQUES = {
    nes:      ["nes", "nes_autres"],
    autres:   ["nes_autres", "snes_autres"],
    nintendo: ["nes", "nes_autres", "snes", "snes_autres", "n64", "gb", "gba", "gamecube", "wii"],
    sony:     ["ps1", "ps2"],
    sega:     ["mastersystem", "megadrive"]
};

function compter() {
    if (typeof PROJETS === "undefined") return;
    document.querySelectorAll("[id^='nombre-']").forEach(function (cible) {
        const m = cible.id.slice(7);
        const machines = MARQUES[m] || [m];
        const liste = PROJETS.filter(function (p) { return machines.indexOf(p.machine) >= 0; });
        const n = liste.length;
        const d = liste.filter(function (p) { return p.etat === "disponible"; }).length;
        if (m === "soutiens") {
            cible.textContent = n + " traductions pour les soutiens";
        } else {
            cible.textContent = n ? n + (n > 1 ? " projets" : " projet") + (d ? " — " + d + " à télécharger" : "")
                                  : "Bientôt";
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    remplir();
    compter();
});
