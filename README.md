# FLOWS — Consultation et qualification des anomalies financières

Écran autonome, réalisé en **Angular 22 / TypeScript**, pour consulter le jeu d'anomalies financières fourni (`02_Dataset_Anomalies.json`), le filtrer, consulter le détail d'une anomalie et changer son statut localement.

Il n'y a ni backend, ni API, ni base de données : le JSON est livré comme un fichier statique de l'application.

---

## 1. Prérequis

| Outil | Version utilisée |
|---|---|
| Node.js | 24.16 — exigence d'Angular 22 : `^22.22.3`, `^24.15.0` ou `>=26` |
| npm | 11.x |
| Docker *(facultatif)* | 24+ |

Angular CLI n'a pas besoin d'être installé globalement : il est inclus dans les dépendances et appelé via `npm`.

## 2. Installation et lancement

```bash
npm install          # installe les dépendances (node_modules n'est pas livré)
npm start            # serveur de développement : http://localhost:4200
```

Autres commandes :

```bash
npm run build        # build de production dans dist/flows-anomalies/browser
npm run test:ci      # exécute les tests une fois (Vitest)
npm test             # tests en mode surveillance (relancés à chaque modification)
```

### Avec Docker (facultatif)

Le `Dockerfile` construit l'application avec Node, puis sert les fichiers produits avec Nginx.

```bash
docker build -t flows-anomalies .
docker run -d -p 8080:80 --name flows-anomalies flows-anomalies
# → http://localhost:8080
```

Après une modification du code, il faut reconstruire l'image : `docker rm -f flows-anomalies`, puis relancer les deux commandes ci-dessus.

---

## 3. Fonctionnalités

| Demandé dans l'énoncé | Réalisation |
|---|---|
| 3 indicateurs calculés | Nombre total, nombre de critiques (avec leur part du total), montants HT **une ligne par devise**. EUR et MAD ne sont jamais additionnés. |
| Liste des anomalies | Tableau : référence facture (et date), fournisseur, entité, catégorie, gravité, statut, montant HT. Tri par gravité décroissante, puis par date de facture. |
| Filtres combinables | Gravité, catégorie, statut. Les critères se cumulent (une anomalie doit tous les respecter). Les catégories proposées sont lues dans les données. Bouton « Réinitialiser ». |
| Recherche | Sur la référence facture ou le fournisseur. Texte partiel accepté, sans tenir compte des majuscules ni des accents (« batiment » trouve « Bâtiment Al Amal »). |
| Détail d'une anomalie | Panneau latéral ouvert au clic sur une ligne (ou au clavier) : description, règle de contrôle, montant, date, fournisseur, entité, catégorie. Fermeture par ✕ ou Échap. |
| Changement de statut local | Ouverte / En cours / Résolue depuis le détail. Le tableau, le détail, les filtres et les indicateurs se mettent à jour immédiatement. Un message de confirmation s'affiche. |

**Choix fonctionnel :** les indicateurs **suivent les filtres et la recherche**. Ils décrivent ainsi la sélection affichée, et une mention le signale à l'écran dès qu'un filtre est actif.

Valeurs attendues sans filtre, avec le JSON fourni : **10 anomalies, 2 critiques, 23 280 € et 35 700 MAD**.

---

## 4. Architecture et choix techniques

```
src/app/
├── core/
│   ├── models/        anomaly.model.ts (types, valeurs autorisées), anomaly-filters.ts
│   ├── services/      anomaly-data.service.ts (lecture et conversion du JSON)
│   │                  anomaly.store.ts (état de l'écran, en signals)
│   └── utils/         calculs purs : anomaly-kpis, anomaly-filter, anomaly-sort
├── features/anomalies/
│   ├── anomalies-page        page « conteneur » : relie le store aux composants
│   ├── kpi-cards             indicateurs
│   ├── filter-bar            recherche et filtres
│   ├── anomaly-table         tableau
│   ├── anomaly-detail        panneau de détail
│   └── status-selector       choix du statut
├── shared/            severity-badge, status-badge (pastilles réutilisées)
└── testing/           données de test partagées
public/data/02_Dataset_Anomalies.json   ← JSON fourni, non modifié
```

