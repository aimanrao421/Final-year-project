import { initializeApp } from "firebase/app";
// 🔥 Updated: Auth imports mein setPersistence aur browserSessionPersistence add kiya hai
import { getAuth, setPersistence, browserSessionPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions"; 

const firebaseConfig = {
  apiKey: "AIzaSyAjdLntxeWbnvohtvwL-ZIisQIFfZSlTxc",
  authDomain: "service-web-project-ab098.firebaseapp.com",
  projectId: "service-web-project-ab098",
  storageBucket: "service-web-project-ab098.firebasestorage.app",
  messagingSenderId: "335818056140",
  appId: "1:335818056140:web:12c59690533c6e10c73d69"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// 🔥 Added: Yeh line tab/browser band hone par logout karegi, refresh par nahi!
setPersistence(auth, browserSessionPersistence)
  .then(() => {
    console.log("Auth persistence set to browser session successfully!");
  })
  .catch((error) => {
    console.error("Persistence error:", error);
  });

export default app;