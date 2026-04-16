import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Toast from 'react-native-toast-message';

// For local testing on simulators:
// iOS simulator uses localhost, Android emulator uses 10.0.2.2
export const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
export const WS_URL = Platform.OS === 'android' ? 'ws://10.0.2.2:3000' : 'ws://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    // Error retrieving token
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log('API Success Response Intercepted. Data:', response.data);
    if (response.data && response.data.message) {
      console.log('Triggering Toast success for:', response.data.message);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: response.data.message,
        position: 'top',
        visibilityTime: 4000,
        autoHide: true,
      });
    }
    return response;
  },
  (error) => {
    console.log('API Error Response Intercepted:', error.response?.data);
    let errorMsg = 'An unexpected error occurred';
    
    if (error.response?.data) {
      if (typeof error.response.data.error === 'string') {
        errorMsg = error.response.data.error;
      } else if (Array.isArray(error.response.data.errors) && error.response.data.errors.length > 0) {
        errorMsg = error.response.data.errors[0].msg || errorMsg;
      }
    } else if (error.message) {
      errorMsg = error.message;
    }
    
    // Auto logout on token expiration / unauthorized
    if (error.response?.status === 401) {
      const { useAuthStore } = require('../store/useAuthStore');
      useAuthStore.getState().logoutState();
      errorMsg = 'Session expired. Please log in again.';
    }

    console.log('Triggering Toast error for:', errorMsg);
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: errorMsg,
      position: 'top',
      visibilityTime: 4000,
      autoHide: true,
    });
    
    return Promise.reject(error);
  }
);

export default api;