- **Angular récent :**
  - composants *standalone*, sans `NgModule` ;
  - nouvelle syntaxe de template (`@if`, `@for`, `@let`) ;
  - `input()` / `output()` pour les entrées et sorties des composants ;
  - `ChangeDetectionStrategy.OnPush` partout ;
  - pas de zone.js (comportement par défaut d'Angular 22).
- **État de l'écran centralisé dans un store en signals ([`AnomalyStore`](src/app/core/services/anomaly.store.ts)).**
  - Il contient la seule copie modifiable des données : anomalies, filtres, sélection.
  - Les valeurs dérivées (liste affichée, indicateurs, anomalie sélectionnée) sont des `computed` : elles se recalculent toutes seules quand un statut ou un filtre change, sans synchronisation manuelle.
  - Un store léger suffit pour un seul écran ; NgRx aurait été disproportionné.
- **Calculs métier dans des fonctions pures** (`computeKpis`, `filterAnomalies`, `sortBySeverity`), sans dépendance à Angular : faciles à tester et à relire.
- **Deux sortes de composants.**
  - La page est le seul composant qui accède au store.
  - Les autres composants reçoivent leurs données en entrée et signalent les actions en sortie, sans rien modifier eux-mêmes.
- **Données typées et contrôlées.**
  - Le JSON (`snake_case`) est converti vers un modèle `camelCase`.
  - Gravité, statut et devise sont limités aux valeurs du dataset : une erreur de saisie dans le code est détectée à la compilation.
  - Une valeur inconnue dans le JSON est rejetée au chargement au lieu d'être affichée en silence.
- **Montants.**
  - Les sommes sont calculées en centimes pour éviter les erreurs d'arrondi des nombres à virgule.
  - Elles sont regroupées par devise.
  - L'affichage suit le format français (`LOCALE_ID` `fr-FR`).
- **Modification immuable.** Un changement de statut remplace l'anomalie par une nouvelle version, sans modifier l'ancien objet. Le détail est retrouvé à partir de l'identifiant sélectionné et affiche donc toujours la dernière version.
- **Chargement des données.** Le JSON est lu via `HttpClient` comme un fichier statique, et non importé dans le code. On reste ainsi proche d'un vrai appel d'API, avec gestion du chargement et des erreurs (bouton « Réessayer »).
- **Interface.**
  - SCSS sans bibliothèque de composants : un rendu sobre et léger.
  - Gravité et statut ont toujours un libellé écrit en plus de la couleur.
  - Tableau HTML sémantique, référence facture sous forme de bouton (utilisable au clavier), statut en boutons radio, confirmation annoncée aux lecteurs d'écran.
- **Docker.** Build en deux étapes, Node 24 puis Nginx :
  - toute route renvoie vers `index.html`, pour le routing Angular ;
  - `index.html` n'est pas mis en cache, pour qu'une nouvelle image s'affiche tout de suite ;
  - les fichiers JS et CSS, dont le nom change à chaque build, sont mis en cache longtemps.

---

## 5. Tests et vérifications

```bash
npm run test:ci      # 82 tests, 13 fichiers (Vitest + TestBed)
```

| Niveau | Couverture |
|---|---|
| Calculs | Indicateurs (séparation EUR/MAD, arrondis, liste vide), filtres seuls et combinés, recherche (casse, accents, espaces, champs non concernés), tri |
| Service / store | Conversion du JSON et rejet des valeurs inconnues, chargement, erreur, filtres, sélection, changement de statut sans modifier l'ancien objet |
| Composants | Indicateurs, barre de filtres, tableau, pastilles, détail (Échap, confirmation), sélecteur de statut |
| **Intégration** | [`anomalies-page.spec.ts`](src/app/features/anomalies/anomalies-page.spec.ts) affiche la page complète avec le **JSON réellement fourni** (seul l'appel HTTP est simulé) et vérifie les valeurs affichées, les filtres, la recherche, le détail et le changement de statut. |

Correspondance avec la liste « Vérifications avant envoi » des modalités de livraison :

- **Installation et lancement depuis ce README :** `npm install`, `npm start`, `npm run build` et `docker build` / `docker run` exécutés avec succès.
- **Utilisation du JSON fourni :** il est servi depuis `public/data/` et utilisé tel quel par le test d'intégration.
- **Filtres et recherche :** couverts par les tests unitaires et d'intégration.
- **Indicateurs cohérents, devises non mélangées :** les valeurs attendues ont été calculées séparément sur le JSON (script Node) et comparées à l'affichage dans les tests.
- **Changement de statut visible :** vérifié dans le tableau, le détail et les indicateurs.

---

## 6. Limites et pistes d'amélioration

- **Pas de persistance.** Le statut modifié est perdu au rechargement de la page, conformément au périmètre (« modifier localement », sans backend). Piste : `localStorage`, ou un appel d'API derrière le store, sans changer les composants.
- **Pas d'historique des changements de statut** (qui, quand) ni d'annulation.
- **Pas de tri par colonne ni de pagination** : inutiles pour 10 lignes, nécessaires sur un volume réel.
- **Filtres simples.** Une seule valeur par filtre, filtres non conservés dans l'URL.
- **Pas de graphiques.** Les visualisations du Cockpit de démonstration n'ont pas été reproduites ; l'énoncé privilégie une présentation sobre.
- **Pas de tests de bout en bout.** Il n'y a pas de tests dans un vrai navigateur (Playwright, Cypress) ; le test d'intégration avec TestBed couvre les parcours principaux.
- **Textes non traduits.** Les libellés sont écrits en dur en français, sans mécanisme de traduction.

---

## 7. Utilisation des outils d'IA et démarche de vérification

**Outil utilisé :** Claude Code (modèle Claude Opus 5.5), assistant de développement dans VS Code.

**Démarche :**

1. **Lecture de l'énoncé et des documents**, puis découpage en étapes : initialisation et Docker, chargement des données, indicateurs, tableau, filtres et recherche, détail, changement de statut, documentation.
2. **Développement étape par étape.** L'assistant a proposé et écrit le code de chaque fonctionnalité. J'ai relu chaque étape, posé les choix fonctionnels (par exemple, les indicateurs suivent les filtres), testé dans le navigateur, puis fait moi-même un commit par fonctionnalité, ce qui donne un historique Git lisible.
3. **Aucun accès** au dépôt, aux API ou aux environnements de FLOWS. Seul le JSON fourni a été utilisé.

**Vérification du code généré :**

- **Tests automatisés à chaque étape.** Le build de production et l'ensemble des tests sont relancés avant chaque commit.
- **Valeurs attendues calculées séparément.** Les résultats attendus (totaux par devise, résultats de recherche, sélections filtrées) ont été calculés à part sur le JSON avec un script Node, et non recopiés depuis l'application.
  - Exemple : la recherche « atlas » renvoie 3 anomalies et non une seule comme supposé au départ. C'est le test qui était faux, et il a été corrigé.
- **Un bug réel détecté par le test d'intégration.**
  - Le message de confirmation du changement de statut s'effaçait aussitôt, à cause d'un `linkedSignal` qui réagissait au nouvel objet créé par le store.
  - Le bug a été corrigé et un test le reproduisant a été ajouté.
  - On a vérifié que ce test **échoue** sans la correction et **passe** avec.
- **Contrôle visuel** de l'application avec `npm start` et dans le conteneur Docker (http://localhost:8080).
- **Relecture du code**, en particulier :
  - les règles métier : devises séparées, combinaison des filtres, critère « Critique » ;
  - l'accessibilité : libellés, clavier, lecteurs d'écran ;
  - la cohérence des noms de fichiers et de composants.
