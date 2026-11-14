import type { Metadata } from "next";
import { Desktop } from "@/components/desktop/Desktop";
import "./desktop.css";

/**
 * The desktop that the monitor in the 3D entrance displays. It repeats the
 * content of /site in another form, so search engines are pointed there.
 */
export const metadata: Metadata = {
  title: "Mutasim Abbas — Desktop",
  robots: { index: false, follow: true },
  alternates: { canonical: "/site" },
};

export default function DesktopPage() {
  return <Desktop />;
}
