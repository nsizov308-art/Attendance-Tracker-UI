import { useEffect, useRef, useState } from "react";
import honey from "../assets/bear/honey.svg";
import "./BearCaptcha.css";

export default function BearCaptcha({ title, onSuccess }) {
  const dialog = useRef(null);
  const field = useRef(null);
  const bear = useRef(null);
  const [jar, setJar] = useState(null);
  const [fed, setFed] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (!fed) return;
    const timer = setTimeout(onSuccess, 900);
    return () => clearTimeout(timer);
  }, [fed, onSuccess]);

  function position(event) {
    const area = field.current.getBoundingClientRect();
    const target = bear.current.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    return {
      left: x - area.left,
      top: y - area.top,
      overBear: x >= target.left && x <= target.right &&
        y >= target.top && y <= target.bottom,
    };
  }

  function grab(event) {
    if (fed || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setJar(position(event));
  }

  function drop(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    if (position(event).overBear) setFed(true);
    setJar(null);
  }

  return (
    <dialog
      className="bear-game"
      ref={dialog}
      aria-labelledby="bear-title"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="bear-title">{title}</h2>
      <div role="status">
        {fed ? "Мишка сыт!" : "Перетащите банку мёда к мишке и отпустите."}
      </div>
      <div className="bear-field" ref={field}>
        <div
          ref={bear}
          className="bear-face"
          data-open={jar?.overBear || fed}
          data-fed={fed}
        />
        <button
          className="honey-jar"
          aria-label="Банка мёда"
          data-fed={fed}
          style={jar ? { left: jar.left, top: jar.top } : undefined}
          onPointerDown={grab}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              setJar(position(event));
            }
          }}
          onPointerUp={drop}
          onLostPointerCapture={() => setJar(null)}
        >
          <img src={honey} alt="" draggable={false} />
        </button>
      </div>
    </dialog>
  );
}
