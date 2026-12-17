import { useEffect, useRef, useState } from "react";
import "./BugCaptcha.css";

const bugs = ["ladybird", "striped", "blue", "striped", "blue", "ladybird"];

function Beetle({ kind }) {
  return (
    <svg viewBox="-25 -25 50 50" aria-hidden="true">
      <g fill="none" stroke="#181c24" strokeWidth="2.3" strokeLinecap="round">
        <path d="M-4 -14 Q-5 -21 -11 -22 M4 -14 Q5 -21 11 -22" />
        <path
          className="legs-a"
          d="M-7 -5 L-16 -9 -18 -15 M8 0 L19 0 21 4 M-7 7 L-16 12 -16 17"
        />
        <path
          className="legs-b"
          d="M7 -5 L16 -9 18 -15 M-8 0 L-19 0 -21 4 M7 7 L16 12 16 17"
        />
      </g>
      <ellipse cy="-11" rx="9" ry="8" fill="#192130" />
      <path
        d="M-6 -14h2 M4 -14h2"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <ellipse
        cy="4"
        rx={kind === "ladybird" ? 14 : 12}
        ry="15"
        fill="currentColor"
        stroke="#191f27"
        strokeWidth="2"
      />
      <path d="M0 -10V19" stroke="#202234" strokeWidth="1.8" />
      {kind === "ladybird" && (
        <path
          d="M-6 -3h.1 M6 -3h.1 M-9 5h.1 M9 5h.1 M-5 12h.1 M5 12h.1"
          stroke="#291d2c"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {kind === "striped" && (
        <path
          d="M-6 -8Q-12 3 -6 16 M6 -8Q12 3 6 16"
          stroke="#482f21"
          fill="none"
          strokeWidth="3"
        />
      )}
      {kind === "blue" && (
        <path
          d="M-10 -2L0 5 10 -2 M-10 6L0 13 10 6"
          stroke="#16488d"
          strokeWidth="3"
          fill="none"
        />
      )}
      <ellipse cx="-5" cy="-2" rx="3" ry="5" fill="#ffffff70" />
    </svg>
  );
}

function startRunning(field) {
  const runners = Array.from(field.children, (node, i) => ({
    node,
    x: ((i % 3) + 0.5) / 3,
    y: (Math.floor(i / 3) + 0.5) / 2,
    angle: Math.random() * Math.PI * 2,
    turnAt: 0,
    speed: 0,
  }));
  let frame;
  let last = performance.now();
  function move(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const width = Math.max(1, field.clientWidth - 48);
    const height = Math.max(1, field.clientHeight - 48);
    for (const bug of runners) {
      if (bug.node.disabled) continue;
      if (now >= bug.turnAt) {
        bug.angle += (Math.random() - 0.5) * 2.4;
        bug.speed = (95 + Math.random() * 65) * (width < 420 ? 0.75 : 1);
        bug.turnAt = now + 550 + Math.random() * 1000;
      }
      const step = dt * bug.speed;
      bug.x += (Math.cos(bug.angle) * step) / width;
      bug.y += (Math.sin(bug.angle) * step) / height;
      if (bug.x < 0 || bug.x > 1) bug.angle = Math.PI - bug.angle;
      if (bug.y < 0 || bug.y > 1) bug.angle = -bug.angle;
      bug.x = Math.min(1, Math.max(0, bug.x));
      bug.y = Math.min(1, Math.max(0, bug.y));
      bug.node.style.transform = `translate(${bug.x * width}px, ${bug.y * height}px)`;
      bug.node.firstElementChild.style.rotate = `${bug.angle + Math.PI / 2}rad`;
    }
    frame = requestAnimationFrame(move);
  }
  frame = requestAnimationFrame(move);
  return () => cancelAnimationFrame(frame);
}

export default function BugCaptcha({ title, onSuccess }) {
  const dialog = useRef(null);
  const field = useRef(null);
  const [hits, setHits] = useState([]);
  const remaining = bugs.length - hits.length;

  useEffect(() => {
    dialog.current.showModal();
    return startRunning(field.current);
  }, []);

  useEffect(() => {
    if (remaining) return;
    const timer = setTimeout(onSuccess, 600);
    return () => clearTimeout(timer);
  }, [remaining, onSuccess]);

  function squash(index) {
    setHits((prev) => (prev.includes(index) ? prev : [...prev, index]));
  }

  return (
    <dialog
      ref={dialog}
      className="bug-game"
      aria-labelledby="bug-title"
      onCancel={(event) => event.preventDefault()}
    >
      <div className="bug-heading">
        <h2 id="bug-title">{title}</h2>
        <strong role="status">
          {remaining ? `Осталось ${remaining}` : "Готово!"}
        </strong>
      </div>
      <div className="bug-field" ref={field}>
        {bugs.map((kind, i) => (
          <button
            key={i}
            className={kind}
            aria-label={`Жук ${i + 1}`}
            disabled={hits.includes(i)}
            onPointerDown={(event) => {
              if (event.button === 0) squash(i);
            }}
            onClick={(event) => {
              if (event.detail === 0) squash(i);
            }}
          >
            <Beetle kind={kind} />
          </button>
        ))}
      </div>
    </dialog>
  );
}
