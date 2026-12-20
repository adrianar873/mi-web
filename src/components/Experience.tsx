import { experience } from '../data/content';

export default function Experience() {
  return (
    <section className="block" id="experience" aria-labelledby="experience-title">
      <h2 className="section-header" id="experience-title">Experience</h2>
      <p className="sub">Where I've been putting the hours.</p>
      <div className="cards">
        {experience.map((item, itemIndex) => (
          <article className="card" key={itemIndex}>
            <span className={`badge ${item.current ? 'badge-green' : 'badge-purple'}`}>{item.period}</span>
            <h3 className="card-title">{item.title}</h3>
            <ul className="card-bullets">
              {item.bullets.map((bullet, bulletIndex) => (
                <li key={bulletIndex}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
