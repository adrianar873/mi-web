import { contact, personal, sections } from '../data/content';

type SiteFooterProps = {
  paused: boolean;
  onTogglePause: () => void;
};

export default function SiteFooter({ paused, onTogglePause }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <nav aria-labelledby="footer-explore">
        <h2 className="footer-title" id="footer-explore">Explore</h2>
        <ul>
          <li><a href="#">Home</a></li>
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-labelledby="footer-connect">
        <h2 className="footer-title" id="footer-connect">Connect</h2>
        <ul>
          {contact.channels.map((channel) => (
            <li key={channel.label}>
              <a href={channel.href} target="_blank" rel="noopener noreferrer">
                {channel.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        <h2 className="footer-title">Settings</h2>
        <button type="button" className="motion-toggle" onClick={onTogglePause}>
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
          {paused ? 'Play animations' : 'Pause animations'}
        </button>
      </div>
      <p className="copy">© {new Date().getFullYear()} {personal.name}. All rights reserved.</p>
    </footer>
  );
}
