import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import StorageService from '../services/StorageService';

export default function SelectionScreen({ navigation }) {
  const [grade, setGrade] = useState('');
  const [board, setBoard] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkExistingSelection();
  }, []);

  const checkExistingSelection = async () => {
    try {
      const selection = await StorageService.getSelection();
      const isDownloaded = await StorageService.isDownloaded();
      
      if (selection.grade && selection.board && isDownloaded && (await StorageService.getFilePaths()).dataPath) {
        // Already set up, go to search
        navigation.replace('Search');
      }
    } catch (error) {
      console.error('Error checking existing selection:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    if (grade && board) {
      try {
        await StorageService.saveSelection(grade, board);
        navigation.navigate('Download', { grade, board });
      } catch (error) {
        console.error('Error saving selection:', error);
      }
    }
  };

  const isValid = grade && board;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>📚 Curriculum Search</Text>
        <Text style={styles.subtitle}>Select a demo label. All selections use the same unverified sample content.</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Grade</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={grade}
              onValueChange={(value) => setGrade(value)}
              style={styles.picker}
            >
              <Picker.Item label="Select Grade" value="" />
              <Picker.Item label="Grade 6" value="6" />
              <Picker.Item label="Grade 7" value="7" />
              <Picker.Item label="Grade 8" value="8" />
              <Picker.Item label="Grade 9" value="9" />
              <Picker.Item label="Grade 10" value="10" />
              <Picker.Item label="Grade 11" value="11" />
              <Picker.Item label="Grade 12" value="12" />
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Board</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={board}
              onValueChange={(value) => setBoard(value)}
              style={styles.picker}
            >
              <Picker.Item label="Select Board" value="" />
              <Picker.Item label="CBSE" value="cbse" />
              <Picker.Item label="ICSE" value="icse" />
              <Picker.Item label="State Board" value="state" />
              <Picker.Item label="IGCSE" value="igcse" />
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, !isValid && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!isValid}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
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
    fontSize: 32,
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
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
