"""Génère des séances FICTIVES dans data/seances.json pour tester le site.
Le vrai scraper produira un fichier avec exactement la même structure."""

import json
import random
from datetime import date, datetime, timedelta

random.seed(42)

CINEMAS = [
    {"id": "pathe", "nom": "Pathé Rennes"},
    {"id": "arvor", "nom": "Arvor"},
]

# (titre, titre original, réalisateur, année, durée, genres, cinémas, versions possibles, nouveauté)
FILMS = [
    ("In the Mood for Love", "Fa yeung nin wa", "Wong Kar-wai", 2000, 98, ["Drame", "Romance"], ["arvor"], ["VOST"], False),
    ("Paris, Texas", "Paris, Texas", "Wim Wenders", 1984, 145, ["Drame"], ["arvor"], ["VOST"], False),
    ("Le Voyage de Chihiro", "Sen to Chihiro no kamikakushi", "Hayao Miyazaki", 2001, 125, ["Animation"], ["pathe", "arvor"], ["VF", "VOST"], False),
    ("Portrait de la jeune fille en feu", "", "Céline Sciamma", 2019, 122, ["Drame"], ["arvor"], ["VF"], False),
    ("Parasite", "Gisaengchung", "Bong Joon-ho", 2019, 132, ["Thriller"], ["pathe", "arvor"], ["VF", "VOST"], False),
    ("Interstellar", "Interstellar", "Christopher Nolan", 2014, 169, ["Science-fiction"], ["pathe"], ["VF", "VOST"], False),
    ("Les Ombres du Thabor", "", "Film fictif", 2026, 104, ["Comédie dramatique"], ["pathe"], ["VF"], True),
    ("Marée basse", "Low Tide", "Film fictif", 2026, 111, ["Thriller"], ["pathe", "arvor"], ["VF", "VOST"], True),
    ("Le Dernier Métro", "", "François Truffaut", 1980, 131, ["Drame", "Classique"], ["arvor"], ["VF"], False),
]

HORAIRES = {
    "pathe": ["10:45", "13:30", "14:15", "16:00", "17:20", "19:15", "20:00", "21:40", "22:15"],
    "arvor": ["11:00", "13:45", "15:50", "18:00", "20:15", "21:30"],
}

aujourd_hui = date.today()
films = []
for i, (titre, vo, real, annee, duree, genres, cines, versions, nouveau) in enumerate(FILMS):
    seances = []
    for j in range(7):
        jour = (aujourd_hui + timedelta(days=j)).isoformat()
        for c in cines:
            for h in random.sample(HORAIRES[c], k=random.randint(1, 3)):
                seances.append({"cinema": c, "date": jour, "heure": h, "version": random.choice(versions)})
    films.append({
        "id": f"film-{i}",
        "titre": titre,
        "titre_original": vo,
        "realisateur": real,
        "annee": annee,
        "duree": duree,
        "genres": genres,
        "affiche": None,
        "nouveaute": nouveau,
        "seances": sorted(seances, key=lambda s: (s["date"], s["heure"])),
    })

data = {
    "demo": True,
    "mise_a_jour": datetime.now().isoformat(timespec="minutes"),
    "cinemas": CINEMAS,
    "films": films,
}

with open("data/seances.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)

print(f"{len(films)} films, {sum(len(f['seances']) for f in films)} séances écrites dans data/seances.json")
