import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';

export type MascotAction = 'idle' | 'wave' | 'hack' | 'drone' | 'server' | 'network' | 'systems' | 'iot';

type SpriteAnimation = {
  row: number;
  frames: number;
  fps: number;
  loop: boolean;
};

type Mode = 'home' | 'held' | 'swimming';

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  lastX: number;
  tilt: number;
  moved: boolean;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
};

const FRAME_WIDTH = 96;
const FRAME_HEIGHT = 80;

const animations: Record<MascotAction, SpriteAnimation> = {
  idle: { row: 0, frames: 8, fps: 6, loop: true },
  wave: { row: 1, frames: 8, fps: 9, loop: false },
  hack: { row: 2, frames: 12, fps: 10, loop: true },
  drone: { row: 3, frames: 16, fps: 10, loop: true },
  server: { row: 4, frames: 12, fps: 8, loop: true },
  network: { row: 5, frames: 12, fps: 8, loop: true },
  systems: { row: 6, frames: 12, fps: 8, loop: true },
  iot: { row: 7, frames: 12, fps: 8, loop: true },
};

const rotation: MascotAction[] = ['hack', 'server', 'drone', 'network', 'systems', 'iot'];
const ACTION_SECONDS = 7;
const IDLE_SECONDS = 3;

const DRAG_THRESHOLD = 4;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type MascotProps = {
  action?: MascotAction | 'auto';
  scale?: number;
  paused?: boolean;
};

