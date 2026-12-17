import { useEffect, useRef, useState } from "react";
import "./Aquarium.css";

const fish = [
  {
    name: "Пучина",
    home: "посёлок Артем",
    color: "#ff812f",
    lines: [
      "Ох как же я обожаю devops",
      "Перепрыгивание switch case мое любимое",
      "Я знаю столько языков программирования, например язык фактов",
    ],
  },
  {
    name: "Искра",
    home: "Коралловое море",
    color: "#ffce35",
    lines: [
      "А можно пересдать заплыв?",
      "Я на паре, просто за кораллом!",
      "Кто съел мой завтрак?",
    ],
  },
  {
    name: "Байт",
    home: "бухта Золотой Рог",
    color: "#64d7ff",
    lines: [
      "Пинг хороший, а я всё равно плыву.",
      "Буль-буль, приём!",
      "У нас тут утечка памяти!",
    ],
  },
  {
    name: "Карамель",
    home: "розовая лагуна",
    color: "#ff789c",
    lines: [
      "Скоро перемена?",
      "Я сегодня без опозданий!",
      "Мой конспект размок…",
    ],
  },
];

function Fish({ index }) {
  return (
    <svg viewBox="0 0 100 66" aria-hidden="true">
      <g
        fill="currentColor"
        stroke="#103b51"
        strokeWidth="2.4"
        strokeLinejoin="round"
      >
        <path
          className="fish-tail"
          d="M31 33Q17 16 4 16Q0 32 5 51Q19 50 31 33Z"
        />
        <path d="M36 21Q37 6 62 4L72 18M42 47L60 62L69 48" />
        <path d="M21 33C43 -3 87 9 96 33C85 58 45 68 21 33Z" />
      </g>
      <path d="M29 36Q60 55 94 34Q66 73 29 36" fill="#fff" opacity=".48" />
      {index === 0 && (
        <path
          d="M41 18Q34 34 44 49M64 13Q54 34 65 54"
          fill="none"
          stroke="#fff9de"
          strokeWidth="8"
        />
      )}
      {index === 1 && (
        <path d="M35 21L50 42 46 16M54 14L67 38 65 13" fill="#3c354a" />
      )}
      {index === 2 && (
        <path d="M23 33Q51 15 79 25Q54 27 35 42Z" fill="#2461be" />
      )}
      {index === 3 && (
        <path
          d="M38 30h1M49 22h1M61 29h1M67 40h1"
          stroke="#fff4e8"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      <path
        d="M57 37Q39 34 39 44Q51 50 57 37Z"
        fill="currentColor"
        stroke="#14384c"
        strokeWidth="1.6"
      />
      <circle cx="78" cy="27" r="8" fill="white" />
      <circle cx="80" cy="27" r="5.6" fill="#102b45" />
      <circle cx="82" cy="25" r="1.9" fill="white" />
      <path
        d="M84 37Q88 41 93 37"
        stroke="#102b45"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  );
}

function Swimmer({ item, index, line, jumping, active, onInspect }) {
  const node = useRef(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const element = node.current;
    let frame;
    let last = performance.now();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    function swim(now) {
      if (!active && !reduced)
        elapsed.current += Math.min(now - last, 60) / 1000;
      last = now;
      const t = elapsed.current;
      const phase = t * (0.48 + index * 0.06) + index * 2.2;
      const x = 50 + 34 * Math.sin(phase);
      const y = 33 + index * 15 + Math.sin(t * 1.6 + index) * 4;
      element.style.setProperty("--x", x + "%");
      element.style.setProperty("--y", y + "%");
      const direction = Math.cos(phase);
      const width = Math.min(1, 0.6 + Math.abs(direction) * 2);
      element.style.setProperty("--facing", direction < 0 ? -width : width);
      if (!reduced && !active) frame = requestAnimationFrame(swim);
    }
    swim(last);
    return () => cancelAnimationFrame(frame);
  }, [active, index]);

  return (
    <div
      ref={node}
      className="swimmer"
      data-jump={jumping}
      data-active={active}
    >
      <button
        style={{ color: item.color }}
        aria-label={item.name + ", " + item.home}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onInspect(index);
        }}
        onPointerLeave={() => onInspect(null)}
        onFocus={() => onInspect(index)}
        onBlur={() => onInspect(null)}
        onClick={() => onInspect(index)}
      >
        <Fish index={index} />
      </button>
      {(active || (line && !jumping)) && (
        <div className="fish-bubble">
          {active ? (
            <>
              <b>{item.name}</b>Живёт: {item.home}
            </>
          ) : (
            line
          )}
        </div>
      )}
    </div>
  );
}

export default function Aquarium() {
  const [active, setActive] = useState(null);
  const [turn, setTurn] = useState(0);
  const [jump, setJump] = useState(null);
  useEffect(() => {
    const talk = setInterval(() => setTurn((n) => n + 1), 4400);
    let landing;
    let next = 0;
    const tricks = setInterval(() => {
      setJump(next);
      next = (next + 1) % fish.length;
      landing = setTimeout(() => setJump(null), 2400);
    }, 30000);
    return () => {
      clearInterval(talk);
      clearInterval(tricks);
      clearTimeout(landing);
    };
  }, []);

  return (
    <aside className="aquarium" aria-label="Аквариум">
      <div className="tank-water" />
      <div className="tank-air" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37 + 8) % 97) + "%",
              animationDelay: -i * 1.7 + "s",
            }}
          />
        ))}
      </div>
      {fish.map((item, index) => (
        <Swimmer
          key={item.name}
          item={item}
          index={index}
          active={active === index}
          onInspect={setActive}
          jumping={jump === index && active === null}
          line={
            active === null && turn % fish.length === index
              ? item.lines[Math.floor(turn / fish.length) % item.lines.length]
              : null
          }
        />
      ))}
    </aside>
  );
}
