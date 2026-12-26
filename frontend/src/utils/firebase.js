
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "fresherai-1369b.firebaseapp.com",
  projectId: "fresherai-1369b",
  storageBucket: "fresherai-1369b.firebasestorage.app",
  messagingSenderId: "169492455750",
  appId: "1:169492455750:web:445d87160ce7e24b040547"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider =new GoogleAuthProvider()

export{auth,provider}