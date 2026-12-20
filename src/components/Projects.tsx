import { projects } from '../data/content';

export default function Projects() {
  return (
    <section className="block" id="projects" aria-labelledby="projects-title">
      <h2 className="section-header" id="projects-title">Projects</h2>
      <p className="sub">Things I've built, broken and fixed again.</p>
      <div className="rows rows-2col">
        {projects.map((project, projectIndex) => (
          <a className="row" key={project.name} href={project.url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>
                <span className="row-num" aria-hidden="true">
                  {String(projectIndex + 1).padStart(2, '0')}
                </span>
                {project.name}
              </strong>
              <p>{project.desc}</p>
            </div>
            <span className="row-meta">
              {project.tags} <span aria-hidden="true">↗</span>
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </section>
  );
}
