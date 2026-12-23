// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD43HMmPYPPC7RluSHGwWp6lWsofq96bqI",
    authDomain: "blood-link-ai-54ab7.firebaseapp.com",
    projectId: "blood-link-ai-54ab7",
    storageBucket: "blood-link-ai-54ab7.firebasestorage.app",
    messagingSenderId: "697691086110",
    appId: "1:697691086110:web:a1dd1a7148ec7f4ae7fd0f",
    measurementId: "G-K52F6QQ7ZM"
};

// Initialize Firebase using compat libraries
firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();
const db = firebase.firestore();

// Expose simple functions to window to be used in app.js
window.firebaseDB = {
    db: db,
    addDocument: async (collectionName, data) => {
        return await db.collection(collectionName).add(data);
    },
    listenToCollection: (collectionName, callback) => {
        return db.collection(collectionName).onSnapshot(snapshot => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(data);
        });
    }
};

console.log("Firebase & Firestore initialized successfully (Compat Mode)");
