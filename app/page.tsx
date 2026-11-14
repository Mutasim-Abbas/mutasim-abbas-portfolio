import { Entrance } from "@/components/entrance/Entrance";
import { PLAIN_SITE_PATH, PLAIN_SITE_QUERY } from "@/lib/entrance";

/**
 * Runs before anything is painted. Phones, touch devices and reduced-motion
 * visitors go straight to the plain site, so they never download the scene or
 * see the boot screen flash past (§13.4).
 */
const toPlainSite = `(function(){try{if(window.matchMedia(${JSON.stringify(
  PLAIN_SITE_QUERY
)}).matches){window.location.replace(${JSON.stringify(
  PLAIN_SITE_PATH
)})}}catch(e){}})();`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: toPlainSite }} />
      <Entrance />
      <noscript>
        <p className="fixed inset-x-0 bottom-6 z-30 text-center">
          <a href={PLAIN_SITE_PATH} className="text-accent underline">
            Continue to the site
          </a>
        </p>
      </noscript>
    </>
  );
}
