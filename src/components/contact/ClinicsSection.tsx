import { getLocale, getTranslations } from "next-intl/server";
import { getClinics, type ClinicView } from "@/content/clinics";
import { SectionHeading } from "../ui/SectionHeading";
import { ClinicsMap, type ClinicMapItem, type GoogleMapsConfig } from "./ClinicsMap";

/**
 * Google Maps JavaScript API key (restrict it to this site's domains in Google Cloud) and, optionally, a map ID.
 * The key needs the Maps JavaScript API, plus the Geocoding API for clinics whose position isn't stored.
 * "DEMO_MAP_ID" is Google's shared ID for AdvancedMarker pins; set your own to style the map in Cloud Console.
 */
const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
const MAPS_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID?.trim() || "DEMO_MAP_ID";

/** "We welcome you at our clinics" heading + clinic cards above a map of every clinic (PRD §5.13). Data: Firestore "clinic-info". */
export async function ClinicsSection({ showEyebrow = true }: { showEyebrow?: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("clinics"), getLocale()]);
  const clinics = await getClinics(locale);
  if (clinics.length === 0) return null;
  const google: GoogleMapsConfig | undefined = MAPS_KEY ? { apiKey: MAPS_KEY, mapId: MAPS_ID, locale } : undefined;

  return (
    <div>
      <SectionHeading
        id="clinics-title"
        showMark={showEyebrow}
        eyebrow={showEyebrow ? t("eyebrow") : undefined}
        title={t("title")}
        echo={1}
      />
      <ClinicsMap
        clinics={clinics.map((c) => toMapItem(c, locale))}
        google={google}
        labels={{
          listLabel: t("title"),
          showOnMap: t("showOnMap"),
          mapTitle: t("mapTitle"),
          directions: t("directions"),
          openMap: t("openMapShort"),
          appointments: t("appointments"),
          today: t("today"),
          showAll: t("showAll"),
        }}
      />
    </div>
  );
}

/**
 * What the map should point at, taken from the stored map link when possible:
 * "@30.01,31.20" coordinates → "?query=" / "?q=" search → "/place/<name>/" → clinic name + address.
 */
function mapQuery(c: ClinicView): string {
  const fallback = [c.name, c.address].filter(Boolean).join(", ");
  if (!c.mapUrl) return fallback;
  try {
    const u = new URL(c.mapUrl);
    const at = u.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (at) return `${at[1]},${at[2]}`;
    const q = u.searchParams.get("query") ?? u.searchParams.get("q");
    if (q) return q;
    const place = u.pathname.match(/\/place\/([^/]+)/);
    if (place) return decodeURIComponent(place[1].replace(/\+/g, " "));
  } catch {
    // fall through
  }
  return fallback;
}

function toMapItem(c: ClinicView, locale: string): ClinicMapItem {
  // Exact coordinates beat a place search everywhere (embed, directions) when we have them.
  const q = encodeURIComponent(c.position ? `${c.position.lat},${c.position.lng}` : mapQuery(c));
  return {
    id: c.id,
    name: c.name,
    address: c.address,
    appointments: c.appointments,
    phones: c.phones,
    embedUrl: `https://maps.google.com/maps?q=${q}&z=16&hl=${locale}&output=embed`,
    mapUrl: c.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${q}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    position: c.position,
    geocodeQuery: [c.name, c.address].filter(Boolean).join(", "),
  };
}