export default function Mascot({ action = 'auto', scale = 3, paused = false }: MascotProps) {
  const [baseAction, setBaseAction] = useState<MascotAction>(action === 'auto' ? 'idle' : action);
  const [gesture, setGesture] = useState<MascotAction | null>(null);
  const [mode, setMode] = useState<Mode>('home');
  const spriteRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const swimRef = useRef<Animation | null>(null);
  const bubbleTimersRef = useRef<number[]>([]);

  const currentAction = mode === 'home' ? gesture ?? baseAction : 'idle';

  useEffect(() => {
    if (action !== 'auto' || paused) {
      setBaseAction(action === 'auto' ? 'idle' : action);
      return;
    }

    let rotationIndex = 0;
    let resting = true;
    let timer = 0;

    const next = () => {
      resting = !resting;
      setBaseAction(resting ? 'idle' : rotation[rotationIndex++ % rotation.length]);
      timer = window.setTimeout(next, (resting ? IDLE_SECONDS : ACTION_SECONDS) * 1000);
    };

    setBaseAction('idle');
    timer = window.setTimeout(next, IDLE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [action, paused]);

  useEffect(() => {
    const sprite = spriteRef.current;
    if (!sprite) return;

    const animation = animations[currentAction];
    const paintFrame = (frame: number) => {
      sprite.style.backgroundPosition = `${-frame * FRAME_WIDTH * scale}px ${-animation.row * FRAME_HEIGHT * scale}px`;
    };

    if (paused || prefersReducedMotion()) {
      paintFrame(0);
      if (!gesture) return;
      const timer = window.setTimeout(() => setGesture(null), 1500);
      return () => clearTimeout(timer);
    }

    let frameRequest = 0;
    const start = performance.now();
    const step = (now: number) => {
      const frame = Math.floor(((now - start) / 1000) * animation.fps);
      if (!animation.loop && frame >= animation.frames) {
        setGesture(null);
        return;
      }
      paintFrame(frame % animation.frames);
      frameRequest = requestAnimationFrame(step);
    };

    frameRequest = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRequest);
  }, [currentAction, scale, gesture, paused]);

  useEffect(() => {
    const bubbleTimers = bubbleTimersRef.current;
    return () => {
      swimRef.current?.cancel();
      bubbleTimers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const placeBody = (x: number, y: number, tilt: number) => {
    const body = bodyRef.current;
    if (body) body.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
  };

  const spawnBubbles = (x: number, y: number) => {
    const trail = trailRef.current;
    if (!trail) return;
    for (let bubbleIndex = 0; bubbleIndex < 3; bubbleIndex++) {
      const swimBubble = document.createElement('span');
      swimBubble.className = 'mascot-swim-bubble';
      swimBubble.style.left = `${x + (Math.random() - 0.5) * 18}px`;
      swimBubble.style.top = `${y + (Math.random() - 0.5) * 18}px`;
      swimBubble.style.animationDelay = `${bubbleIndex * 90}ms`;
      swimBubble.addEventListener('animationend', () => swimBubble.remove());
      trail.appendChild(swimBubble);
    }
  };

  const swimHome = (x: number, y: number, tilt: number) => {
    const body = bodyRef.current;
    const distance = Math.hypot(x, y);
    if (!body) return;

    if (paused || prefersReducedMotion() || distance < 2) {
      body.style.transform = '';
      setMode('home');
      return;
    }

    const towardHome = (Math.atan2(-y, -x) * 180) / Math.PI + 90;
    const heading = tilt + ((((towardHome - tilt) % 360) + 540) % 360) - 180;

    const strokes = clamp(Math.round(distance / 140), 2, 6);
    const duration = clamp(800 + distance * 1.8, 1100, 3400);
    const turnEnd = 0.12;
    const swimEnd = 0.86;
    const strokeLength = (swimEnd - turnEnd) / strokes;

    const keyframes: Keyframe[] = [];
    const addFrame = (offset: number, progress: number, angle: number, scaleX: number, scaleY: number, easing = 'ease-in-out') => {
      keyframes.push({
        offset,
        easing,
        transform: `translate(${x * (1 - progress)}px, ${y * (1 - progress)}px) rotate(${angle}deg) scale(${scaleX}, ${scaleY})`,
      });
    };

    addFrame(0, 0, tilt, 1, 1);
    addFrame(turnEnd, 0, heading, 1, 1);
    for (let stroke = 0; stroke < strokes; stroke++) {
      const strokeStart = turnEnd + stroke * strokeLength;
      const progressBefore = stroke / strokes;
      const progressAfter = (stroke + 1) / strokes;
      addFrame(strokeStart + strokeLength * 0.3, progressBefore, heading, 1.14, 0.84, 'cubic-bezier(0.2, 0.9, 0.3, 1)');
      addFrame(strokeStart + strokeLength * 0.55, progressBefore + (progressAfter - progressBefore) * 0.65, heading, 0.84, 1.18, 'ease-out');
      addFrame(strokeStart + strokeLength, progressAfter, heading, 0.97, 1.03);

      const pushProgress = progressBefore + (progressAfter - progressBefore) * 0.3;
      const behind = (FRAME_HEIGHT * scale * 0.3) / distance;
      const bubbleX = (FRAME_WIDTH * scale) / 2 + x * (1 - pushProgress) + x * behind;
      const bubbleY = (FRAME_HEIGHT * scale) / 2 + y * (1 - pushProgress) + y * behind;
      const timer = window.setTimeout(() => spawnBubbles(bubbleX, bubbleY), (strokeStart + strokeLength * 0.35) * duration);
      bubbleTimersRef.current.push(timer);
    }
    addFrame(0.94, 1, 0, 1.1, 0.9);
    addFrame(1, 1, 0, 1, 1);

    setMode('swimming');
    body.style.transform = '';
    const swim = body.animate(keyframes, { duration });
    swimRef.current = swim;
    swim.onfinish = () => {
      swimRef.current = null;
      setMode('home');
    };
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !bodyRef.current) return;

    let originX = 0;
    let originY = 0;
    if (swimRef.current) {
      const matrix = new DOMMatrix(getComputedStyle(bodyRef.current).transform);
      originX = matrix.m41;
      originY = matrix.m42;
      swimRef.current.cancel();
      swimRef.current = null;
      bubbleTimersRef.current.forEach((timer) => clearTimeout(timer));
      bubbleTimersRef.current = [];
      placeBody(originX, originY, 0);
      setMode('held');
    }

    const homeRect = event.currentTarget.parentElement!.parentElement!.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX,
      originY,
      x: originX,
      y: originY,
      lastX: event.clientX,
      tilt: 0,
      moved: originX !== 0 || originY !== 0,
      bounds: {
        minX: -homeRect.left,
        maxX: window.innerWidth - homeRect.right,
        minY: -homeRect.top,
        maxY: window.innerHeight - homeRect.bottom,
      },
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;
      drag.moved = true;
      setMode('held');
    }

    drag.x = clamp(drag.originX + deltaX, drag.bounds.minX, drag.bounds.maxX);
    drag.y = clamp(drag.originY + deltaY, drag.bounds.minY, drag.bounds.maxY);
    const velocityX = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    drag.tilt = drag.tilt * 0.8 + clamp(velocityX * 1.5, -30, 30) * 0.2;
    placeBody(drag.x, drag.y, drag.tilt);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    if (drag.moved) swimHome(drag.x, drag.y, drag.tilt);
    else setGesture('wave');
  };

  return (
    <div
      className={`mascot${mode === 'home' ? '' : ' mascot--moving'}`}
      style={{ '--mascot-scale': scale } as CSSProperties}
    >
      <div className="mascot-trail" ref={trailRef} aria-hidden="true" />
      <div className="mascot-body" ref={bodyRef}>
        <div
          ref={spriteRef}
          className="mascot-sprite"
          role="button"
          tabIndex={0}
          aria-label="Octopus mascot. Drag me around!"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setGesture('wave');
            }
          }}
        />
      </div>
      {mode === 'home' && gesture === 'wave' && (
        <div className="mascot-bubble" role="status">
          Hi!
        </div>
      )}
    </div>
  );
}
