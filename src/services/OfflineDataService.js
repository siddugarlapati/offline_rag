/**
 * Offline Data Service
 * Handles loading bundled data without any network calls
 */

import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import StorageService from './StorageService';

class OfflineDataService {
  constructor() {
    this.baseDir = FileSystem.documentDirectory + 'rag_data/';
  }

  // Bundled data - embedded in the app
  getBundledData(grade, board) {
    // This is sample data - replace with your actual curriculum content
    const data = {
      version: "1.0",
      grade: grade,
      board: board,
      paragraphs: [
        // Biology
        {
          id: "bio_1",
          text: "Photosynthesis is the process by which green plants use sunlight to synthesize nutrients from carbon dioxide and water. It involves the green pigment chlorophyll and generates oxygen as a byproduct. This process is essential for life on Earth as it produces oxygen and food.",
          embedding: this.generateEmbedding("photosynthesis plants sunlight chlorophyll oxygen"),
          page: 42,
          chapter: "Life Processes",
          subject: "Biology",
          source: "NCERT Biology Class 10"
        },
        {
          id: "bio_2",
          text: "Respiration is the process of breaking down glucose to release energy. It occurs in all living cells and can be aerobic (with oxygen) or anaerobic (without oxygen). Aerobic respiration produces more energy than anaerobic respiration.",
          embedding: this.generateEmbedding("respiration glucose energy aerobic anaerobic cells"),
          page: 45,
          chapter: "Life Processes",
          subject: "Biology",
          source: "NCERT Biology Class 10"
        },
        {
          id: "bio_3",
          text: "The human digestive system consists of the alimentary canal and associated glands. It includes the mouth, esophagus, stomach, small intestine, and large intestine. Digestion involves both mechanical and chemical breakdown of food.",
          embedding: this.generateEmbedding("digestive system stomach intestine food digestion"),
          page: 48,
          chapter: "Life Processes",
          subject: "Biology",
          source: "NCERT Biology Class 10"
        },
        // Physics
        {
          id: "phy_1",
          text: "Newton's first law states that an object at rest stays at rest and an object in motion stays in motion with the same speed and direction unless acted upon by an unbalanced force. This is also known as the law of inertia.",
          embedding: this.generateEmbedding("newton first law motion inertia force rest"),
          page: 78,
          chapter: "Force and Laws of Motion",
          subject: "Physics",
          source: "NCERT Physics Class 10"
        },
        {
          id: "phy_2",
          text: "The SI unit of force is the Newton (N). One Newton is the force required to accelerate a mass of one kilogram at a rate of one meter per second squared. Force equals mass times acceleration (F = ma).",
          embedding: this.generateEmbedding("force newton unit mass acceleration formula"),
          page: 79,
          chapter: "Force and Laws of Motion",
          subject: "Physics",
          source: "NCERT Physics Class 10"
        },
        {
          id: "phy_3",
          text: "Gravity is the force of attraction between any two objects with mass. On Earth, gravity gives weight to physical objects and causes them to fall toward the ground when dropped. The acceleration due to gravity is approximately 9.8 m/s².",
          embedding: this.generateEmbedding("gravity force attraction mass weight acceleration earth"),
          page: 82,
          chapter: "Gravitation",
          subject: "Physics",
          source: "NCERT Physics Class 10"
        },
        // Chemistry
        {
          id: "chem_1",
          text: "Chemical reactions involve the breaking and forming of bonds between atoms. The substances that react are called reactants, and the new substances formed are called products. Chemical equations represent these reactions.",
          embedding: this.generateEmbedding("chemical reactions bonds atoms reactants products equations"),
          page: 12,
          chapter: "Chemical Reactions",
          subject: "Chemistry",
          source: "NCERT Chemistry Class 10"
        },
        {
          id: "chem_2",
          text: "Acids are substances that release hydrogen ions (H+) in water. They taste sour, turn blue litmus paper red, and react with metals to produce hydrogen gas. Common examples include hydrochloric acid, sulfuric acid, and citric acid.",
          embedding: this.generateEmbedding("acids hydrogen ions sour litmus metals hydrochloric"),
          page: 24,
          chapter: "Acids, Bases and Salts",
          subject: "Chemistry",
          source: "NCERT Chemistry Class 10"
        },
        {
          id: "chem_3",
          text: "Bases are substances that release hydroxide ions (OH-) in water. They taste bitter, feel slippery, and turn red litmus paper blue. Common examples include sodium hydroxide, calcium hydroxide, and ammonia.",
          embedding: this.generateEmbedding("bases hydroxide ions bitter slippery litmus sodium"),
          page: 26,
          chapter: "Acids, Bases and Salts",
          subject: "Chemistry",
          source: "NCERT Chemistry Class 10"
        },
        // Mathematics
        {
          id: "math_1",
          text: "A quadratic equation is an equation of the form ax² + bx + c = 0, where a, b, and c are constants and a ≠ 0. It can be solved using the quadratic formula: x = (-b ± √(b² - 4ac)) / 2a",
          embedding: this.generateEmbedding("quadratic equation formula solve roots polynomial"),
          page: 56,
          chapter: "Quadratic Equations",
          subject: "Mathematics",
          source: "NCERT Mathematics Class 10"
        },
        {
          id: "math_2",
          text: "The Pythagorean theorem states that in a right-angled triangle, the square of the hypotenuse is equal to the sum of squares of the other two sides. This is expressed as a² + b² = c², where c is the hypotenuse.",
          embedding: this.generateEmbedding("pythagorean theorem triangle hypotenuse square sides right angle"),
          page: 112,
          chapter: "Triangles",
          subject: "Mathematics",
          source: "NCERT Mathematics Class 10"
        },
        {
          id: "math_3",
          text: "Arithmetic progression (AP) is a sequence of numbers in which the difference between consecutive terms is constant. This difference is called the common difference. The nth term is given by: an = a + (n-1)d",
          embedding: this.generateEmbedding("arithmetic progression sequence common difference term formula"),
          page: 89,
          chapter: "Arithmetic Progressions",
          subject: "Mathematics",
          source: "NCERT Mathematics Class 10"
        },
        // History
        {
          id: "hist_1",
          text: "The French Revolution was a period of radical social and political upheaval in France from 1789 to 1799. It led to the overthrow of the monarchy, establishment of a republic, and significant changes in French society. Key events include the storming of the Bastille and the Reign of Terror.",
          embedding: this.generateEmbedding("french revolution france monarchy republic bastille terror 1789"),
          page: 12,
          chapter: "The French Revolution",
          subject: "History",
          source: "NCERT History Class 10"
        },
        {
          id: "hist_2",
          text: "The Industrial Revolution began in Britain in the late 18th century and spread to other parts of the world. It marked a shift from agrarian economies to industrial manufacturing, with innovations in textile production, steam power, and iron making transforming society.",
          embedding: this.generateEmbedding("industrial revolution britain manufacturing textile steam power factory"),
          page: 45,
          chapter: "The Age of Industrialization",
          subject: "History",
          source: "NCERT History Class 10"
        },
        // Geography
        {
          id: "geo_1",
          text: "Resources are substances or things that are useful to people and have value. They can be classified as natural resources (found in nature), human resources (people and their skills), and human-made resources (created by humans). Conservation of resources is essential for sustainable development.",
          embedding: this.generateEmbedding("resources natural human conservation sustainable development value"),
          page: 8,
          chapter: "Resources and Development",
          subject: "Geography",
          source: "NCERT Geography Class 10"
        },
        {
          id: "geo_2",
          text: "Soil is formed by the weathering of rocks over thousands of years. It consists of minerals, organic matter, water, and air. Different types of soil include alluvial soil, black soil, red soil, and laterite soil. Soil erosion is a major environmental concern.",
          embedding: this.generateEmbedding("soil formation weathering rocks minerals erosion types alluvial"),
          page: 15,
          chapter: "Resources and Development",
          subject: "Geography",
          source: "NCERT Geography Class 10"
        }
      ]
    };

    return data;
  }

