import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import OfflineDataService from '../services/OfflineDataService';

export default function DownloadScreen({ route, navigation }) {
  const { grade, board } = route.params;
  const [modelProgress, setModelProgress] = useState(0);
  const [indexProgress, setIndexProgress] = useState(0);
  const [dataProgress, setDataProgress] = useState(0);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    startDownload();
  }, []);

  const startDownload = async () => {
    try {
      setError(null);
      setRetrying(false);
      
      // Simulate loading progress for better UX
      setModelProgress(30);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setIndexProgress(50);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setDataProgress(70);
      
      // Load offline data (no actual download)
      await OfflineDataService.loadOfflineData(grade, board);
      
      // Complete all progress bars
      setModelProgress(100);
      setIndexProgress(100);
      setDataProgress(100);

      // Navigate to search screen after successful load
      setTimeout(() => {
        navigation.replace('Search');
      }, 500);
    } catch (err) {
      console.error('Load error:', err);
      setError(err.message || 'Failed to load data. Please try again.');
    }
  };

  const handleRetry = () => {
    setRetrying(true);
    setModelProgress(0);
    setIndexProgress(0);
    setDataProgress(0);
    startDownload();
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Download',
      'Are you sure you want to cancel?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const getStatus = (progress) => {
    if (progress === 0) return 'Waiting...';
    if (progress < 100) return `${Math.round(progress)}%`;
    return 'Complete ✓';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>📚 Loading Resources</Text>
        <Text style={styles.subtitle}>
          Preparing offline content for Grade {grade} - {board.toUpperCase()}
        </Text>

        <View style={styles.progressContainer}>
          <ProgressItem
            label="Search Engine"
            progress={modelProgress}
            status={getStatus(modelProgress)}
          />
          <ProgressItem
            label="Content Index"
            progress={indexProgress}
            status={getStatus(indexProgress)}
          />
          <ProgressItem
            label="Curriculum Data"
            progress={dataProgress}
            status={getStatus(dataProgress)}
          />
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <View style={styles.errorButtons}>
              <TouchableOpacity
                style={[styles.errorButton, styles.retryButton]}
                onPress={handleRetry}
                disabled={retrying}
              >
                <Text style={styles.retryButtonText}>
                  {retrying ? 'Retrying...' : 'Retry'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.errorButton, styles.cancelButton]}
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function ProgressItem({ label, progress, status }) {
  return (
    <View style={styles.progressItem}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressStatus}>{status}</Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  progressContainer: {
    marginTop: 20,
  },
  progressItem: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  progressStatus: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  errorContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#ffebee',
    borderRadius: 8,
  },
  errorText: {
    color: '#c62828',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  errorButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    minWidth: 100,
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c62828',
  },
  cancelButtonText: {
    color: '#c62828',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
