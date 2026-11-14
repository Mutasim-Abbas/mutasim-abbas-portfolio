import { Backdrop } from "@/components/Backdrop";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { About } from "@/components/About";
import { Skills } from "@/components/Skills";
import { Projects } from "@/components/Projects";
import { Footer } from "@/components/Footer";

/**
 * The portfolio itself: every section, in order. It is rendered at /site, and
 * that route is what the monitor in the 3D entrance displays — so this
 * component has to stay complete on its own, with no dependency on the scene.
 */
export function Site() {
  return (
    <>
      <a
        href="#projects"
        className="sr-only z-[80] rounded-full bg-accent px-4 py-2 font-display text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Backdrop />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Skills />
        <Projects />
        <Footer />
      </main>
    </>
  );
}
