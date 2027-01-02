"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  APILoadingStatus,
  APIProvider,
  Map,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { cn } from "@/lib/cn";

type LatLng = { lat: number; lng: number };

export type GoogleMapClinic = {
  id: string;
  name: string;
  /** Known pin position (Firestore fields or the map link); null → looked up from `geocodeQuery`. */
  position: LatLng | null;
  /** Name + address, used to find the clinic when it has no stored position. */
  geocodeQuery: string;
  /** Opens the clinic in Google Maps (second click on its selected pin). */
  mapUrl: string;
};

type Props = {
  apiKey: string;
  /** Google Cloud map ID (needed for the custom pins). */
  mapId: string;
  locale: string;
  clinics: GoogleMapClinic[];
  /** The clinic the visitor picked; null → none. */
  activeId: string | null;
  /** true → the camera follows the active clinic up close; false → every clinic in view. */
  focused: boolean;
  onSelect: (id: string) => void;
  /** "Show all clinics" button, shown while focused. */
  showAllLabel: string;
  /** Tooltip on the selected pin: clicking it again opens Google Maps. */
  openMapLabel: string;
  onShowAll: () => void;
  /** Shown instead when the Maps script fails to load or the key is rejected. */
  fallback: React.ReactNode;
  title: string;
};

/** Greater Cairo, until the pins are known. */
const CAIRO: LatLng = { lat: 30.03, lng: 31.2 };
const FOCUS_ZOOM = 16;
const GEOCODE_CACHE = "clinic-geocode-v1";

/**
 * Google map with a pin for every clinic (Maps JavaScript API).
 * Shows them all at first; when `focused`, flies to the active clinic. Clicking a pin selects that clinic.
 * Clinics without a stored position are looked up once by address (Geocoding API) and cached for the visit.
 */
export function ClinicsGoogleMap({ apiKey, locale, fallback, ...rest }: Props) {
  const authFailed = useAuthFailure();
  return (
    <>
      {/* Stays mounted on failure: Google has replaced its DOM with an error box, and unmounting crashes React. */}
      <div className={cn("absolute inset-0", authFailed && "invisible")} aria-hidden={authFailed || undefined}>
        <APIProvider apiKey={apiKey} language={locale} region="EG">
          <ClinicsMapInner {...rest} fallback={fallback} />
        </APIProvider>
      </div>
      {authFailed && fallback}
    </>
  );
}

declare global {
  interface Window {
    /** Called by the Maps JavaScript API when the key is rejected (invalid, wrong referrer, billing off). */
    gm_authFailure?: () => void;
  }
}

/** True once Google rejects the API key, so the section can swap Google's error box for the embed. */
function useAuthFailure(): boolean {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const previous = window.gm_authFailure;
    window.gm_authFailure = () => {
      previous?.();
      console.warn("[clinics map] Google Maps rejected the API key; showing the single-clinic embed instead.");
      setFailed(true);
    };
    return () => {
      window.gm_authFailure = previous;
    };
  }, []);
  return failed;
}

function ClinicsMapInner({
  mapId,
  clinics,
  activeId,
  focused,
  onSelect,
  showAllLabel,
  openMapLabel,
  onShowAll,
  fallback,
  title,
}: Omit<Props, "apiKey" | "locale">) {
  const status = useApiLoadingStatus();
  const positions = useClinicPositions(clinics);
  const pinned = clinics.flatMap((c) => (positions[c.id] ? [{ ...c, position: positions[c.id] }] : []));
  // Label colours alternate west → east, so clinics next to each other on the map get different colours.
  const westToEast = [...pinned].sort((a, b) => a.position.lng - b.position.lng).map((c) => c.id);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) return <>{fallback}</>;

  return (
    <div role="region" aria-label={title} className="absolute inset-0">
      <Map
        mapId={mapId}
        defaultCenter={CAIRO}
        defaultZoom={10}
        gestureHandling="cooperative"
        disableDefaultUI
        zoomControl
        fullscreenControl
        clickableIcons={false}
        className="h-full w-full"
      >
        {pinned.map((c) => {
          const active = c.id === activeId;
          return (
            <AdvancedMarker
              key={c.id}
              position={c.position}
              title={active ? `${c.name} — ${openMapLabel}` : c.name}
              zIndex={active ? 100 : 1}
              anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM_CENTER}
              // First click selects the clinic; clicking its (already selected) pin again opens it in Google Maps.
              onClick={() => (active ? window.open(c.mapUrl, "_blank", "noopener,noreferrer") : onSelect(c.id))}
            >
              <ClinicPin name={c.name} active={active} tone={westToEast.indexOf(c.id) % 2 === 0 ? "teal" : "navy"} />
            </AdvancedMarker>
          );
        })}
      </Map>
      <Camera pins={pinned} activeId={activeId} focused={focused} />
      {/* Back to every clinic in view. Top-left in both languages: Google keeps its fullscreen control top-right. */}
      {focused && pinned.length > 1 && (
        <button
          type="button"
          onClick={onShowAll}
          className="group/all absolute left-3 top-3 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-white py-1.5 pe-1.5 ps-1.5 text-sm font-bold text-ink shadow-[0_10px_28px_-10px_rgb(19_32_41/0.45)] ring-1 ring-black/5 transition-all duration-300 animate-[map-in_400ms_ease-out] hover:-translate-y-0.5 hover:bg-navy-800 hover:text-white hover:shadow-[var(--shadow-button)] focus-visible:outline-offset-4 motion-reduce:animate-none sm:left-4 sm:top-4"
        >
          {/* Zoom-out icon in a teal disc */}
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white transition-transform duration-300 group-hover/all:scale-110"
          >
            <ZoomOutIcon className="h-4 w-4" />
          </span>
          <span className="pe-1">{showAllLabel}</span>
          {/* How many clinics the map will show */}
          <span
            aria-hidden="true"
            className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary-50 px-1.5 text-xs font-bold text-primary-700 transition-colors duration-300 group-hover/all:bg-white/15 group-hover/all:text-white"
          >
            {pinned.length}
          </span>
        </button>
      )}
    </div>
  );
}

