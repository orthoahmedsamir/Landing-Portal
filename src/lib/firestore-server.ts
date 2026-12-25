import "server-only";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore/lite";

/**
 * Firestore access for server actions (contact + newsletter forms).
 *
 * Uses the lightweight Firestore web SDK ("lite": REST, no realtime listeners), so no service-account
 * secret is needed. Writes are only allowed by firestore.rules: create-only, schema-validated, and
 * nothing can be read back from the browser. Submissions are viewed in the Firebase console.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirestoreConfigured = Boolean(config.apiKey && config.projectId && config.appId);

const APP_NAME = "server";

export function getServerFirestore(): Firestore | null {
  if (!isFirestoreConfigured) return null;
  const app = getApps().some((a) => a.name === APP_NAME) ? getApp(APP_NAME) : initializeApp(config, APP_NAME);
  return getFirestore(app);
}

/** Collection names (keep in sync with firestore.rules). */
export const COLLECTIONS = {
  contact: "contactRequests",
  newsletter: "newsletterSubscribers",
} as const;

/**
 * Field names typed in the Firebase console can pick up stray spaces or capitals ("appointments ").
 * Returns a copy keyed by trimmed, lower-cased names (one level deep).
 */
export function normalizeKeys(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k.trim().toLowerCase(), v]));
}

/** Firestore error code, if the error came from Firestore. */
export function firestoreCode(err: unknown): string | undefined {
  return typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : undefined;
}
