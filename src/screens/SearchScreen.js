import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StorageService from '../services/StorageService';
import SimpleSearchService from '../services/SimpleSearchService';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [grade, setGrade] = useState('');
  const [board, setBoard] = useState('');

  useEffect(() => {
    initializeSearch();
  }, []);

  const initializeSearch = async () => {
    try {
      const selection = await StorageService.getSelection();
      if (!selection.grade || !selection.board) throw new Error('Missing selection');
      setGrade(selection.grade);
      setBoard(selection.board);

      const paths = await StorageService.getFilePaths();
      await SimpleSearchService.initialize(paths.dataPath);
      
      setInitializing(false);
    } catch (error) {
      console.error('Initialization error:', error);
      Alert.alert('Unable to load sample', 'Select a curriculum again to reload the demo.');
      try { await StorageService.invalidateDownload(); } catch (storageError) {
        console.error('Could not reset saved selection', storageError);
      }
      navigation.replace('Selection');
    }
  };

  const handleSearch = async () => {
    if (!query.trim() || loading) return;
    setResults([]);
    setSearched(true);

    setLoading(true);
    try {
      const searchResults = await SimpleSearchService.search(query, 5);
      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeSelection = () => {
    Alert.alert(
      'Change Selection',
      'This will clear downloaded data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            SimpleSearchService.reset();
            await StorageService.clearAll();
            navigation.replace('Selection');
          },
        },
      ]
    );
  };

  if (initializing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Initializing search...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <View style={styles.header}>
        <Text style={styles.title}>🔍 Curriculum Search</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userInfoText}>
            Grade {grade} - {board.toUpperCase()}
          </Text>
          <TouchableOpacity onPress={handleChangeSelection}>
            <Text style={styles.changeButton}>Change</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          maxLength={500}
          placeholder="Search sample content (e.g., photosynthesis)"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.searchButtonText}>Search</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.offlineBadge}>
        <View style={styles.statusDot} />
        <Text style={styles.offlineText}>Offline sample · keyword search</Text>
      </View>

      <ScrollView style={styles.resultsContainer}>
        {results.length === 0 && !loading ? (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>Welcome! 👋</Text>
            <Text style={styles.welcomeText}>
              {searched ? 'No matching sample paragraphs. Try a different keyword.' : 'Explore sample educational paragraphs. Content is not verified for the selected board or grade.'}
            </Text>
            <Text style={styles.welcomeText}>Try asking questions like:</Text>
            <View style={styles.exampleList}>
              <Text style={styles.exampleItem}>• "What is photosynthesis?"</Text>
              <Text style={styles.exampleItem}>• "Explain Pythagoras theorem"</Text>
              <Text style={styles.exampleItem}>• "What is gravity?"</Text>
            </View>
          </View>
        ) : (
          results.map((result, index) => (
            <ResultCard key={index} result={result} />
          ))
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ResultCard({ result }) {
  return (
    <View style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <Text style={styles.resultScore}>
          {Math.round(result.score * 100)}% query-term coverage
        </Text>
        {result.page && (
          <Text style={styles.resultPage}>Page {result.page}</Text>
        )}
      </View>
      <Text style={styles.resultText}>{result.text}</Text>
      {result.source && (
        <Text style={styles.resultSource}>Source: {result.source}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfoText: {
    fontSize: 14,
    color: '#666',
  },
  changeButton: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#e8f5e9',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4caf50',
    marginRight: 8,
  },
  offlineText: {
    color: '#2e7d32',
    fontSize: 14,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    padding: 16,
  },
  welcomeContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    lineHeight: 24,
  },
  exampleList: {
    marginTop: 12,
  },
  exampleItem: {
    fontSize: 15,
    color: '#007AFF',
    marginBottom: 8,
    lineHeight: 22,
  },
  resultCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  resultScore: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4caf50',
  },
  resultPage: {
    fontSize: 12,
    color: '#666',
  },
  resultText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginBottom: 8,
  },
  resultSource: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});
