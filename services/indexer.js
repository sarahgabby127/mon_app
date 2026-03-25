const Content = require('../models/Content');
const natural = require('natural');

class IndexerService {
  constructor() {
    this.stemmer = natural.PorterStemmerFr;
    this.stopwords = new Set(['le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'est', 'dans', 'pour', 'avec', 'par', 'sur', 'que', 'qui', 'ce', 'se', 'si', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'on', 'a', 'avoir', 'être', 'mais', 'ou', 'où', 'comme', 'plus', 'moins', 'très', 'bien', 'aussi', 'alors', 'donc', 'car', 'en', 'y', 'au', 'aux', 'à']);
  }

  // Nettoyer et normaliser le texte
  normalizeText(text) {
    if (!text) return '';
    
    return text
      .toLowerCase()
      .replace(/[^\w\sàâäéèêëïîôöùûüÿç]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Extraire les mots-clés d'un texte
  extractKeywords(text) {
    const normalized = this.normalizeText(text);
    const words = normalized.split(' ');
    
    return words
      .filter(word => word.length > 2 && !this.stopwords.has(word))
      .map(word => this.stemmer.stem(word))
      .filter((word, index, self) => self.indexOf(word) === index);
  }

  // Indexer un nouveau contenu
  async indexContent(contentData) {
    try {
      // Extraire les mots-clés
      const keywords = [
        ...this.extractKeywords(contentData.title),
        ...this.extractKeywords(contentData.description),
        ...this.extractKeywords(contentData.content),
        ...contentData.tags || []
      ];

      // Créer le contenu avec les mots-clés extraits
      const content = new Content({
        ...contentData,
        keywords: [...new Set(keywords)], // Éviter les doublons
        indexedAt: new Date()
      });

      const savedContent = await content.save();
      console.log(`Contenu indexé: ${savedContent.title}`);
      return savedContent;
    } catch (error) {
      console.error('Erreur lors de l\'indexation:', error);
      throw error;
    }
  }

  // Indexer plusieurs contenus en lot
  async indexMultipleContents(contentsData) {
    try {
      const results = [];
      for (const contentData of contentsData) {
        const result = await this.indexContent(contentData);
        results.push(result);
      }
      return results;
    } catch (error) {
      console.error('Erreur lors de l\'indexation par lot:', error);
      throw error;
    }
  }

  // Mettre à jour un contenu indexé
  async updateIndexedContent(id, contentData) {
    try {
      const keywords = [
        ...this.extractKeywords(contentData.title),
        ...this.extractKeywords(contentData.description),
        ...this.extractKeywords(contentData.content),
        ...contentData.tags || []
      ];

      const updatedContent = await Content.findByIdAndUpdate(
        id,
        {
          ...contentData,
          keywords: [...new Set(keywords)],
          updatedAt: new Date()
        },
        { new: true }
      );

      if (updatedContent) {
        console.log(`Contenu mis à jour: ${updatedContent.title}`);
      }
      return updatedContent;
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      throw error;
    }
  }

  // Supprimer un contenu de l'index
  async removeFromIndex(id) {
    try {
      const deletedContent = await Content.findByIdAndDelete(id);
      if (deletedContent) {
        console.log(`Contenu supprimé de l'index: ${deletedContent.title}`);
      }
      return deletedContent;
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      throw error;
    }
  }

  // Obtenir des statistiques sur l'index
  async getIndexStats() {
    try {
      const totalContents = await Content.countDocuments();
      const categories = await Content.distinct('category');
      const latestIndexed = await Content.findOne().sort({ indexedAt: -1 });
      
      return {
        totalContents,
        categoriesCount: categories.length,
        categories,
        latestIndexed: latestIndexed ? latestIndexed.indexedAt : null
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  }

  // Réindexer tous les contenus (utile après modification de l'algorithme)
  async reindexAll() {
    try {
      const contents = await Content.find({});
      console.log(`Début de la réindexation de ${contents.length} contenus...`);
      
      for (const content of contents) {
        const keywords = [
          ...this.extractKeywords(content.title),
          ...this.extractKeywords(content.description),
          ...this.extractKeywords(content.content),
          ...content.tags || []
        ];
        
        await Content.findByIdAndUpdate(content._id, {
          keywords: [...new Set(keywords)],
          indexedAt: new Date()
        });
      }
      
      console.log('Réindexation terminée');
      return contents.length;
    } catch (error) {
      console.error('Erreur lors de la réindexation:', error);
      throw error;
    }
  }
}

module.exports = new IndexerService();
