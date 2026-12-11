// Firebase Web App configuration. Values are public client identifiers, not server secrets.
// Create a Firebase project, register a Web app, then replace the placeholders below.
export const firebaseConfig = {
  apiKey: "AIzaSyBEWAjGRsGAC1cHR2k3r8hWonwyy0pmFoU",
  authDomain: "project-7518637886521061010.firebaseapp.com",
  projectId: "project-7518637886521061010",
  storageBucket: "project-7518637886521061010.firebasestorage.app",
  messagingSenderId: "431365303686",
  appId: "1:431365303686:web:bf8b23dce7f4f62a29007",
  measurementId: "G-6Q0CBNMY9YF"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0 && !value.startsWith("YOUR_")
);