  // Simple embedding generation (deterministic based on keywords)
  generateEmbedding(keywords) {
    const embedding = new Array(384).fill(0); // Smaller dimension for mobile
    const words = keywords.toLowerCase().split(' ');
    
    words.forEach((word, idx) => {
      for (let i = 0; i < word.length; i++) {
        const charCode = word.charCodeAt(i);
        const position = (charCode * (idx + 1) + i) % 384;
        embedding[position] += Math.sin(charCode + idx) * 0.1;
      }
    });

    // Normalize
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => norm > 0 ? val / norm : 0);
  }

  // Load data without any downloads
  async loadOfflineData(grade, board) {
    try {
      console.log(`Loading offline data for grade ${grade}, board ${board}`);
      
      // Get bundled data
      const data = this.getBundledData(grade, board);
      
      // Save to local storage for consistency
      const dataPath = this.baseDir + `data_${board}_${grade}.json`;
      await this.ensureDirectory();
      await FileSystem.writeAsStringAsync(dataPath, JSON.stringify(data));
      
      // Save paths
      await StorageService.saveFilePaths(null, null, dataPath);
      await StorageService.markDownloadComplete();
      
      console.log(`Loaded ${data.paragraphs.length} paragraphs`);
      return { dataPath };
    } catch (error) {
      console.error('Error loading offline data:', error);
      throw error;
    }
  }

  async ensureDirectory() {
    const dirInfo = await FileSystem.getInfoAsync(this.baseDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(this.baseDir, { intermediates: true });
    }
  }
}

export default new OfflineDataService();
