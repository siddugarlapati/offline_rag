import NetInfo from '@react-native-community/netinfo';

class NetworkCheck {
  static async isConnected() {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected && state.isInternetReachable;
    } catch (error) {
      console.error('Error checking network:', error);
      return false;
    }
  }

  static subscribe(callback) {
    return NetInfo.addEventListener(state => {
      callback(state.isConnected && state.isInternetReachable);
    });
  }
}

export default NetworkCheck;
