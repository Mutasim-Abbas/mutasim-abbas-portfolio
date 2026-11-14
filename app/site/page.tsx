import type { Metadata } from "next";
import { Site } from "@/components/Site";

/**
 * The plain site. Phones, reduced-motion visitors and browsers without WebGL
 * land here directly, and the monitor in the 3D entrance frames this same URL.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/site" },
};

export default function SitePage() {
  return <Site />;
}
