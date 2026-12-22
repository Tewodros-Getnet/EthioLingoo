import admin from 'firebase-admin';
import { config } from './environment';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  if (config.firebase.privateKey) {
    // Production: Use environment variables
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey
      })
    });
  } else {
    // Development: Use service account key file
    try {
      const serviceAccount = require('../../serviceAccountKey.json');
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    } catch (error) {
      console.error('❌ Firebase initialization failed. Make sure to set up credentials.');
      console.error('   Download serviceAccountKey.json from Firebase Console or set environment variables.');
      process.exit(1);
    }
  }
}

export const auth: ReturnType<typeof admin.auth> = admin.auth();
export const db: ReturnType<typeof admin.firestore> = admin.firestore();

console.log('✅ Firebase Admin SDK initialized');
