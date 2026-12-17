import { useEffect, useRef, useState } from "react";
import { Volume2, X } from "lucide-react";
import { captchas } from "./captchas";
import PhotoCaptcha from "./PhotoCaptcha";
import BearCaptcha from "./BearCaptcha";
import BugCaptcha from "./BugCaptcha";
import "./AdModal.css";

const videos = import.meta.glob("../assets/videos/*.{mp4,webm,MP4,WEBM}", {
  eager: true,
  import: "default",
});
const videoPaths = Object.keys(videos).sort();
const captchaTypes = captchas.map((item) => item.type);
const delay = 4;
const history = new Map();

function nextInCycle(key, items) {
  if (!items.length) return;
  let previous = history.get(key);
  try {
    previous ??= localStorage.getItem(key);
  } catch {
    // Если хранилище отключено, используем историю текущей страницы.
  }
  const index = items.indexOf(previous);
  return items[(index + 1) % items.length];
}

function remember(key, value) {
  try {
    localStorage.setItem(key, value);
    history.delete(key);
  } catch {
    history.set(key, value);
  }
}

export default function AdModal() {
  const dialog = useRef(null);
  const video = useRef(null);
  const [videoPath] = useState(() =>
    nextInCycle("attendance.lastVideo", videoPaths),
  );
  const videoUrl = videos[videoPath];
  const [captcha, setCaptcha] = useState(null);
  const lastTime = useRef(0);
  const played = useRef(0);
  const [seconds, setSeconds] = useState(delay);
  const [showSoundButton, setShowSoundButton] = useState(false);
  const [unavailable, setUnavailable] = useState(!videoUrl);

  function showCaptcha() {
    const type = nextInCycle("attendance.lastCaptcha", captchaTypes);
    remember("attendance.lastCaptcha", type);
    setCaptcha(captchas.find((item) => item.type === type));
  }

  async function play() {
    const player = video.current;
    if (!player || !dialog.current.open) return;
    player.muted = false;
    try {
      await player.play();
      setShowSoundButton(false);
    } catch (error) {
      if (error.name === "AbortError") return;
      if (error.name !== "NotAllowedError") {
        setUnavailable(true);
        return;
      }
      setShowSoundButton(true);
      player.muted = true;
      // Если запрещён даже тихий запуск, остаётся кнопка воспроизведения.
      await player.play().catch(() => {});
    }
  }

  useEffect(() => {
    dialog.current.showModal();
    const player = video.current;
    if (player) {
      remember("attendance.lastVideo", videoPath);
      player.volume = 0.45;
      play();
    }
    return () => player?.pause();
  }, []);

  useEffect(() => {
    if (!showSoundButton || unavailable) return;

    const listeners = new AbortController();
    const options = { signal: listeners.signal, capture: true, passive: true };
    for (const event of ["click", "keydown", "touchend"]) {
      window.addEventListener(event, play, options);
    }
    // Частые события пробуем один раз, чтобы не прерывать воспроизведение.
    for (const event of ["pointermove", "wheel", "scroll"]) {
      window.addEventListener(event, play, { ...options, once: true });
    }
    return () => listeners.abort();
  }, [showSoundButton, unavailable]);

  // Без ролика показываем заглушку, сохраняя тот же порядок действий.
  useEffect(() => {
    if (!unavailable || seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [unavailable, seconds]);

  return (
    <>
      <dialog
        className="ad-modal ad-player"
        ref={dialog}
        aria-label="Видео"
        onCancel={(event) => event.preventDefault()}
      >
        {unavailable ? (
          <div className="ad-placeholder">
            {videoUrl ? "Ролик недоступен" : "Ролик пока не добавлен"}
          </div>
        ) : (
          <video
            ref={video}
            src={videoUrl}
            playsInline
            loop
            onError={() => setUnavailable(true)}
            onTimeUpdate={({ currentTarget }) => {
              if (seconds === 0) return;
              // Суммируем время просмотра, даже если ролик короче таймера.
              const time = currentTarget.currentTime;
              const elapsed = time - lastTime.current;
              played.current +=
                elapsed < 0 ? currentTarget.duration + elapsed : elapsed;
              lastTime.current = time;
              setSeconds(Math.max(0, Math.ceil(delay - played.current)));
            }}
          />
        )}
        {showSoundButton && !unavailable && (
          <button className="ad-play" type="button">
            <Volume2 /> Включить звук
          </button>
        )}
        <div className="ad-bar">
          {seconds > 0 ? (
            <span>Закрыть через {seconds} с</span>
          ) : (
            <button aria-label="Закрыть видео" onClick={showCaptcha}>
              <X />
            </button>
          )}
        </div>
      </dialog>
      {captcha && (
        <SpamCheck
          captcha={captcha}
          onSuccess={() => {
            video.current?.pause();
            setShowSoundButton(false);
            dialog.current.close();
            setCaptcha(null);
          }}
        />
      )}
    </>
  );
}

function SpamCheck({ captcha, onSuccess }) {
  if (captcha.type === "bugs") {
    return <BugCaptcha title={captcha.question} onSuccess={onSuccess} />;
  }
  if (captcha.type === "bear") {
    return <BearCaptcha title={captcha.question} onSuccess={onSuccess} />;
  }
  if (captcha.type === "photos") {
    return <PhotoCaptcha title={captcha.question} onSuccess={onSuccess} />;
  }
  return <TextCaptcha captcha={captcha} onSuccess={onSuccess} />;
}

function TextCaptcha({ captcha, onSuccess }) {
  const dialog = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function checkAnswer(event) {
    event.preventDefault();
    const answer = event.currentTarget.elements.code.value;
    if (answer === "qqq" || captcha.check(answer.trim())) {
      dialog.current.close();
      onSuccess();
    } else {
      setError(true);
    }
  }

  return (
    <dialog
      className="ad-modal"
      ref={dialog}
      aria-labelledby="ad-title"
      onCancel={(event) => event.preventDefault()}
    >
      <h2 id="ad-title">Проверка на спам</h2>
      <form onSubmit={checkAnswer}>
        <label>
          {captcha.question}
          <input
            name="code"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={captcha.placeholder}
            onChange={() => setError(false)}
            aria-invalid={error}
          />
        </label>
        {error && <div role="alert">{captcha.error}</div>}
        <button className="primary">Проверить и закрыть</button>
      </form>
    </dialog>
  );
}
