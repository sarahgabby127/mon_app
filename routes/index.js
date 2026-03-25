const express = require('express');
const router = express.Router();
const indexerService = require('../services/indexer');

// Indexer un nouveau contenu
router.post('/index', async (req, res) => {
  try {
    const content = await indexerService.indexContent(req.body);
    res.status(201).json({
      success: true,
      message: 'Contenu indexé avec succès',
      data: content
    });
  } catch (error) {
    console.error('Erreur lors de l\'indexation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'indexation du contenu'
    });
  }
});

// Indexer plusieurs contenus
router.post('/index/batch', async (req, res) => {
  try {
    const { contents } = req.body;
    if (!Array.isArray(contents)) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre contents doit être un tableau'
      });
    }

    const results = await indexerService.indexMultipleContents(contents);
    res.status(201).json({
      success: true,
      message: `${results.length} contenus indexés avec succès`,
      data: results
    });
  } catch (error) {
    console.error('Erreur lors de l\'indexation par lot:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'indexation par lot'
    });
  }
});

// Mettre à jour un contenu indexé
router.put('/index/:id', async (req, res) => {
  try {
    const content = await indexerService.updateIndexedContent(req.params.id, req.body);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Contenu mis à jour avec succès',
      data: content
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du contenu'
    });
  }
});

// Supprimer un contenu de l'index
router.delete('/index/:id', async (req, res) => {
  try {
    const content = await indexerService.removeFromIndex(req.params.id);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Contenu supprimé avec succès',
      data: content
    });
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du contenu'
    });
  }
});

// Obtenir les statistiques de l'index
router.get('/index/stats', async (req, res) => {
  try {
    const stats = await indexerService.getIndexStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// Réindexer tous les contenus
router.post('/index/reindex', async (req, res) => {
  try {
    const count = await indexerService.reindexAll();
    res.json({
      success: true,
      message: `${count} contenus réindexés avec succès`
    });
  } catch (error) {
    console.error('Erreur lors de la réindexation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réindexation'
    });
  }
});

module.exports = router;
