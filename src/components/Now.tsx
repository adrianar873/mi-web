import { now } from '../data/content';

export default function Now() {
  return (
    <section className="block" aria-labelledby="now-title">
      <h2 className="section-header" id="now-title">Right now</h2>
      <p className="sub">What I'm working on these days.</p>
      <div className="featured-list">
        {now.map((item) => (
          <div className="featured" key={item.title}>
            <span className={item.badgeColor === 'purple' ? 'badge badge-purple' : 'badge'}>{item.badge}</span>
            <strong className="featured-title">{item.title}</strong>
            <span dangerouslySetInnerHTML={{ __html: item.summary }} />
          </div>
        ))}
      </div>
    </section>
  );
}
