import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCs6XhXPJLGDBi2UdWmJ6kbEujsovUfFJU",
  authDomain: "chat-64a43.firebaseapp.com",
  projectId: "chat-64a43",
  storageBucket: "chat-64a43.firebasestorage.app",
  messagingSenderId: "928121042127",
  appId: "1:928121042127:web:bc65e7232215638840f3ba",
  measurementId: "G-VTJ1G08WCX"
};
// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth();
export const storage = getStorage();
export const db = getFirestore()
