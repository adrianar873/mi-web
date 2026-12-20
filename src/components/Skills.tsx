import { skillCategories } from '../data/content';

function SkillGroup({ level, label, skills }: { level?: string; label: string; skills: string[] }) {
  return (
    <div className="skill-group">
      {level && <span className="skill-level">{level}:</span>}
      <ul className="tag-list" aria-label={label}>
        {skills.map((skill) => (
          <li className="tag" key={skill}>{skill}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Skills() {
  return (
    <section className="block" id="skills" aria-labelledby="skills-title">
      <h2 className="section-header" id="skills-title">Skills</h2>
      <p className="sub">Apps built with AI agents, plus the systems, networks and tools I work with.</p>
      <div className="skills">
        {skillCategories.map((category) => (
          <div className="skill-row" key={category.name}>
            <div>
              <h3 className="skill-cat">{category.name}</h3>
              {category.note && <p className="skill-note">{category.note}</p>}
            </div>
            <div>
              {category.children?.map((childCategory) => (
                <SkillGroup
                  key={childCategory.name}
                  level={childCategory.name}
                  label={childCategory.name}
                  skills={childCategory.skills}
                />
              ))}
              {category.skills && <SkillGroup label={category.name} skills={category.skills} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
