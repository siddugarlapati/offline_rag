import * as FileSystem from 'expo-file-system';
import { supabase } from '../config/supabase';
import StorageService from './StorageService';

class DownloadService {
  constructor() {
    this.baseDir = FileSystem.documentDirectory + 'rag_data/';
    this.maxRetries = 3;
    this.retryDelay = 2000;
  }

  // Ensure directory exists
  async ensureDirectory() {
    const dirInfo = await FileSystem.getInfoAsync(this.baseDir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(this.baseDir, { intermediates: true });
    }
  }

  // Sleep utility for retry delays
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Download file with progress tracking and retry logic
  async downloadFile(url, filename, onProgress, retryCount = 0) {
    try {
      await this.ensureDirectory();
      const fileUri = this.baseDir + filename;

      // Check if file already exists and is valid
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (fileInfo.exists && fileInfo.size > 0) {
        console.log(`File ${filename} already exists, skipping download`);
        if (onProgress) onProgress(100);
        return fileUri;
      }

      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        fileUri,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          if (onProgress) {
            onProgress(progress * 100);
          }
        }
      );

      const result = await downloadResumable.downloadAsync();
      
      if (!result || !result.uri) {
        throw new Error(`Download failed for ${filename}`);
      }

      // Verify file was downloaded
      const verifyInfo = await FileSystem.getInfoAsync(result.uri);
      if (!verifyInfo.exists || verifyInfo.size === 0) {
        throw new Error(`Downloaded file ${filename} is invalid`);
      }

      return result.uri;
    } catch (error) {
      console.error(`Download error for ${filename} (attempt ${retryCount + 1}):`, error);
      
      if (retryCount < this.maxRetries) {
        console.log(`Retrying download for ${filename} in ${this.retryDelay}ms...`);
        await this.sleep(this.retryDelay);
        return this.downloadFile(url, filename, onProgress, retryCount + 1);
      }
      
      throw new Error(`Failed to download ${filename} after ${this.maxRetries + 1} attempts: ${error.message}`);
    }
  }

  // Get download URLs from Supabase
  async getResourceUrls(grade, board) {
    try {
      // Query Supabase for the resource URLs based on grade and board
      const { data, error } = await supabase
        .from('curriculum_resources')
        .select('model_url, index_url, data_url')
        .eq('grade', grade)
        .eq('board', board)
        .single();

      if (error) {
        console.warn('Supabase query error, using fallback URLs:', error);
        throw error;
      }

      // Validate URLs
      if (!data.model_url || !data.index_url || !data.data_url) {
        throw new Error('Invalid resource URLs from database');
      }

      return data;
    } catch (error) {
      console.log('Using fallback URLs for', board, 'grade', grade);
      // Fallback to default URLs if table doesn't exist yet
      return {
        model_url: `https://vdscvfrutibdddkwyaza.supabase.co/storage/v1/object/public/models/${board}_grade${grade}_model.onnx`,
        index_url: `https://vdscvfrutibdddkwyaza.supabase.co/storage/v1/object/public/indexes/${board}_grade${grade}_index.bin`,
        data_url: `https://vdscvfrutibdddkwyaza.supabase.co/storage/v1/object/public/data/${board}_grade${grade}_data.json`,
      };
    }
  }

  // Download all resources
  async downloadAllResources(grade, board, progressCallbacks) {
    try {
      console.log(`Starting download for grade ${grade}, board ${board}`);
      
      const urls = await this.getResourceUrls(grade, board);
      console.log('Resource URLs:', urls);

      // Download model
      console.log('Downloading model...');
      const modelPath = await this.downloadFile(
        urls.model_url,
        `model_${board}_${grade}.onnx`,
        progressCallbacks.onModelProgress
      );
      console.log('Model downloaded:', modelPath);

      // Download index
      console.log('Downloading index...');
      const indexPath = await this.downloadFile(
        urls.index_url,
        `index_${board}_${grade}.bin`,
        progressCallbacks.onIndexProgress
      );
      console.log('Index downloaded:', indexPath);

      // Download data
      console.log('Downloading data...');
      const dataPath = await this.downloadFile(
        urls.data_url,
        `data_${board}_${grade}.json`,
        progressCallbacks.onDataProgress
      );
      console.log('Data downloaded:', dataPath);

      // Validate downloaded files
      await this.validateDownloadedFiles(modelPath, indexPath, dataPath);

      // Save paths to storage
      await StorageService.saveFilePaths(modelPath, indexPath, dataPath);
      await StorageService.markDownloadComplete();

      console.log('All resources downloaded successfully');
      return { modelPath, indexPath, dataPath };
    } catch (error) {
      console.error('Download all resources error:', error);
      // Clean up partial downloads
      await this.cleanupPartialDownloads(grade, board);
      throw new Error(`Download failed: ${error.message}`);
    }
  }

  // Validate downloaded files
  async validateDownloadedFiles(modelPath, indexPath, dataPath) {
    const files = [
      { path: modelPath, name: 'Model' },
      { path: indexPath, name: 'Index' },
      { path: dataPath, name: 'Data' },
    ];

    for (const file of files) {
      const info = await FileSystem.getInfoAsync(file.path);
      if (!info.exists) {
        throw new Error(`${file.name} file not found after download`);
      }
      if (info.size === 0) {
        throw new Error(`${file.name} file is empty`);
      }
    }
  }

  // Clean up partial downloads
  async cleanupPartialDownloads(grade, board) {
    try {
      const files = [
        `model_${board}_${grade}.onnx`,
        `index_${board}_${grade}.bin`,
        `data_${board}_${grade}.json`,
      ];

      for (const filename of files) {
        const fileUri = this.baseDir + filename;
        const info = await FileSystem.getInfoAsync(fileUri);
        if (info.exists) {
          await FileSystem.deleteAsync(fileUri, { idempotent: true });
        }
      }
    } catch (error) {
      console.error('Error cleaning up partial downloads:', error);
    }
  }

  // Load data from local file
  async loadLocalData(dataPath) {
    try {
      const content = await FileSystem.readAsStringAsync(dataPath);
      return JSON.parse(content);
    } catch (error) {
      console.error('Error loading local data:', error);
      throw error;
    }
  }
}

export default new DownloadService();
