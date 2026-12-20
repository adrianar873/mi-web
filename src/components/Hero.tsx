import Scene from './Scene';
import Hello from './Hello';
import Mascot from './Mascot';

export default function Hero({ paused }: { paused: boolean }) {
  return (
    <section className="hero" aria-label="Introduction">
      <Scene paused={paused} />
      <div className="hello-dock">
        <div className="mascot-dock">
          <Mascot scale={2} paused={paused} />
        </div>
        <Hello />
      </div>
    </section>
  );
}
