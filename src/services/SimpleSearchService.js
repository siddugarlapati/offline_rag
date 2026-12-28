/**
 * Offline lexical retrieval over bundled sample paragraphs. This is not model
 * inference or semantic similarity. Do not present scores as probabilities.
 */
import * as FileSystem from 'expo-file-system';

class SimpleSearchService {
  constructor() {
    this.reset();
  }

  async initialize(dataPath) {
    // Always reload: changing the selection must not reuse a previous corpus.
    this.reset();
    if (typeof dataPath !== 'string' || !dataPath) {
      throw new Error('No local sample data found');
    }
    const data = JSON.parse(await FileSystem.readAsStringAsync(dataPath));
    if (!data || !Array.isArray(data.paragraphs) ||
        !data.paragraphs.length ||
        data.paragraphs.some(item => !item || typeof item.text !== 'string' || !item.text.trim())) {
      throw new Error('Invalid sample data format');
    }
    this.data = data;
    this.initialized = true;
    return true;
  }

  tokenize(text) {
    return text.toLowerCase().normalize('NFKC')
      .match(/[\p{L}\p{N}\p{M}]+/gu)?.filter(token =>
        !['what', 'which', 'how', 'why', 'when', 'where', 'who', 'the', 'a', 'an', 'is', 'are', 'of', 'to', 'in', 'and', 'explain'].includes(token)) || [];
  }

  async search(query, topK = 5) {
    if (!this.initialized) throw new Error('Search service not initialized');
    if (typeof query !== 'string' || !query.trim() || query.length > 500) {
      throw new Error('Enter a query of 1–500 characters');
    }
    if (!Number.isInteger(topK) || topK < 1 || topK > 10) {
      throw new Error('Invalid result limit');
    }
    const queryTokens = [...new Set(this.tokenize(query))];
    if (!queryTokens.length) return [];
    const results = this.data.paragraphs.flatMap((item, index) => {
      const words = new Set(this.tokenize(item.text));
      const matches = queryTokens.filter(token => words.has(token)).length;
      if (!matches) return [];
      return [{text: item.text, score: matches / queryTokens.length,
        subject: item.subject, chapter: item.chapter, index}];
    });
    return results.sort((a,b) => b.score - a.score || a.index - b.index).slice(0,topK);
  }

  reset() {
    this.data = null;
    this.initialized = false;
  }
}

export default new SimpleSearchService();
