# Guide de Déploiement sur Render avec MongoDB Atlas

## Étape 1: Configuration de MongoDB Atlas

1. **Créer un compte MongoDB Atlas**
   - Allez sur https://www.mongodb.com/atlas
   - Créez un compte gratuit

2. **Créer un cluster**
   - Choisissez le plan gratuit (M0 Sandbox)
   - Sélectionnez une région proche de vos utilisateurs
   - Nommez votre cluster (ex: "SearchEngineCluster")

3. **Créer un utilisateur de base de données**
   - Allez dans "Database Access"
   - Ajoutez un nouvel utilisateur
   - Donnez un nom d'utilisateur et un mot de passe sécurisé
   - Donnez-lui les permissions "Read and write to any database"

4. **Configurer l'accès réseau**
   - Allez dans "Network Access"
   - Ajoutez une adresse IP: `0.0.0.0/0` (pour permettre l'accès depuis Render)
   - OU ajoutez l'IP de Render: `0.0.0.0/0`

5. **Obtenir la chaîne de connexion**
   - Allez dans "Database" → "Connect"
   - Choisissez "Connect your application"
   - Copiez la chaîne de connexion
   - Remplacez `<username>` et `<password>` par vos vrais identifiants

## Étape 2: Préparation du projet pour Render

1. **Pousser le code sur GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/search-engine.git
   git push -u origin main
   ```

2. **Configurer les variables d'environnement**
   - Le fichier `.env` est déjà configuré
   - Les variables seront ajoutées dans l'interface Render

## Étape 3: Déploiement sur Render

### Option A: Via l'interface web Render

1. **Créer un compte Render**
   - Allez sur https://render.com
   - Créez un compte gratuit

2. **Créer un nouveau Web Service**
   - Cliquez sur "New +"
   - Choisissez "Web Service"
   - Connectez votre compte GitHub
   - Sélectionnez votre repository

3. **Configurer le service**
   - **Name**: `search-engine`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

4. **Ajouter les variables d'environnement**
   - Allez dans "Environment"
   - Ajoutez ces variables:
     ```
     NODE_ENV=production
     PORT=10000
     MONGODB_URI=votre_chaine_connexion_mongodb_atlas
     ```

5. **Déployer**
   - Cliquez sur "Create Web Service"
   - Render va automatiquement déployer votre application

### Option B: Avec render.yaml

1. **Créer un compte Render**
2. **Connecter votre GitHub**
3. **Créer un Blueprint**
   - Uploadez votre repository
   - Render détectera automatiquement le fichier `render.yaml`
   - Configurez les variables d'environnement dans l'interface

## Étape 4: Vérification du déploiement

1. **Attendez le déploiement**
   - Render construira et déploiera votre application
   - Cela peut prendre 5-10 minutes

2. **Vérifiez les logs**
   - Allez dans "Logs" pour voir si tout fonctionne
   - En cas d'erreur, vérifiez la chaîne de connexion MongoDB

3. **Testez l'application**
   - Votre application sera disponible à l'URL: `https://search-engine.onrender.com`
   - Testez l'interface web
   - Testez les endpoints API

## Variables d'environnement importantes

Dans l'interface Render, ajoutez ces variables:

```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/searchengine?retryWrites=true&w=majority
```

## Dépannage

### Erreurs courantes:

1. **Erreur de connexion MongoDB**
   - Vérifiez que la chaîne de connexion est correcte
   - Assurez-vous que l'IP de Render est autorisée dans MongoDB Atlas
   - Vérifiez que l'utilisateur a les bonnes permissions

2. **Timeout de déploiement**
   - Le plan gratuit de Render a un timeout de 10 minutes
   - Si l'installation des dépendances prend trop de temps, essayez de réduire les dépendances

3. **Application ne démarre pas**
   - Vérifiez les logs de Render
   - Assurez-vous que le port est bien 10000
   - Vérifiez que le script `npm start` fonctionne

### Optimisations pour la production:

1. **Ajouter un health check**
   - L'application a déjà une route `/` qui peut servir de health check

2. **Configurer le cache**
   - Ajoutez des en-têtes de cache pour les fichiers statiques

3. **Monitoring**
   - Surveillez l'utilisation des ressources dans le tableau de bord Render

## URLs après déploiement:

- **Application**: `https://search-engine.onrender.com`
- **API Documentation**: `https://search-engine.onrender.com/api/search?q=test`
- **Health Check**: `https://search-engine.onrender.com/`

## Coûts:

- **Render**: Gratuit (plan Free)
- **MongoDB Atlas**: Gratuit (plan M0 Sandbox)
- **Total**: Gratuit pour un usage personnel/éducatif

## Maintenance:

1. **Mises à jour**
   - Pousser les changements sur GitHub déclenchera automatiquement un nouveau déploiement

2. **Sauvegardes**
   - MongoDB Atlas effectue des sauvegardes automatiques

3. **Monitoring**
   - Surveillez l'utilisation des ressources dans les tableaux de bord Render et MongoDB Atlas
