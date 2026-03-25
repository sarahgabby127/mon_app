const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    index: true
  },
  description: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    index: true
  }],
  url: {
    type: String,
    required: true
  },
  author: {
    type: String,
    default: 'Anonymous'
  },
  category: {
    type: String,
    default: 'general'
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  searchCount: {
    type: Number,
    default: 0
  },
  indexedAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour améliorer les performances de recherche
contentSchema.index({ title: 'text', description: 'text', content: 'text', tags: 'text' });
contentSchema.index({ category: 1, createdAt: -1 });

// Méthode pour calculer le score de pertinence
contentSchema.methods.calculateRelevanceScore = function(queryTerms) {
  let score = 0;
  const searchText = `${this.title} ${this.description} ${this.content} ${this.tags.join(' ')}`.toLowerCase();
  
  queryTerms.forEach(term => {
    const termLower = term.toLowerCase();
    
    // Score plus élevé pour les correspondances dans le titre
    if (this.title.toLowerCase().includes(termLower)) {
      score += 10;
    }
    
    // Score moyen pour la description
    if (this.description.toLowerCase().includes(termLower)) {
      score += 5;
    }
    
    // Score de base pour le contenu
    if (this.content.toLowerCase().includes(termLower)) {
      score += 2;
    }
    
    // Score pour les tags
    if (this.tags.some(tag => tag.toLowerCase().includes(termLower))) {
      score += 3;
    }
    
    // Compter le nombre d'occurrences
    const occurrences = (searchText.match(new RegExp(termLower, 'g')) || []).length;
    score += occurrences;
  });
  
  // Facteur de fraîcheur (contenu plus récent = meilleur score)
  const daysSinceCreation = (Date.now() - this.createdAt) / (1000 * 60 * 60 * 24);
  score += Math.max(0, 5 - daysSinceCreation / 30);
  
  return score;
};

module.exports = mongoose.model('Content', contentSchema);
