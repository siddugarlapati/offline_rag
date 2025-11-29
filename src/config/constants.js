// Application constants

export const APP_CONFIG = {
  MAX_RETRIES: 3,
  RETRY_DELAY: 2000,
  SEARCH_TIMEOUT: 30000,
  MAX_SEARCH_RESULTS: 10,
  MIN_QUERY_LENGTH: 2,
  MAX_QUERY_LENGTH: 500,
};

export const STORAGE_KEYS = {
  GRADE: '@grade',
  BOARD: '@board',
  MODEL_PATH: '@model_path',
  INDEX_PATH: '@index_path',
  DATA_PATH: '@data_path',
  DOWNLOAD_COMPLETE: '@download_complete',
  LAST_SEARCH: '@last_search',
  SEARCH_HISTORY: '@search_history',
};

export const GRADES = [
  { label: 'Grade 6', value: '6' },
  { label: 'Grade 7', value: '7' },
  { label: 'Grade 8', value: '8' },
  { label: 'Grade 9', value: '9' },
  { label: 'Grade 10', value: '10' },
  { label: 'Grade 11', value: '11' },
  { label: 'Grade 12', value: '12' },
];

export const BOARDS = [
  { label: 'CBSE', value: 'cbse' },
  { label: 'ICSE', value: 'icse' },
  { label: 'State Board', value: 'state' },
  { label: 'IGCSE', value: 'igcse' },
];

export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your internet connection.',
  STORAGE: 'Storage error. Please ensure you have enough space.',
  DOWNLOAD: 'Download failed. Please try again.',
  SEARCH: 'Search failed. Please try again.',
  INITIALIZATION: 'Failed to initialize. Please restart the app.',
};

export const FILE_SIZE_ESTIMATES = {
  MODEL: 50, // MB
  INDEX: 10, // MB
  DATA: 5, // MB
  TOTAL: 65, // MB
};
