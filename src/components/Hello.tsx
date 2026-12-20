import { useEffect, useState } from 'react';
import { personal } from '../data/content';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01$%&@';

export default function Hello() {
  const text = personal.hello;
  const [typedLength, setTypedLength] = useState(0);
  const [glitch, setGlitch] = useState<string | null>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLength(text.length);
      return;
    }

    let charIndex = 0;
    let scrambles = 0;
    let timer = 0;

    const step = () => {
      if (charIndex >= text.length) {
        setGlitch(null);
        return;
      }
      if (scrambles < 2 && text[charIndex] !== ' ') {
        setGlitch(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
        scrambles++;
        timer = window.setTimeout(step, 18);
        return;
      }
      charIndex++;
      scrambles = 0;
      setGlitch(null);
      setTypedLength(charIndex);
      const lastChar = text[charIndex - 1];
      timer = window.setTimeout(step, lastChar === '.' || lastChar === ',' ? 220 : 28 + Math.random() * 30);
    };

    timer = window.setTimeout(step, 700);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <p className="hello">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <span className="prompt">~$</span>
        <span className="typed">
          {text.slice(0, typedLength)}
          {glitch && <span className="glitch">{glitch}</span>}
        </span>
        <span className="cursor" />
      </span>
    </p>
  );
}
