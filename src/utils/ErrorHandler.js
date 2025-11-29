// Centralized error handling utility

class ErrorHandler {
  static handle(error, context = '') {
    const errorMessage = this.getErrorMessage(error);
    const errorType = this.getErrorType(error);
    
    console.error(`[${context}] ${errorType}:`, errorMessage);
    
    return {
      type: errorType,
      message: errorMessage,
      userMessage: this.getUserFriendlyMessage(errorType, errorMessage),
    };
  }

  static getErrorMessage(error) {
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    return 'An unknown error occurred';
  }

  static getErrorType(error) {
    const message = this.getErrorMessage(error).toLowerCase();
    
    if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
      return 'NETWORK_ERROR';
    }
    if (message.includes('not found') || message.includes('404')) {
      return 'NOT_FOUND';
    }
    if (message.includes('permission') || message.includes('unauthorized')) {
      return 'PERMISSION_ERROR';
    }
    if (message.includes('storage') || message.includes('disk')) {
      return 'STORAGE_ERROR';
    }
    if (message.includes('model') || message.includes('onnx')) {
      return 'MODEL_ERROR';
    }
    if (message.includes('download')) {
      return 'DOWNLOAD_ERROR';
    }
    
    return 'UNKNOWN_ERROR';
  }

  static getUserFriendlyMessage(errorType, originalMessage) {
    const messages = {
      NETWORK_ERROR: 'Unable to connect. Please check your internet connection and try again.',
      NOT_FOUND: 'The requested resource was not found. Please contact support.',
      PERMISSION_ERROR: 'Permission denied. Please check app permissions in settings.',
      STORAGE_ERROR: 'Not enough storage space. Please free up some space and try again.',
      MODEL_ERROR: 'Failed to load AI model. Please try redownloading the content.',
      DOWNLOAD_ERROR: 'Download failed. Please check your connection and try again.',
      UNKNOWN_ERROR: 'Something went wrong. Please try again later.',
    };

    return messages[errorType] || originalMessage;
  }

  static isRetryable(errorType) {
    return ['NETWORK_ERROR', 'DOWNLOAD_ERROR', 'UNKNOWN_ERROR'].includes(errorType);
  }
}

export default ErrorHandler;
