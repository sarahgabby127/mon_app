# Moteur de Recherche Interne

Un moteur de recherche interne personnalisé pour sites web développé avec Node.js, Express et MongoDB.

## Fonctionnalités

### Fonctionnalités de base
- ✅ Indexation automatique des contenus
- ✅ Recherche par mots-clés
- ✅ API REST pour les recherches (`/search?q=motcle`)
- ✅ Classement des résultats par pertinence
- ✅ Interface web moderne avec barre de recherche
- ✅ Résultats au format JSON

### Fonctionnalités avancées
- ✅ Suggestions automatiques pendant la saisie
- ✅ Recherche avec plusieurs mots-clés
- ✅ Historique des recherches (compteur)
- ✅ Statistiques des recherches
- ✅ Tri des résultats par pertinence ou date
- ✅ Mise en évidence des mots trouvés
- 🔄 Correction orthographique (en développement)

## Architecture

```
search-engine/
├── server.js              # Serveur Express principal
├── models/
│   └── Content.js         # Modèle MongoDB pour les contenus
├── routes/
│   └── search.js          # Routes API de recherche
├── services/
│   └── indexer.js         # Service d'indexation
├── controllers/
│   └── searchController.js # Logique de recherche
├── database/              # Scripts de base de données
├── public/
│   └── index.html         # Interface web
├── package.json           # Dépendances du projet
└── README.md             # Documentation
```

## Installation

### Prérequis
- Node.js (version 14 ou supérieure)
- MongoDB (installé localement ou serveur distant)

### Étapes d'installation

1. **Cloner le projet**
   ```bash
   cd search-engine
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer la base de données**
   - Copier `.env.example` vers `.env`
   - Modifier la chaîne de connexion MongoDB si nécessaire

4. **Démarrer le serveur**
   ```bash
   npm start
   ```
   
   Pour le développement avec auto-reload :
   ```bash
   npm run dev
   ```

5. **Accéder à l'application**
   - Interface web : http://localhost:3000
   - API : http://localhost:3000/api

## API Endpoints

### Recherche
- `GET /api/search?q=motcle&page=1&limit=20&category=tech&sortBy=relevance`
  - `q`: Terme de recherche (requis)
  - `page`: Page de résultats (défaut: 1)
  - `limit`: Nombre de résultats par page (défaut: 20)
  - `category`: Filtrer par catégorie
  - `sortBy`: `relevance` ou `date` (défaut: relevance)

### Suggestions
- `GET /api/suggestions?q=mot&limit=5`
  - Retourne des suggestions de recherche

### Statistiques
- `GET /api/stats`
  - Retourne les statistiques de recherche

### Indexation
- `POST /api/index`
  - Indexer un nouveau contenu
  ```json
  {
    "title": "Titre du contenu",
    "description": "Description",
    "content": "Contenu complet",
    "tags": ["tag1", "tag2"],
    "url": "https://example.com",
    "category": "tech",
    "author": "Auteur"
  }
  ```

## Fonctionnement technique

### Indexation
1. Les contenus sont analysés et tokenisés
2. Les mots-clés sont extraits en utilisant le stemming français
3. Les stopwords sont filtrés
4. Les contenus sont stockés dans MongoDB avec des index optimisés

### Algorithme de pertinence
Le score de pertinence est calculé en fonction de :
- **Correspondance dans le titre** : +10 points
- **Correspondance dans la description** : +5 points
- **Correspondance dans le contenu** : +2 points
- **Correspondance dans les tags** : +3 points
- **Nombre d'occurrences** : +1 point par occurrence
- **Fraîcheur du contenu** : Bonus pour les contenus récents

### Recherche
1. La requête est normalisée et tokenisée
2. Recherche MongoDB avec expressions régulières
3. Calcul des scores de pertinence
4. Tri des résultats
5. Mise en évidence des termes trouvés

## Technologies utilisées

- **Backend**: Node.js, Express.js
- **Base de données**: MongoDB avec Mongoose
- **Traitement du langage**: Natural.js (stemming français)
- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Styling**: CSS moderne avec gradients et animations

## Développement

### Structure des fichiers

#### Models (`models/Content.js`)
- Schéma Mongoose pour les contenus
- Index textuels pour la recherche
- Méthodes de calcul de pertinence

#### Services (`services/indexer.js`)
- Logique d'indexation
- Traitement du langage naturel
- Nettoyage et normalisation du texte

#### Controllers (`controllers/searchController.js`)
- Logique de recherche
- Gestion des suggestions
- Calcul des scores

#### Routes (`routes/search.js`)
- Définition des endpoints API
- Validation des requêtes

#### Frontend (`public/index.html`)
- Interface utilisateur moderne
- Appels API asynchrones
- Gestion des filtres et pagination

### Personnalisation

#### Ajouter de nouveaux filtres
1. Modifier le schéma `Content.js`
2. Ajouter le filtre dans `searchController.js`
3. Mettre à jour l'interface frontend

#### Améliorer l'algorithme de pertinence
1. Modifier la méthode `calculateRelevanceScore` dans `Content.js`
2. Tester avec différents types de contenu

#### Ajouter des sources de données
1. Créer de nouveaux services d'indexation
2. Adapter le format des données au modèle existant

## Tests

### Ajouter des données de test
L'interface web inclut un bouton "Charger des données de test" pour peupler la base de données avec des exemples.

### Tests manuels
1. Tester la recherche avec différents termes
2. Vérifier la pertinence des résultats
3. Tester les filtres et la pagination
4. Valider les suggestions automatiques

## Déploiement

### Production
1. Configurer les variables d'environnement
2. Utiliser un processus manager (PM2)
3. Configurer un reverse proxy (Nginx)
4. Activer HTTPS

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Contribuer

1. Fork le projet
2. Créer une branche de fonctionnalité
3. Commit les changements
4. Push vers la branche
5. Créer une Pull Request

## Licence

Projet éducatif - Licence ISC

## Support

Pour toute question ou problème, veuillez créer une issue dans le repository du projet.
