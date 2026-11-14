import { ArrowUpRight, Github } from "lucide-react";
import type { Project } from "@/lib/content";

type ProjectAppProps = {
  project: Project;
};

/** One project in its own window: screenshot, pitch, numbers, stack, links. */
export function ProjectApp({ project }: ProjectAppProps) {
  return (
    <article className="os-doc">
      <p className="os-eyebrow">
        {project.index} — {project.category}
      </p>
      <h2>{project.name}</h2>
      <p>{project.pitch}</p>

      <figure className="os-figure">
        <img src={project.shot} alt={project.shotAlt} loading="lazy" />
      </figure>

      <dl className="os-stats">
        {project.metrics.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.value}</dt>
            <dd>{metric.label}</dd>
          </div>
        ))}
      </dl>

      <p className="os-row">
        {project.tech.map((tech) => (
          <span key={tech} className="os-chip">
            {tech}
          </span>
        ))}
      </p>

      <p className="os-row">
        {project.liveUrl && (
          <a
            className="os-btn"
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open live <ArrowUpRight aria-hidden />
          </a>
        )}
        <a
          className="os-btn"
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github aria-hidden /> Source
        </a>
      </p>
      {!project.liveUrl && (
        <p>
          No public demo: this app needs its own server for accounts and sync,
          so the source is the place to look.
        </p>
      )}
    </article>
  );
}
