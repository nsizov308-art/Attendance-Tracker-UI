import { useEffect, useRef, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import "./PhotoCaptcha.css";

const photos = import.meta.glob("../assets/teachers/*.webp", {
  eager: true,
  import: "default",
});
const answer = photos["../assets/teachers/9.webp"];
const requiredPhotos = [answer, photos["../assets/teachers/2.webp"]];

function makeGrid() {
  const options = Object.values(photos).filter((url) => !requiredPhotos.includes(url));
  const grid = [...requiredPhotos];
  while (grid.length < 9 && options.length) {
    const index = Math.floor(Math.random() * options.length);
    grid.push(options.splice(index, 1)[0]);
  }
  for (let i = grid.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [grid[i], grid[j]] = [grid[j], grid[i]];
  }
  return grid;
}

export default function PhotoCaptcha({ title, onSuccess }) {
  const dialog = useRef(null);
  const [grid, setGrid] = useState(makeGrid);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function check() {
    if (selected === answer) onSuccess();
    else setError(true);
  }

  return (
    <dialog
      className="photo-captcha"
      ref={dialog}
      aria-labelledby="photo-title"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="photo-title">{title}</h2>
      <div className="photo-grid">
        {grid.map((url, index) => (
          <button
            key={url}
            aria-label={`Фотография ${index + 1}`}
            aria-pressed={selected === url}
            onClick={() => {
              setSelected(url === selected ? null : url);
              setError(false);
            }}
          >
            <img src={url} alt="" draggable={false} />
            {selected === url && <Check />}
          </button>
        ))}
      </div>
      {error && <div role="alert">Попробуйте выбрать другую фотографию.</div>}
      <div className="photo-actions">
        <button
          aria-label="Обновить фотографии"
          onClick={() => {
            setGrid(makeGrid());
            setSelected(null);
            setError(false);
          }}
        >
          <RefreshCw />
        </button>
        <button disabled={!selected} onClick={check}>Проверить</button>
      </div>
    </dialog>
  );
}
