import { AnimatedIcon } from "./AnimatedIcon";

/** Animated ringing-phone icon (white, transparent) for the call buttons; still frame for reduced motion. */
export function PhoneRingIcon({ className }: { className?: string }) {
  return <AnimatedIcon name="phone-ring" size={112} className={className ?? "h-7 w-7"} />;
}
