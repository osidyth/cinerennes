// Rennes Ciné Info : lit data/seances.json et affiche les séances avec des filtres.

const JOURS_AFFICHES = 7;
const NOMS_JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const NOMS_MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

const etat = {
  data: null,
  jour: dateISO(new Date()),
  cinema: "tous",
  version: "toutes",
  recherche: "",
  masquerPassees: true,
};

// ---------- Utilitaires ----------
function dateISO(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function normaliser(txt) {
  return (txt || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function estPassee(date, heure) {
  const maintenant = new Date();
  if (date !== dateISO(maintenant)) return date < dateISO(maintenant);
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + m < maintenant.getHours() * 60 + maintenant.getMinutes();
}

function formatDuree(min) {
  if (!min) return "";
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
}

// Couleur stable à partir du titre (pour les affiches de remplacement)
function couleur(txt) {
  let h = 0;
  for (const c of txt) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `linear-gradient(160deg, hsl(${h} 45% 35%), hsl(${(h + 40) % 360} 50% 18%))`;
}

function initiales(titre) {
  return titre.split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0].toUpperCase()).join("");
}

function el(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "style") e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  for (const enf of enfants) if (enf != null) e.append(enf);
  return e;
}

// ---------- Rendu ----------
function rendreJours() {
  const nav = document.getElementById("jours");
  nav.innerHTML = "";
  const auj = new Date();
  for (let i = 0; i < JOURS_AFFICHES; i++) {
    const d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + i);
    const iso = dateISO(d);
    const libelle = i === 0 ? "Aujourd'hui" : i === 1 ? "Demain" : NOMS_JOURS[d.getDay()];
    const b = el("button", { class: "jour" + (iso === etat.jour ? " actif" : "") },
      libelle, el("small", {}, `${d.getDate()} ${NOMS_MOIS[d.getMonth()]}`));
    b.addEventListener("click", () => { etat.jour = iso; rendreJours(); rendreFilms(); });
    nav.append(b);
  }
}

function rendreChipsCinemas() {
  const zone = document.getElementById("chips-cinemas");
  for (const c of etat.data.cinemas) {
    zone.append(el("button", { class: "chip", "data-cinema": c.id }, c.nom));
  }
  document.querySelectorAll("[data-cinema]").forEach((b) =>
    b.addEventListener("click", () => {
      etat.cinema = b.dataset.cinema;
      document.querySelectorAll("[data-cinema]").forEach((x) => x.classList.toggle("actif", x === b));
      rendreFilms();
    })
  );
}

function seanceVisible(s) {
  if (s.date !== etat.jour) return false;
  if (etat.cinema !== "tous" && s.cinema !== etat.cinema) return false;
  if (etat.version === "VO" && !s.version.startsWith("VO")) return false;
  if (etat.version === "VF" && s.version !== "VF") return false;
  if (etat.masquerPassees && estPassee(s.date, s.heure)) return false;
  return true;
}

function rendreFilms() {
  const zone = document.getElementById("films");
  zone.innerHTML = "";
  const q = normaliser(etat.recherche);
  const nomCinema = Object.fromEntries(etat.data.cinemas.map((c) => [c.id, c.nom]));

  let nbSeances = 0;
  const films = etat.data.films
    .filter((f) => !q || normaliser(`${f.titre} ${f.titre_original} ${f.realisateur}`).includes(q))
    .map((f) => ({ ...f, visibles: f.seances.filter(seanceVisible) }))
    .filter((f) => f.visibles.length > 0)
    .sort((a, b) => a.titre.localeCompare(b.titre, "fr"));

  for (const f of films) {
    nbSeances += f.visibles.length;

    const affiche = f.affiche
      ? el("img", { class: "affiche", src: f.affiche, alt: `Affiche de ${f.titre}`, loading: "lazy" })
      : el("div", { class: "affiche", style: `background:${couleur(f.titre)}` }, initiales(f.titre));

    const titre = el("h2", {}, f.titre, f.nouveaute ? el("span", { class: "tag" }, "Nouveau") : null);
    const vo = f.titre_original && f.titre_original !== f.titre
      ? el("div", { class: "vo-titre" }, f.titre_original) : null;
    const meta = el("div", { class: "meta" },
      [f.realisateur, f.annee, formatDuree(f.duree), (f.genres || []).join(", ")].filter(Boolean).join(" · "));

    const blocs = el("div");
    for (const c of etat.data.cinemas) {
      const ss = f.visibles.filter((s) => s.cinema === c.id).sort((a, b) => a.heure.localeCompare(b.heure));
      if (!ss.length) continue;
      const horaires = el("div", { class: "horaires" });
      for (const s of ss) {
        const v = s.version.startsWith("VO") ? "VO" : "VF";
        horaires.append(el("span", { class: "horaire" + (estPassee(s.date, s.heure) ? " passee" : ""), title: s.version },
          s.heure, el("span", { class: `v ${v}` }, s.version)));
      }
      blocs.append(el("div", { class: "salle" }, el("div", { class: "salle-nom" }, nomCinema[c.id]), horaires));
    }

    zone.append(el("article", { class: "film" }, affiche, el("div", {}, titre, vo, meta, blocs)));
  }

  if (!films.length) zone.append(el("p", { class: "vide" }, "Aucune séance ne correspond à ces filtres."));
  document.getElementById("resume").textContent =
    films.length ? `${films.length} film${films.length > 1 ? "s" : ""} · ${nbSeances} séance${nbSeances > 1 ? "s" : ""}` : "";
}

// ---------- Démarrage ----------
async function demarrer() {
  try {
    const rep = await fetch("data/seances.json", { cache: "no-cache" });
    etat.data = await rep.json();
  } catch (e) {
    document.getElementById("films").innerHTML =
      '<p class="vide">Impossible de charger les séances. (En local, lance un petit serveur : <code>python3 -m http.server</code>)</p>';
    return;
  }

  if (etat.data.demo) document.getElementById("demo-banner").hidden = false;
  if (etat.data.mise_a_jour) {
    const d = new Date(etat.data.mise_a_jour);
    document.getElementById("maj").textContent =
      `Dernière mise à jour : ${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  }

  rendreJours();
  rendreChipsCinemas();

  document.querySelectorAll("[data-version]").forEach((b) =>
    b.addEventListener("click", () => {
      etat.version = b.dataset.version;
      document.querySelectorAll("[data-version]").forEach((x) => x.classList.toggle("actif", x === b));
      rendreFilms();
    })
  );
  document.getElementById("recherche").addEventListener("input", (e) => { etat.recherche = e.target.value; rendreFilms(); });
  document.getElementById("masquer-passees").addEventListener("change", (e) => { etat.masquerPassees = e.target.checked; rendreFilms(); });

  rendreFilms();
}

demarrer();