/** Red teardrop pin under a teal or navy name label; the active one is larger, pulses and has a red label. */
function ClinicPin({ name, active, tone }: { name: string; active: boolean; tone: "teal" | "navy" }) {
  return (
    <span className="relative flex cursor-pointer flex-col items-center">
      <span
        className={cn(
          "clinic-pin-label mb-1 truncate rounded-full px-3 py-1.5 text-xs font-bold leading-none shadow-[var(--shadow-soft)] transition-colors duration-300",
          // Labels alternate teal (primary) and navy #1a3342 so neighbours are told apart; the selected one is red, like its pin.
          active
            ? "mb-2 max-w-[240px] bg-red-600 text-white"
            : cn("max-w-[160px] text-white", tone === "teal" ? "bg-primary-500" : "bg-navy-800"),
        )}
      >
        {name}
        {active && <ExternalIcon className="ms-1.5 inline-block h-3 w-3 align-[-1px] rtl:-scale-x-100" />}
      </span>
      <span className={cn("relative block origin-bottom transition-transform duration-300", active ? "scale-125" : "hover:scale-110")}>
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[15px] h-7 w-7 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-red-400/60 motion-reduce:animate-none"
          />
        )}
        <svg viewBox="0 0 32 42" width="30" height="40" aria-hidden="true" className="relative drop-shadow-md">
          <path
            d="M16 1C7.7 1 1 7.6 1 15.8 1 27 16 41 16 41s15-14 15-25.2C31 7.6 24.3 1 16 1z"
            className={cn("transition-colors duration-300", active ? "fill-red-700" : "fill-red-600")}
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="16" cy="15.5" r="5" fill="#fff" />
        </svg>
      </span>
    </span>
  );
}

/** Moves the camera: all pins in view, or close up on the active clinic while `focused`. */
function Camera({
  pins,
  activeId,
  focused,
}: {
  pins: { id: string; position: LatLng }[];
  activeId: string | null;
  focused: boolean;
}) {
  const map = useMap();
  const active = pins.find((p) => p.id === activeId);
  // Re-fit only when the set of pins changes, not on every render.
  const pinsKey = pins.map((p) => `${p.id}:${p.position.lat},${p.position.lng}`).join("|");

  useEffect(() => {
    if (!map || !focused || !active) return;
    map.panTo(active.position);
    map.setZoom(FOCUS_ZOOM);
    // Follow the active clinic's id/position only.
  }, [map, focused, active?.id, active?.position.lat, active?.position.lng]);

  useEffect(() => {
    if (!map || focused || pins.length === 0) return;
    if (pins.length === 1) {
      map.panTo(pins[0].position);
      map.setZoom(14);
      return;
    }
    const lats = pins.map((p) => p.position.lat);
    const lngs = pins.map((p) => p.position.lng);
    const bounds = { north: Math.max(...lats), south: Math.min(...lats), east: Math.max(...lngs), west: Math.min(...lngs) };
    // Room for the caption bar at the bottom and the button at the top.
    map.fitBounds(bounds, { top: 80, bottom: 90, left: 60, right: 60 });
    // pinsKey stands for pins.
  }, [map, focused, pinsKey]);

  return null;
}

/** Stored positions, plus addresses looked up with the Geocoding API for clinics that have none. */
function useClinicPositions(clinics: GoogleMapClinic[]): Record<string, LatLng> {
  const geocoding = useMapsLibrary("geocoding");
  const [found, setFound] = useState<Record<string, LatLng>>({});
  const missing = useMemo(() => clinics.filter((c) => !c.position && c.geocodeQuery), [clinics]);

  useEffect(() => {
    if (!geocoding || missing.length === 0) return;
    let cancelled = false;
    let cache: Record<string, LatLng> = {};
    try {
      cache = JSON.parse(sessionStorage.getItem(GEOCODE_CACHE) ?? "{}");
    } catch {
      // storage unavailable
    }
    const geocoder = new geocoding.Geocoder();
    Promise.all(
      missing.map(async (c): Promise<[string, LatLng] | null> => {
        if (cache[c.geocodeQuery]) return [c.id, cache[c.geocodeQuery]];
        try {
          const { results } = await geocoder.geocode({ address: c.geocodeQuery, region: "EG" });
          const loc = results[0]?.geometry.location;
          if (!loc) return null;
          const p = { lat: loc.lat(), lng: loc.lng() };
          cache[c.geocodeQuery] = p;
          return [c.id, p];
        } catch (err) {
          console.warn(`[clinics map] Could not place "${c.name}" on the map (is the Geocoding API enabled?)`, err);
          return null;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      try {
        sessionStorage.setItem(GEOCODE_CACHE, JSON.stringify(cache));
      } catch {
        // storage unavailable
      }
      setFound(Object.fromEntries(entries.filter((e): e is [string, LatLng] => Boolean(e))));
    });
    return () => {
      cancelled = true;
    };
  }, [geocoding, missing]);

  return useMemo(() => {
    const out: Record<string, LatLng> = { ...found };
    for (const c of clinics) if (c.position) out[c.id] = c.position;
    return out;
  }, [clinics, found]);
}

/** Four corner arrows pointing outwards: "zoom out to everything". */
function ZoomOutIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Arrow out of a box: "opens in Google Maps". */
function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
