import { contact, personal, sections } from '../data/content';
import ThemeToggle from './ThemeToggle';

const github = contact.channels.find((channel) => channel.label === 'GitHub');

export default function Nav() {
  return (
    <header className="nav-bar">
      <a href="#" className="logo">
        <span className="logo-name">
          <span className="logo-prompt" aria-hidden="true">&gt;_ </span>adrián.dev
        </span>
        <span className="sr-only">, {personal.name} — home</span>
      </a>
      <nav aria-label="Sections">
        {sections.map((section) => (
          <a key={section.id} className="nav-link" href={`#${section.id}`}>
            {section.label}
          </a>
        ))}
        {github && (
          <a className="nav-link nav-gh" href={github.href} target="_blank" rel="noopener noreferrer">
            GitHub <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
