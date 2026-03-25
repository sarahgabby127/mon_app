const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Route principale de recherche
router.get('/search', searchController.search.bind(searchController));

// Route pour les suggestions automatiques
router.get('/suggestions', searchController.getSuggestions.bind(searchController));

// Route pour la correction orthographique
router.get('/spellcheck', searchController.spellCheck.bind(searchController));

// Route pour les statistiques de recherche
router.get('/stats', searchController.getSearchStats.bind(searchController));

module.exports = router;
