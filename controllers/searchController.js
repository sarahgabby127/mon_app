const Content = require('../models/Content');
const natural = require('natural');

class SearchController {
  constructor() {
    this.stemmer = natural.PorterStemmerFr;
    this.stopwords = new Set(['le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'est', 'dans', 'pour', 'avec', 'par', 'sur', 'que', 'qui', 'ce', 'se', 'si', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'on', 'a', 'avoir', 'être', 'mais', 'ou', 'où', 'comme', 'plus', 'moins', 'très', 'bien', 'aussi', 'alors', 'donc', 'car', 'en', 'y', 'au', 'aux', 'à']);
  }

  // Normaliser et traiter la requête de recherche
  processQuery(query) {
    if (!query) return [];
    
    return query
      .toLowerCase()
      .replace(/[^\w\sàâäéèêëïîôöùûüÿç]/g, ' ')
      .split(' ')
      .filter(word => word.length > 2 && !this.stopwords.has(word))
      .map(word => this.stemmer.stem(word));
  }

  // Recherche principale
  async search(req, res) {
    try {
      const { q, category, sortBy = 'relevance', limit = 20, page = 1 } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Le paramètre de recherche "q" est requis'
        });
      }

      const queryTerms = this.processQuery(q);
      const skip = (page - 1) * limit;

      // Construire la requête MongoDB
      let searchQuery = {
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { content: { $regex: q, $options: 'i' } },
          { tags: { $in: [new RegExp(q, 'i')] } }
        ]
      };

      // Filtrer par catégorie si spécifiée
      if (category) {
        searchQuery.category = category;
      }

      // Exécuter la recherche
      let results = await Content.find(searchQuery)
        .skip(skip)
        .limit(parseInt(limit));

      // Calculer le score de pertinence pour chaque résultat
      results = results.map(result => {
        const resultObj = result.toObject();
        resultObj.relevanceScore = result.calculateRelevanceScore(queryTerms);
        return resultObj;
      });

      // Trier les résultats
      if (sortBy === 'relevance') {
        results.sort((a, b) => b.relevanceScore - a.relevanceScore);
      } else if (sortBy === 'date') {
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      // Mettre en évidence les termes trouvés
      results = results.map(result => ({
        ...result,
        highlightedTitle: this.highlightTerms(result.title, queryTerms),
        highlightedDescription: this.highlightTerms(result.description, queryTerms),
        highlightedContent: this.highlightTerms(result.content.substring(0, 300) + '...', queryTerms)
      }));

      // Compter le nombre total de résultats pour la pagination
      const totalResults = await Content.countDocuments(searchQuery);

      // Mettre à jour le compteur de recherches
      await Content.updateMany(
        { _id: { $in: results.map(r => r._id) } },
        { $inc: { searchCount: 1 } }
      );

      res.json({
        success: true,
        query: q,
        queryTerms,
        results,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalResults / limit),
          totalResults,
          limit: parseInt(limit)
        },
        searchTime: Date.now()
      });

    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la recherche'
      });
    }
  }

  // Suggestions automatiques
  async getSuggestions(req, res) {
    try {
      const { q, limit = 5 } = req.query;
      
      if (!q || q.length < 2) {
        return res.json({ suggestions: [] });
      }

      // Rechercher des contenus dont le titre ou les tags correspondent
      const suggestions = await Content.find({
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { tags: { $regex: q, $options: 'i' } }
        ]
      })
      .limit(parseInt(limit))
      .select('title tags');

      // Extraire les suggestions uniques
      const uniqueSuggestions = new Set();
      suggestions.forEach(doc => {
        uniqueSuggestions.add(doc.title);
        doc.tags.forEach(tag => uniqueSuggestions.add(tag));
      });

      res.json({
        suggestions: Array.from(uniqueSuggestions).slice(0, limit)
      });

    } catch (error) {
      console.error('Erreur lors des suggestions:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors des suggestions'
      });
    }
  }

  // Correction orthographique simple
  async spellCheck(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.json({ corrected: q, suggestions: [] });
      }

      // Pour l'instant, implémentation simple
      // Dans une version avancée, on pourrait utiliser un dictionnaire ou une API
      const words = q.split(' ');
      const correctedWords = words.map(word => {
        // Recherche de mots similaires dans la base de données
        return word; // Placeholder
      });

      res.json({
        original: q,
        corrected: correctedWords.join(' '),
        suggestions: []
      });

    } catch (error) {
      console.error('Erreur lors de la correction orthographique:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la correction orthographique'
      });
    }
  }

  // Mettre en évidence les termes de recherche
  highlightTerms(text, terms) {
    if (!text || !terms.length) return text;
    
    let highlightedText = text;
    terms.forEach(term => {
      const regex = new RegExp(`(${term})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark>$1</mark>');
    });
    
    return highlightedText;
  }

  // Obtenir les statistiques de recherche
  async getSearchStats(req, res) {
    try {
      const stats = await Content.aggregate([
        {
          $group: {
            _id: null,
            totalSearches: { $sum: '$searchCount' },
            avgSearchesPerContent: { $avg: '$searchCount' },
            mostSearched: { $max: '$searchCount' }
          }
        }
      ]);

      const mostSearchedContent = await Content.find()
        .sort({ searchCount: -1 })
        .limit(10)
        .select('title searchCount');

      const categoryStats = await Content.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalSearches: { $sum: '$searchCount' }
          }
        }
      ]);

      res.json({
        success: true,
        stats: stats[0] || {},
        mostSearchedContent,
        categoryStats
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la récupération des statistiques'
      });
    }
  }
}

module.exports = new SearchController();
