import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  images: {
    // Clinic logos uploaded to Firebase Storage (signed URLs keep their ?alt=media&token= query).
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com", pathname: "/v0/b/**" }],
  },
};

export default withNextIntl(nextConfig);
