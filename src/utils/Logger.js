// Simple logging utility for production

class Logger {
  static isDevelopment = __DEV__;

  static log(message, ...args) {
    if (this.isDevelopment) {
      console.log(`[LOG] ${message}`, ...args);
    }
  }

  static info(message, ...args) {
    console.info(`[INFO] ${message}`, ...args);
  }

  static warn(message, ...args) {
    console.warn(`[WARN] ${message}`, ...args);
  }

  static error(message, error) {
    console.error(`[ERROR] ${message}`, error);
    // In production, you could send this to a logging service
    // e.g., Sentry, Firebase Crashlytics, etc.
  }

  static debug(message, ...args) {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  }
}

export default Logger;
