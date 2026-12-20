import { personal } from '../data/content';

export default function Bio() {
  return (
    <section className="block" aria-labelledby="about-title">
      <h2 className="section-header" id="about-title">About</h2>
      <div className="bio">
        {personal.bio.map((paragraph, paragraphIndex) => (
          <p key={paragraphIndex} dangerouslySetInnerHTML={{ __html: paragraph }} />
        ))}
      </div>
    </section>
  );
}
