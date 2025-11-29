# Offline RAG Curriculum Search

An offline-first mobile application that provides semantic search for curriculum content using Retrieval-Augmented Generation (RAG) with local AI models.

## Features

- 🔍 **Semantic Search** - Natural language queries for curriculum content
- 📱 **Offline-First** - Works completely offline after initial download
- 🤖 **Local AI** - ONNX models run on-device for privacy
- 📚 **Multi-Board Support** - CBSE, ICSE, State Board, IGCSE
- 🎓 **Grade-Specific** - Content for grades 6-12
- ⚡ **Fast** - Sub-second search results
- 🔒 **Private** - No data sent to servers after download

## Tech Stack

- **Frontend**: React Native + Expo
- **AI/ML**: ONNX Runtime, Sentence Transformers
- **Backend**: Supabase (for resource distribution)
- **Storage**: AsyncStorage + FileSystem
- **Navigation**: React Navigation

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd offline-rag-curriculum

# Install dependencies
npm install

# Start the development server
npm start
```

### Running the App

```bash
# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web (limited functionality)
npm run web
```

## Project Structure

```
offline-rag-curriculum/
├── src/
│   ├── config/
│   │   ├── supabase.js          # Supabase client configuration
│   │   └── constants.js         # App constants
│   ├── screens/
│   │   ├── SelectionScreen.js   # Grade/board selection
│   │   ├── DownloadScreen.js    # Resource download
│   │   └── SearchScreen.js      # Search interface
│   ├── services/
│   │   ├── DownloadService.js   # Download management
│   │   ├── SearchService.js     # AI search logic
│   │   └── StorageService.js    # Local storage
│   └── utils/
│       ├── ErrorHandler.js      # Error handling
│       ├── Logger.js            # Logging utility
│       └── NetworkCheck.js      # Network status
├── App.js                       # Main app component
├── package.json
└── README.md
```

## How It Works

1. **Selection**: User selects their grade and board
2. **Download**: App downloads:
   - ONNX embedding model (~50MB)
   - Pre-computed embeddings index (~10MB)
   - Curriculum content with embeddings (~5MB)
3. **Search**: User queries are:
   - Tokenized and converted to embeddings using local ONNX model
   - Compared with pre-computed embeddings using cosine similarity
   - Top results returned with relevance scores

## Configuration

### Environment Variables

Create a `.env` file:

```env
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Setup

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed backend setup instructions.

## Development

### Adding New Content

1. Prepare curriculum content in JSON format
2. Generate embeddings using sentence transformers
3. Upload to Supabase storage
4. Update database with resource URLs

### Testing

```bash
# Run tests (when implemented)
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete deployment instructions.

## Performance

- **Search Speed**: < 1 second for typical queries
- **Model Size**: ~50MB (one-time download)
- **Memory Usage**: ~200MB during search
- **Battery Impact**: Minimal (no network calls)

## Limitations

- Requires initial download (65MB per grade/board)
- Search quality depends on pre-computed embeddings
- Limited to content available in downloaded data
- Model accuracy varies by query complexity

## Future Enhancements

- [ ] Multi-subject filtering
- [ ] Search history and bookmarks
- [ ] Content updates without full redownload
- [ ] Multi-language support
- [ ] Voice search
- [ ] Offline text-to-speech for results
- [ ] Study notes and annotations

## Contributing

Contributions are welcome! Please read our contributing guidelines first.

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Open an issue on GitHub
- Email: support@example.com

## Acknowledgments

- Sentence Transformers for embedding models
- ONNX Runtime for on-device inference
- Supabase for backend infrastructure
- React Native community

---

Built with ❤️ for offline learning
