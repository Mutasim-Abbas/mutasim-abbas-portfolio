/**
 * Who made what. The furniture is CC0 and needs no credit, but the people who
 * modelled it get one anyway; details are in public/models/README.md.
 */
const MODELS = [
  { item: "Steel desk", by: "Ulan Cabanilla" },
  { item: "Desk lamp", by: "Kuutti Siitonen, Yann Kervran" },
  { item: "Potted plant", by: "James Ray Cock" },
  { item: "Leather chair", by: "Kuutti Siitonen" },
];

export function Credits() {
  return (
    <article className="os-doc">
      <p className="os-eyebrow">Credits</p>
      <h2>Mutasim Abbas</h2>
      <p>Design, code and everything on this desktop.</p>

      <h3>Built with</h3>
      <p>
        Next.js, TypeScript, React Three Fiber and Tailwind CSS. The monitor
        shows a real page, not a picture of one.
      </p>

      <h3>3D models</h3>
      <p>
        From{" "}
        <a href="https://polyhaven.com" target="_blank" rel="noopener noreferrer">
          Poly Haven
        </a>
        , public domain (CC0).
      </p>
      <ul className="os-list">
        {MODELS.map(({ item, by }) => (
          <li key={item} style={{ gridTemplateColumns: "10em 1fr" }}>
            <span>{item}</span>
            <span>{by}</span>
          </li>
        ))}
      </ul>

      <h3>Photograph</h3>
      <p>
        The F-15 on the wall is a U.S. Air Force photo by Staff Sgt. Samuel
        Rogers, in the public domain, from{" "}
        <a
          href="https://commons.wikimedia.org/wiki/File:F-15,_71st_Fighter_Squadron,_in_flight.JPG"
          target="_blank"
          rel="noopener noreferrer"
        >
          Wikimedia Commons
        </a>
        .
      </p>

      <h3>Sound</h3>
      <p>
        The music and the clicks are not recordings. The browser plays them
        from a few hundred lines of code, one note at a time, so the music
        never repeats exactly.
      </p>

      <h3>Inspiration</h3>
      <p>
        The idea of a desk you sit down at comes from{" "}
        <a
          href="https://henryheffernan.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Henry Heffernan&rsquo;s 2022 portfolio
        </a>
        . The room, the desktop and the code here are my own.
      </p>
    </article>
  );
}
