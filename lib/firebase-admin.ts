import * as admin from "firebase-admin";

// Ensure we can use firebase-admin across Hot Reload / serverless invocations
const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
const firebaseClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!firebaseProjectId || !firebaseClientEmail || !firebasePrivateKey) {
  throw new Error(
    "Missing Firebase Admin env vars. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY."
  );
}

// Use global variable in dev mode to avoid duplicate initialization across module reloads.
declare global {
  // eslint-disable-next-line no-var
  var _firebaseAdminApp: admin.app.App | undefined;
}

const app = global._firebaseAdminApp ||
  (admin.apps.length ? admin.app() : admin.initializeApp({
    credential: admin.credential.cert({
      projectId: firebaseProjectId,
      clientEmail: firebaseClientEmail,
      privateKey: firebasePrivateKey,
    }),
    databaseURL: `https://${firebaseProjectId}.firebaseio.com`,
  }));

if (!global._firebaseAdminApp) {
  global._firebaseAdminApp = app;
}

export const adminAuth = app.auth();
export const adminDb = app.firestore();
