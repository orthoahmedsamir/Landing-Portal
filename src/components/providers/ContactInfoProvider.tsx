"use client";

import { createContext, useContext } from "react";
import type { ContactInfo } from "@/content/contact-info";

const ContactInfoContext = createContext<ContactInfo | null>(null);

/** Makes the Firestore-backed contact info (phone, WhatsApp, socials) available to client components. */
export function ContactInfoProvider({ value, children }: { value: ContactInfo; children: React.ReactNode }) {
  return <ContactInfoContext.Provider value={value}>{children}</ContactInfoContext.Provider>;
}

export function useContactInfo(): ContactInfo {
  const value = useContext(ContactInfoContext);
  if (!value) throw new Error("useContactInfo must be used inside <ContactInfoProvider>");
  return value;
}
