import { notFound, personal } from '../data/content';
import Mascot from './Mascot';
import ThemeToggle from './ThemeToggle';

const home = import.meta.env.BASE_URL;

export default function NotFound() {
  const missingPath = decodeURIComponent(window.location.pathname.replace(home, '/'));

  return (
    <>
      <header className="nav-bar">
        <a href={home} className="logo">
          <span className="logo-name">
            <span className="logo-prompt" aria-hidden="true">&gt;_ </span>adrián.dev
          </span>
          <span className="sr-only">, {personal.name} — home</span>
        </a>
        <nav aria-label="Main">
          <ThemeToggle />
        </nav>
      </header>
      <main className="not-found">
        <Mascot scale={3} />
        <h1 className="not-found-code">404</h1>
        <p className="not-found-title">{notFound.title}</p>
        <div className="not-found-terminal">
          <p>
            <span className="prompt" aria-hidden="true">~$</span>cd {missingPath}
          </p>
          <p className="not-found-error">bash: cd: {missingPath}: {notFound.error}</p>
        </div>
        <p className="sub">{notFound.hint}</p>
        <a className="not-found-home" href={home}>
          <span aria-hidden="true">←</span> {notFound.back}
        </a>
      </main>
    </>
  );
}
