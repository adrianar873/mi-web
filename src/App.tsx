import { useState } from 'react';
import { useScrollReveal } from './hooks/useScrollReveal';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Intro from './components/Intro';
import Bio from './components/Bio';
import Now from './components/Now';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Contact from './components/Contact';
import SiteFooter from './components/SiteFooter';

export default function App() {
  useScrollReveal('.block, .intro');
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero paused={paused} />
        <div className="home-grid">
          <Intro />
          <Bio />
          <Now />
        </div>
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <SiteFooter paused={paused} onTogglePause={() => setPaused(!paused)} />
    </>
  );
}
