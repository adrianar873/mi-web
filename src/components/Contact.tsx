import { contact } from '../data/content';

export default function Contact() {
  return (
    <section className="block" id="contact" aria-labelledby="contact-title">
      <h2 className="section-header" id="contact-title">Say hi</h2>
      <p className="sub">Building something? I'd love to hear about it.</p>
      <div className="rows">
        {contact.channels.map((channel) => (
          <a className="row" key={channel.label} href={channel.href} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>{channel.label}</strong>
              <p>{channel.value}</p>
            </div>
            <span className="row-meta" aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </section>
  );
}
