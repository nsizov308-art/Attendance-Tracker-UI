import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Coins, X } from "lucide-react";
import "./Support.css";

const amounts = [
  { title: "100 рублей", pieces: 50 },
  { title: "500 рублей", pieces: 140 },
  { title: "10 000 рублей", pieces: 360 },
  { title: "Ничего", pieces: 0 },
];

function celebrate(container, count) {
  const colors = [
    "#ff4078",
    "#ffc400",
    "#14e8b3",
    "#528cff",
    "#cc5cff",
    "#ff802b",
  ];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("i");
    const side = i % 2 ? 1 : -1;
    piece.style.left = side === 1 ? "0" : "100%";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    container.append(piece);

    const distance = side * (18 + Math.random() * 76);
    const height = 28 + Math.random() * 55;
    const spin = Math.random() * 1080;
    const frames = Array.from({ length: 25 }, (_, step) => {
      const t = step / 24;
      const x = distance * t;
      const y = 65 - 4 * height * t * (1 - t) + 52 * t * t;
      return {
        transform: `translate(${x}vw, ${y}vh) rotate(${spin * t}deg) rotateX(${t * 950}deg)`,
      };
    });
    const animation = piece.animate(still ? [frames[12], frames[12]] : frames, {
      duration: still ? 700 : 1700 + Math.random() * 1100,
      delay: Math.random() * 350,
    });
    animation.onfinish = () => piece.remove();
  }
}

export default function Support() {
  const [nav, setNav] = useState(null);
  const [crashed, setCrashed] = useState(false);
  const dialog = useRef(null);
  const confetti = useRef(null);

  useEffect(() => {
    setNav(document.querySelector("#root > header > nav"));
  }, []);

  useEffect(() => {
    if (!crashed) return;
    const timer = setTimeout(() => window.location.reload(), 6000);
    return () => clearTimeout(timer);
  }, [crashed]);

  function choose(pieces) {
    if (!pieces) {
      setCrashed(true);
      return;
    }
    dialog.current.close();
    celebrate(confetti.current, pieces);
  }

  return (
    <>
      {nav &&
        createPortal(
          <button
            className="support-button"
            onClick={() => dialog.current.showModal()}
          >
            <Coins /> Поддержите монеткой
          </button>,
          nav,
        )}
      <dialog
        ref={dialog}
        className={crashed ? "support-crash" : "support-dialog"}
        aria-labelledby="support-title"
        onClose={() => setCrashed(false)}
      >
        {crashed ? (
          <h2 id="support-title">Зачем ты это сделал...</h2>
        ) : (
          <>
            <button
              className="support-close"
              aria-label="Закрыть"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
            <h2 id="support-title">сколько предложите?</h2>
            <div className="support-options">
              {amounts.map(({ title, pieces }) => (
                <button key={title} onClick={() => choose(pieces)}>
                  {title}
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
      <div className="support-confetti" ref={confetti} aria-hidden="true" />
    </>
  );
}
