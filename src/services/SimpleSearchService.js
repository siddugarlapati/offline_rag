/**
 * Simple Search Service (No ONNX)
 * Uses basic keyword matching and simple embeddings
 * Works completely offline without ML models
 */

import * as FileSystem from 'expo-file-system';

class SimpleSearchService {
  constructor() {
    this.data = null;
    this.initialized = false;
  }

  // Initialize with local data only
  async initialize(dataPath) {
    try {
      if (this.initialized) {
        console.log('Search service already initialized');
        return true;
      }

      console.log('Initializing simple search service...');

      // Load data
      const dataContent = await FileSystem.readAsStringAsync(dataPath);
      this.data = JSON.parse(dataContent);
      
      if (!this.data.paragraphs || !Array.isArray(this.data.paragraphs)) {
        throw new Error('Invalid data format');
      }

      console.log(`Loaded ${this.data.paragraphs.length} paragraphs`);
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Error initializing search service:', error);
      throw error;
    }
  }

  // Simple tokenization
  tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2); // Remove very short words
  }

  // Generate simple embedding from text
  generateSimpleEmbedding(text) {
    const embedding = new Array(384).fill(0);
    const tokens = this.tokenize(text);
    
    tokens.forEach((token, idx) => {
      for (let i = 0; i < token.length; i++) {
        const charCode = token.charCodeAt(i);
        const position = (charCode * (idx + 1) + i) % 384;
        embedding[position] += Math.sin(charCode + idx) * 0.1;
      }
    });

    // Normalize
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => norm > 0 ? val / norm : 0);
  }

  // Calculate cosine similarity
  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator > 0 ? dotProduct / denominator : 0;
  }

  // Keyword matching score
  keywordScore(query, text) {
    const queryTokens = this.tokenize(query);
    const textTokens = this.tokenize(text);
    
    let matches = 0;
    queryTokens.forEach(qToken => {
      if (textTokens.some(tToken => tToken.includes(qToken) || qToken.includes(tToken))) {
        matches++;
      }
    });
    
    return queryTokens.length > 0 ? matches / queryTokens.length : 0;
  }

  // Search for relevant content
  async search(query, topK = 5) {
    try {
      if (!this.initialized) {
        throw new Error('Search service not initialized');
      }

      if (!query || query.trim().length === 0) {
        throw new Error('Query cannot be empty');
      }

      console.log(`Searching for: "${query}"`);

      // Generate embedding for query
      const queryEmbedding = this.generateSimpleEmbedding(query);

      // Calculate similarity with all paragraphs
      const results = this.data.paragraphs.map((item, idx) => {
        // Combine embedding similarity and keyword matching
        const embeddingSimilarity = this.cosineSimilarity(queryEmbedding, item.embedding);
        const keywordSimilarity = this.keywordScore(query, item.text);
        
        // Weighted combination (70% embedding, 30% keywords)
        const score = embeddingSimilarity * 0.7 + keywordSimilarity * 0.3;
        
        return {
          text: item.text,
          score: score,
          page: item.page,
          source: item.source,
          chapter: item.chapter,
          subject: item.subject,
          index: idx,
        };
      });

      // Sort by score and return top K
      results.sort((a, b) => b.score - a.score);
      
      const topResults = results.slice(0, topK);
      console.log(`Found ${topResults.length} results, top score: ${topResults[0]?.score.toFixed(3)}`);
      
      return topResults;
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }

  // Reset service
  reset() {
    this.data = null;
    this.initialized = false;
  }
}

export default new SimpleSearchService();
