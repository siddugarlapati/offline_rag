import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

const STORAGE_KEYS = {
  GRADE: '@grade',
  BOARD: '@board',
  MODEL_PATH: '@model_path',
  INDEX_PATH: '@index_path',
  DATA_PATH: '@data_path',
  DOWNLOAD_COMPLETE: '@download_complete',
};

class StorageService {
  // Save user selection
  async saveSelection(grade, board) {
    try {
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.DOWNLOAD_COMPLETE, 'false'],
        [STORAGE_KEYS.GRADE, grade],
        [STORAGE_KEYS.BOARD, board],
      ]);
    } catch (error) {
      console.error('Error saving selection:', error);
      throw error;
    }
  }

  // Get user selection
  async getSelection() {
    try {
      const values = await AsyncStorage.multiGet([
        STORAGE_KEYS.GRADE,
        STORAGE_KEYS.BOARD,
      ]);
      return {
        grade: values[0][1],
        board: values[1][1],
      };
    } catch (error) {
      console.error('Error getting selection:', error);
      return { grade: null, board: null };
    }
  }

  // Check if resources are downloaded
  async isDownloaded() {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.DOWNLOAD_COMPLETE);
      return value === 'true';
    } catch (error) {
      return false;
    }
  }

  async invalidateDownload() {
    await AsyncStorage.setItem(STORAGE_KEYS.DOWNLOAD_COMPLETE, 'false');
  }

  // Mark download as complete
  async markDownloadComplete() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DOWNLOAD_COMPLETE, 'true');
    } catch (error) {
      console.error('Error marking download complete:', error);
    }
  }

  // Save file paths
  async saveFilePaths(modelPath, indexPath, dataPath) {
    try {
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.MODEL_PATH, modelPath ?? ''],
        [STORAGE_KEYS.INDEX_PATH, indexPath ?? ''],
        [STORAGE_KEYS.DATA_PATH, dataPath],
      ]);
    } catch (error) {
      console.error('Error saving file paths:', error);
    }
  }

  // Get file paths
  async getFilePaths() {
    try {
      const values = await AsyncStorage.multiGet([
        STORAGE_KEYS.MODEL_PATH,
        STORAGE_KEYS.INDEX_PATH,
        STORAGE_KEYS.DATA_PATH,
      ]);
      return {
        modelPath: values[0][1],
        indexPath: values[1][1],
        dataPath: values[2][1],
      };
    } catch (error) {
      console.error('Error getting file paths:', error);
      return { modelPath: null, indexPath: null, dataPath: null };
    }
  }

  // Clear all data
  async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
      // Also delete downloaded files
      const dir = FileSystem.documentDirectory + 'rag_data/';
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(dir, { idempotent: true });
      }
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}

export default new StorageService();
