# Rennes Ciné Info

Toutes les séances de cinéma de Rennes (Pathé Rennes et Arvor) sur une seule page, avec un filtre par jour, par cinéma, par version (VO/VF) et une recherche.

## Structure

```
index.html          page principale
style.css           mise en forme
app.js              lit data/seances.json et affiche les séances
data/seances.json   les séances (pour l'instant : données FICTIVES)
generer_demo.py     régénère des données de démo pour les 7 prochains jours
```

## Tester en local

```bash
python3 generer_demo.py      # régénère les fausses séances
python3 -m http.server       # puis ouvrir http://localhost:8000
```

(Ouvrir `index.html` en double-cliquant ne marche pas : le navigateur bloque la lecture du JSON.)

## Format de data/seances.json

```json
{
  "demo": false,
  "mise_a_jour": "2026-12-04T06:00",
  "cinemas": [{ "id": "arvor", "nom": "Arvor" }],
  "films": [{
    "id": "…", "titre": "…", "titre_original": "…", "realisateur": "…",
    "annee": 2026, "duree": 110, "genres": ["Drame"], "affiche": null, "nouveaute": true,
    "seances": [{ "cinema": "arvor", "date": "2026-12-04", "heure": "20:15", "version": "VOST" }]
  }]
}
```

`version` vaut `VF`, `VOST` ou `VO`. Le futur scraper n'aura qu'à produire ce format.

## Prochaines étapes

- [ ] Scraper Arvor
- [ ] Scraper Pathé Rennes
- [ ] GitHub Actions : lancer les scrapers chaque nuit et commit le JSON
- [ ] Affiches et notes via l'API TMDB
