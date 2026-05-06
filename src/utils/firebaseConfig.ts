import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; // :white_check_mark: ADD THIS

const firebaseConfig = {
  apiKey: 'AIzaSyAcdzCNkSmkJ-attqcnyyhVzP6O2C-sXf0',
  authDomain: 'fir-notes-e8c13.firebaseapp.com',
  projectId: 'fir-notes-e8c13',
  storageBucket: 'fir-notes-e8c13.firebasestorage.app',
  messagingSenderId: '338429143638',
  appId: '1:338429143638:web:9a7007494050bb098829f7',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
