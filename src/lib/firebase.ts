"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import type { Analytics } from "firebase/analytics";

/**
 * Firebase setup (project: ortho-landing-page). Config comes from NEXT_PUBLIC_FIREBASE_* env vars
 * (see .env.example). Browser-only: import this from client components.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.appId);

/** Analytics runs in production builds, or in development when NEXT_PUBLIC_ANALYTICS_DEBUG=1. */
export const analyticsEnabled =
  isFirebaseConfigured &&
  Boolean(firebaseConfig.measurementId) &&
  (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "1");

/** Shared Firebase app (safe to call repeatedly, e.g. during hot reload). */
export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

let analyticsPromise: Promise<Analytics | null> | null = null;

/**
 * Lazily loads Firebase Analytics (keeps it out of the initial bundle) and returns null when it is
 * disabled, not configured, or unsupported (e.g. blocked by the browser or an extension).
 */
export function getAnalyticsSafe(): Promise<Analytics | null> {
  if (typeof window === "undefined" || !analyticsEnabled) return Promise.resolve(null);
  analyticsPromise ??= (async () => {
    try {
      const { initializeAnalytics, isSupported } = await import("firebase/analytics");
      if (!(await isSupported())) return null;
      const app = getFirebaseApp();
      if (!app) return null;
      // Page views are sent by <FirebaseAnalytics> on every route change (App Router navigation
      // doesn't reload the page), so the automatic first page_view is turned off.
      return initializeAnalytics(app, {
        config: {
          send_page_view: false,
          ...(process.env.NODE_ENV !== "production" ? { debug_mode: true } : {}),
        },
      });
    } catch (err) {
      console.warn("[analytics] disabled:", err);
      return null;
    }
  })();
  return analyticsPromise;
}

/** Analytics event names used across the site (PRD FR-9). */
export type AnalyticsEvent =
  | "page_view"
  | "call_click"
  | "whatsapp_click"
  | "form_submit"
  | "newsletter_subscribe"
  | "share_click"
  | "language_switch"
  | "social_click";

/** Logs an event; a no-op when Analytics is off. Never throws. */
export async function trackEvent(name: AnalyticsEvent, params: Record<string, string | number | undefined> = {}) {
  const analytics = await getAnalyticsSafe();
  if (!analytics) return;
  const { logEvent } = await import("firebase/analytics");
  const locale = document.documentElement.lang || undefined; // PRD FR-14: every event carries the language
  logEvent(analytics, name as string, { locale, ...params });
}
