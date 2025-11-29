import { InferenceSession, Tensor } from 'onnxruntime-react-native';
import * as FileSystem from 'expo-file-system';

class SearchService {
  constructor() {
    this.session = null;
    this.index = null;
    this.data = null;
    this.initialized = false;
    this.vocabulary = null;
  }

  // Initialize the search service with downloaded files
  async initialize(modelPath, indexPath, dataPath) {
    try {
      if (this.initialized) {
        console.log('Search service already initialized');
        return true;
      }

      console.log('Initializing search service...');

      // Verify files exist
      await this.verifyFiles(modelPath, indexPath, dataPath);

      // Load ONNX model
      console.log('Loading ONNX model...');
      this.session = await InferenceSession.create(modelPath);
      console.log('ONNX model loaded successfully');

      // Load index (FAISS index as binary)
      console.log('Loading search index...');
      const indexContent = await FileSystem.readAsStringAsync(indexPath, {
        encoding: FileSystem.EncodingType.Base64,
      });
      this.index = this.parseIndex(indexContent);
      console.log('Search index loaded');

      // Load data (paragraphs/content)
      console.log('Loading content data...');
      const dataContent = await FileSystem.readAsStringAsync(dataPath);
      this.data = JSON.parse(dataContent);
      
      // Validate data structure
      if (!this.data.paragraphs || !Array.isArray(this.data.paragraphs)) {
        throw new Error('Invalid data format: missing paragraphs array');
      }

      // Build vocabulary from data if available
      if (this.data.vocabulary) {
        this.vocabulary = this.data.vocabulary;
      }

      console.log(`Loaded ${this.data.paragraphs.length} paragraphs`);
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Error initializing search service:', error);
      this.initialized = false;
      throw new Error(`Failed to initialize search: ${error.message}`);
    }
  }

  // Verify files exist and are valid
  async verifyFiles(modelPath, indexPath, dataPath) {
    const files = [
      { path: modelPath, name: 'Model' },
      { path: indexPath, name: 'Index' },
      { path: dataPath, name: 'Data' },
    ];

    for (const file of files) {
      const info = await FileSystem.getInfoAsync(file.path);
      if (!info.exists) {
        throw new Error(`${file.name} file not found at ${file.path}`);
      }
      if (info.size === 0) {
        throw new Error(`${file.name} file is empty`);
      }
    }
  }

  // Parse FAISS index from binary
  parseIndex(base64Content) {
    // This is a simplified version - in production, you'd use a proper FAISS parser
    // For now, we'll store embeddings directly in the JSON data
    return { loaded: true };
  }

  // Improved tokenization with basic preprocessing
  tokenize(text) {
    // Normalize text
    const normalized = text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, ' ') // Remove punctuation
      .replace(/\s+/g, ' '); // Normalize whitespace

    // Split into tokens
    const tokens = normalized.split(' ').filter(t => t.length > 0);
    
    // Limit to max sequence length
    return tokens.slice(0, 512);
  }

  // Convert tokens to IDs using vocabulary or hash function
  tokensToIds(tokens) {
    const maxVocabSize = 30000;
    const inputIds = new Int32Array(512).fill(0); // Padding token = 0

    tokens.forEach((token, idx) => {
      if (idx >= 512) return;
      
      if (this.vocabulary && this.vocabulary[token]) {
        // Use vocabulary if available
        inputIds[idx] = this.vocabulary[token];
      } else {
        // Fallback to hash function
        let hash = 0;
        for (let i = 0; i < token.length; i++) {
          hash = ((hash << 5) - hash) + token.charCodeAt(i);
          hash = hash & hash; // Convert to 32-bit integer
        }
        inputIds[idx] = Math.abs(hash) % maxVocabSize + 1; // +1 to avoid padding token
      }
    });

    return inputIds;
  }

  // Generate embedding for query
  async generateEmbedding(query) {
    try {
      if (!this.session) {
        throw new Error('Model not loaded');
      }

      // Tokenize query
      const tokens = this.tokenize(query);
      
      if (tokens.length === 0) {
        throw new Error('Query is empty after tokenization');
      }

      // Convert to input IDs
      const inputIds = this.tokensToIds(tokens);

      // Create attention mask (1 for real tokens, 0 for padding)
      const attentionMask = new Int32Array(512).fill(0);
      for (let i = 0; i < Math.min(tokens.length, 512); i++) {
        attentionMask[i] = 1;
      }

      // Create input tensors
      const inputIdsTensor = new Tensor('int32', inputIds, [1, 512]);
      const attentionMaskTensor = new Tensor('int32', attentionMask, [1, 512]);
      
      // Run inference
      const feeds = {
        input_ids: inputIdsTensor,
        attention_mask: attentionMaskTensor,
      };
      
      const results = await this.session.run(feeds);
      
      // Get embedding from output (usually last_hidden_state or pooler_output)
      let embedding;
      if (results.last_hidden_state) {
        // Use mean pooling of last hidden state
        const hiddenState = results.last_hidden_state.data;
        const hiddenSize = hiddenState.length / 512;
        embedding = this.meanPooling(hiddenState, attentionMask, hiddenSize);
      } else if (results.pooler_output) {
        embedding = Array.from(results.pooler_output.data);
      } else {
        throw new Error('Unexpected model output format');
      }
      
      return embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw new Error(`Embedding generation failed: ${error.message}`);
    }
  }

  // Mean pooling with attention mask
  meanPooling(hiddenState, attentionMask, hiddenSize) {
    const embedding = new Array(hiddenSize).fill(0);
    let tokenCount = 0;

    for (let i = 0; i < 512; i++) {
      if (attentionMask[i] === 1) {
        for (let j = 0; j < hiddenSize; j++) {
          embedding[j] += hiddenState[i * hiddenSize + j];
        }
        tokenCount++;
      }
    }

    // Average
    if (tokenCount > 0) {
      for (let j = 0; j < hiddenSize; j++) {
        embedding[j] /= tokenCount;
      }
    }

    return embedding;
  }

  // Calculate cosine similarity
  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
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
      const queryEmbedding = await this.generateEmbedding(query);

      if (!queryEmbedding || queryEmbedding.length === 0) {
        throw new Error('Failed to generate query embedding');
      }

      // Calculate similarity with all paragraphs
      const results = this.data.paragraphs.map((item, idx) => {
        if (!item.embedding || item.embedding.length !== queryEmbedding.length) {
          console.warn(`Invalid embedding for paragraph ${idx}`);
          return null;
        }

        const similarity = this.cosineSimilarity(queryEmbedding, item.embedding);
        return {
          text: item.text,
          score: similarity,
          page: item.page,
          source: item.source,
          chapter: item.chapter,
          subject: item.subject,
          index: idx,
        };
      }).filter(item => item !== null);

      if (results.length === 0) {
        throw new Error('No valid results found');
      }

      // Sort by similarity and return top K
      results.sort((a, b) => b.score - a.score);
      
      const topResults = results.slice(0, topK);
      console.log(`Found ${topResults.length} results, top score: ${topResults[0]?.score.toFixed(3)}`);
      
      return topResults;
    } catch (error) {
      console.error('Search error:', error);
      throw new Error(`Search failed: ${error.message}`);
    }
  }

  // Reset service
  reset() {
    this.session = null;
    this.index = null;
    this.data = null;
    this.initialized = false;
    this.vocabulary = null;
  }
}

export default new SearchService();
