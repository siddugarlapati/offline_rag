# Offline RAG Curriculum Search - Example Flow

## Overview
This app provides offline semantic search for curriculum content using RAG (Retrieval-Augmented Generation) with local AI models.

---

## User Journey Flow

### 1️⃣ First Launch - Selection Screen

**User arrives at the app for the first time**

```
┌─────────────────────────────────┐
│   📚 Curriculum Search          │
│                                 │
│   Select your grade and board   │
│   to get started                │
│                                 │
│   Grade: [Select Grade ▼]      │
│          Grade 6               │
│          Grade 7               │
│          Grade 8               │
│          ...                   │
│                                 │
│   Board: [Select Board ▼]      │
│          CBSE                  │
│          ICSE                  │
│          State Board           │
│          IGCSE                 │
│                                 │
│   [     Continue     ]          │
└─────────────────────────────────┘
```

**User Actions:**
1. Selects "Grade 10"
2. Selects "CBSE"
3. Taps "Continue"

**What Happens:**
- Selection saved to AsyncStorage
- Navigation to Download Screen with params: `{ grade: "10", board: "cbse" }`

---

### 2️⃣ Download Screen

**Automatic download begins immediately**

```
┌─────────────────────────────────┐
│   📥 Downloading Resources      │
│                                 │
│   Preparing offline content for │
│   Grade 10 - CBSE              │
│                                 │
│   AI Model                      │
│   45%                          │
│   ████████░░░░░░░░░░░░          │
│                                 │
│   Search Index                  │
│   78%                          │
│   ██████████████░░░░░░          │
│                                 │
│   Content Data                  │
│   Complete ✓                   │
│   ████████████████████          │
└─────────────────────────────────┘
```

**What Happens Behind the Scenes:**

1. **Fetch Resource URLs from Supabase:**
```javascript
// Query: curriculum_resources table
// WHERE grade = "10" AND board = "cbse"
// Returns:
{
  model_url: "https://.../cbse_grade10_model.onnx",
  index_url: "https://.../cbse_grade10_index.bin",
  data_url: "https://.../cbse_grade10_data.json"
}
```

2. **Download Files Sequentially:**
   - `model_cbse_10.onnx` (50MB) → Saved to device
   - `index_cbse_10.bin` (10MB) → Saved to device
   - `data_cbse_10.json` (5MB) → Saved to device

3. **Save File Paths:**
```javascript
AsyncStorage.setItem('@model_path', 'file:///data/.../model_cbse_10.onnx')
AsyncStorage.setItem('@index_path', 'file:///data/.../index_cbse_10.bin')
AsyncStorage.setItem('@data_path', 'file:///data/.../data_cbse_10.json')
AsyncStorage.setItem('@download_complete', 'true')
```

4. **Auto-navigate to Search Screen** after completion

---

### 3️⃣ Search Screen - First View

**User sees the welcome screen**

```
┌─────────────────────────────────┐
│   🔍 Curriculum Search          │
│   Grade 10 - CBSE      [Change] │
├─────────────────────────────────┤
│   [What causes eclipses?    🔍] │
├─────────────────────────────────┤
│   🟢 Offline Mode               │
├─────────────────────────────────┤
│                                 │
│   Welcome! 👋                   │
│                                 │
│   Your curriculum content is    │
│   ready for offline search.     │
│                                 │
│   Try asking questions like:    │
│   • "What is photosynthesis?"   │
│   • "Explain Pythagoras theorem"│
│   • "What are the causes of     │
│      World War 2?"              │
│                                 │
└─────────────────────────────────┘
```

**What Happens on Load:**
1. Loads grade/board from AsyncStorage
2. Loads file paths from AsyncStorage
3. Initializes SearchService:
   - Loads ONNX model into memory
   - Loads FAISS index
   - Loads JSON data with embeddings

---

### 4️⃣ User Performs a Search

**User types: "What causes photosynthesis?"**

```
┌─────────────────────────────────┐
│   🔍 Curriculum Search          │
│   Grade 10 - CBSE      [Change] │
├─────────────────────────────────┤
│   [What causes photosynthesis?🔍]│
├─────────────────────────────────┤
│   🟢 Offline Mode               │
├─────────────────────────────────┤
│   ┌───────────────────────────┐ │
│   │ 94% match        Page 42  │ │
│   │                           │ │
│   │ Photosynthesis is the     │ │
│   │ process by which green    │ │
│   │ plants use sunlight to    │ │
│   │ synthesize nutrients from │ │
│   │ carbon dioxide and water. │ │
│   │ It involves the green     │ │
│   │ pigment chlorophyll and   │ │
│   │ generates oxygen as a     │ │
│   │ byproduct.                │ │
│   │                           │ │
│   │ Source: Biology Ch 6      │ │
│   └───────────────────────────┘ │
│                                 │
│   ┌───────────────────────────┐ │
│   │ 87% match        Page 43  │ │
│   │                           │ │
│   │ The process requires      │ │
│   │ light energy, which is    │ │
│   │ absorbed by chlorophyll...│ │
│   └───────────────────────────┘ │
└─────────────────────────────────┘
```

