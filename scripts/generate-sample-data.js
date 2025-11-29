/**
 * Sample data generator for testing
 * This creates mock curriculum data with random embeddings
 * In production, use actual sentence transformer models
 */

const fs = require('fs');
const path = require('path');

// Sample curriculum content
const sampleContent = {
  cbse: {
    10: {
      biology: [
        {
          text: "Photosynthesis is the process by which green plants use sunlight to synthesize nutrients from carbon dioxide and water. It involves the green pigment chlorophyll and generates oxygen as a byproduct.",
          chapter: "Life Processes",
          page: 42,
          subject: "Biology"
        },
        {
          text: "The process requires light energy, which is absorbed by chlorophyll. This energy is used to split water molecules into hydrogen and oxygen. The hydrogen is then combined with carbon dioxide to form glucose.",
          chapter: "Life Processes",
          page: 43,
          subject: "Biology"
        },
        {
          text: "Respiration is the process of breaking down glucose to release energy. It occurs in all living cells and can be aerobic (with oxygen) or anaerobic (without oxygen).",
          chapter: "Life Processes",
          page: 45,
          subject: "Biology"
        }
      ],
      physics: [
        {
          text: "Newton's first law states that an object at rest stays at rest and an object in motion stays in motion with the same speed and direction unless acted upon by an unbalanced force.",
          chapter: "Force and Laws of Motion",
          page: 78,
          subject: "Physics"
        },
        {
          text: "The SI unit of force is the Newton (N). One Newton is the force required to accelerate a mass of one kilogram at a rate of one meter per second squared.",
          chapter: "Force and Laws of Motion",
          page: 79,
          subject: "Physics"
        }
      ],
      chemistry: [
        {
          text: "Chemical reactions involve the breaking and forming of bonds between atoms. The substances that react are called reactants, and the new substances formed are called products.",
          chapter: "Chemical Reactions",
          page: 12,
          subject: "Chemistry"
        }
      ],
      mathematics: [
        {
          text: "A quadratic equation is an equation of the form ax² + bx + c = 0, where a, b, and c are constants and a ≠ 0. It can be solved using the quadratic formula: x = (-b ± √(b² - 4ac)) / 2a",
          chapter: "Quadratic Equations",
          page: 56,
          subject: "Mathematics"
        }
      ]
    }
  }
};

// Generate random embedding (768 dimensions for all-MiniLM-L6-v2)
function generateRandomEmbedding(seed = 0) {
  const embedding = [];
  for (let i = 0; i < 768; i++) {
    // Use seed for reproducibility
    const x = Math.sin(seed + i) * 10000;
    embedding.push((x - Math.floor(x)) * 2 - 1); // Range: -1 to 1
  }
  
  // Normalize
  const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / norm);
}

// Generate data for a specific grade and board
function generateData(board, grade) {
  const content = sampleContent[board]?.[grade];
  
  if (!content) {
    console.error(`No content found for ${board} grade ${grade}`);
    return null;
  }

  const paragraphs = [];
  let id = 0;

  // Process all subjects
  Object.keys(content).forEach(subject => {
    content[subject].forEach((para, idx) => {
      paragraphs.push({
        id: `${subject}_${id++}`,
        text: para.text,
        embedding: generateRandomEmbedding(id * 100),
        page: para.page,
        chapter: para.chapter,
        subject: para.subject.charAt(0).toUpperCase() + para.subject.slice(1),
        source: `NCERT ${para.subject.charAt(0).toUpperCase() + para.subject.slice(1)} Class ${grade}`
      });
    });
  });

  return {
    version: "1.0",
    grade: grade.toString(),
    board: board,
    paragraphs: paragraphs,
    metadata: {
      generated: new Date().toISOString(),
      totalParagraphs: paragraphs.length,
      subjects: Object.keys(content)
    }
  };
}

// Main execution
function main() {
  const outputDir = path.join(__dirname, '..', 'sample-data');
  
  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Generate data for CBSE Grade 10
  const data = generateData('cbse', 10);
  
  if (data) {
    const filename = `cbse_grade10_data.json`;
    const filepath = path.join(outputDir, filename);
    
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
    console.log(`✓ Generated ${filename}`);
    console.log(`  - Paragraphs: ${data.paragraphs.length}`);
    console.log(`  - Subjects: ${data.metadata.subjects.join(', ')}`);
    console.log(`  - File size: ${(fs.statSync(filepath).size / 1024).toFixed(2)} KB`);
  }

  // Generate README
  const readme = `# Sample Data

This directory contains sample curriculum data for testing.

## Files

- \`cbse_grade10_data.json\` - Sample data for CBSE Grade 10

## Structure

Each JSON file contains:
- \`version\`: Data format version
- \`grade\`: Grade level
- \`board\`: Education board
- \`paragraphs\`: Array of content with embeddings
- \`metadata\`: Additional information

## Note

The embeddings in these files are randomly generated for testing purposes.
In production, use actual embeddings from sentence transformer models.

## Usage

Upload these files to Supabase storage for testing the app.
`;

  fs.writeFileSync(path.join(outputDir, 'README.md'), readme);
  console.log('✓ Generated README.md');
}

main();
