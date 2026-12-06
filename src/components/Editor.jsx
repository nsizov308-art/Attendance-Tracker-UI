import { useRef, useEffect } from "react";
import { fields, relations, sections, label } from "../catalog";
const limits = { course: 6, planned_lessons: 32767 };

export default function Editor({ row, page, data, busy, error, close, save }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  function submit(event) {
    event.preventDefault();
    const body = {};
    for (const [key, value] of new FormData(event.currentTarget)) {
      body[key] = relations[key] || limits[key] ? Number(value) : value.trim();
    }
    save(row.id, row.id ? "PUT" : "POST", body);
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <h2>{row.id ? "Изменить запись" : "Новая запись"}</h2>
        {Object.entries(fields[page]).map(([key, title]) => {
          const source = relations[key];
          const props = {
            required: true,
            name: key,
            defaultValue: row[key] ?? "",
            disabled: busy,
          };
          return (
            <label key={key}>
              {title}
              {source ? (
                <select {...props}>
                  <option value="">
                    {data[source].length
                      ? "Выберите значение"
                      : "Заполните раздел «" + sections[source] + "»"}
                  </option>
                  {data[source].map((item) => (
                    <option key={item.id} value={item.id}>
                      {label(data, key, item.id)}
                    </option>
                  ))}
                </select>
              ) : limits[key] ? (
                <input {...props} type="number" min="1" max={limits[key]} />
              ) : (
                <input
                  {...props}
                  type={key === "lesson_date" ? "date" : "text"}
                />
              )}
            </label>
          );
        })}
        {error && <div role="alert">{error}</div>}
        <div>
          <button className="primary" disabled={busy}>
            Сохранить
          </button>{" "}
          <button type="button" disabled={busy} onClick={close}>
            Отмена
          </button>
        </div>
      </form>
    </dialog>
  );
}