**What Happens Behind the Scenes:**

1. **Tokenization:**
```javascript
query = "What causes photosynthesis?"
tokens = ["what", "causes", "photosynthesis"]
```

2. **Generate Query Embedding:**
```javascript
// Convert tokens to input tensor
inputIds = [2054, 5320, 6302, ...] // Token IDs
inputTensor = new Tensor('float32', inputIds, [1, 512])

// Run ONNX model inference
embedding = await session.run({ input_ids: inputTensor })
// Returns: [0.234, -0.567, 0.891, ...] (768-dim vector)
```

3. **Search in Local Data:**
```javascript
// Load pre-computed embeddings from data.json
data = {
  paragraphs: [
    {
      text: "Photosynthesis is the process...",
      embedding: [0.245, -0.543, 0.876, ...],
      page: 42,
      source: "Biology Ch 6"
    },
    // ... 1000s more paragraphs
  ]
}

// Calculate cosine similarity for each paragraph
results = data.paragraphs.map(para => ({
  ...para,
  score: cosineSimilarity(queryEmbedding, para.embedding)
}))

// Sort by score and return top 5
topResults = results.sort((a,b) => b.score - a.score).slice(0, 5)
```

4. **Display Results** with match percentage and metadata

---

### 5️⃣ User Changes Selection

**User taps "Change" button**

```
┌─────────────────────────────────┐
│   Change Selection              │
│                                 │
│   This will clear downloaded    │
│   data. Continue?               │
│                                 │
│   [Cancel]      [Continue]      │
└─────────────────────────────────┘
```

**If user confirms:**
1. Clear all AsyncStorage keys
2. Delete downloaded files from device
3. Navigate back to Selection Screen
4. User can select different grade/board

---

## Technical Data Flow

### Data Structure Example

**data_cbse_10.json:**
```json
{
  "version": "1.0",
  "grade": "10",
  "board": "cbse",
  "paragraphs": [
    {
      "id": "bio_ch6_p1",
      "text": "Photosynthesis is the process by which green plants...",
      "embedding": [0.234, -0.567, 0.891, ...], // 768 dimensions
      "page": 42,
      "chapter": "Life Processes",
      "subject": "Biology",
      "source": "NCERT Biology Class 10"
    },
    {
      "id": "bio_ch6_p2",
      "text": "The process requires light energy...",
      "embedding": [0.123, -0.456, 0.789, ...],
      "page": 43,
      "chapter": "Life Processes",
      "subject": "Biology",
      "source": "NCERT Biology Class 10"
    }
    // ... thousands more
  ]
}
```

### Storage Structure

**Device Storage:**
```
/data/user/0/com.yourapp/files/
└── rag_data/
    ├── model_cbse_10.onnx      (50 MB)
    ├── index_cbse_10.bin       (10 MB)
    └── data_cbse_10.json       (5 MB)
```

**AsyncStorage:**
```
@grade: "10"
@board: "cbse"
@model_path: "file:///data/.../model_cbse_10.onnx"
@index_path: "file:///data/.../index_cbse_10.bin"
@data_path: "file:///data/.../data_cbse_10.json"
@download_complete: "true"
```

---

## Example Search Queries & Results

### Query 1: "What is Newton's first law?"
**Top Result (Physics):**
- Match: 96%
- Text: "Newton's first law states that an object at rest stays at rest..."
- Source: Physics Chapter 5, Page 78

### Query 2: "Explain the French Revolution"
**Top Result (History):**
- Match: 91%
- Text: "The French Revolution was a period of radical social and political upheaval..."
- Source: History Chapter 1, Page 12

### Query 3: "How do you solve quadratic equations?"
**Top Result (Mathematics):**
- Match: 89%
- Text: "A quadratic equation can be solved using the quadratic formula..."
- Source: Mathematics Chapter 4, Page 56

---

## Offline Capabilities

✅ **Works Without Internet:**
- All searches run locally
- No API calls after initial download
- Instant results (< 1 second)

✅ **Privacy:**
- No data sent to servers
- All processing on-device
- Search history stays local

✅ **Performance:**
- Fast semantic search
- Low battery consumption
- Works on older devices

---

## Future Enhancements

1. **Multi-subject filtering** - Filter by Physics, Chemistry, etc.
2. **Bookmarks** - Save favorite results
3. **Search history** - Recent searches
4. **Updates** - Download new content when available
5. **Multiple languages** - Support regional languages
