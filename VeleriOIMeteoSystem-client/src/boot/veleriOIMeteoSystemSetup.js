import { createApp } from 'vue'
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
const app = createApp({})


const firebaseConfig = {

  apiKey: "AIzaSyBl5vXNP3xSN5nUQmG1yK4sV13mQy-wtOs",

  authDomain: "velerioimeteosystem-e0ab5.firebaseapp.com",

  projectId: "velerioimeteosystem-e0ab5",

  storageBucket: "velerioimeteosystem-e0ab5.firebasestorage.app",

  messagingSenderId: "100975868239",

  appId: "1:100975868239:web:ec322b6f7f3ef1aeb1ad3a",

  measurementId: "G-SC6PH2HQ4W"

};

const firebaseApp = initializeApp(firebaseConfig)

export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)
export const storage = getStorage(firebaseApp)

app.config.globalProperties.$auth = auth
app.config.globalProperties.$db = db
app.config.globalProperties.$storage = storage

export default {app, auth }