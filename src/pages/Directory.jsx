import { useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { request } from "../api";
import { sections, fields, relations, label, date } from "../catalog";
import Editor from "../components/Editor";

export default function Directory({ page, data, open, busy, setBusy, reload }) {
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const columns = Object.keys(fields[page]);

  async function change(id, method, body) {
    setBusy(true);
    setError("");
    try {
      await request(id ? page + "/" + id : page, method, body);
      setEditing(null);
      await reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function display(key, value) {
    if (relations[key]) return label(data, key, value);
    return key === "lesson_date" ? date(value) : value;
  }
  return (
    <>
      <div className="heading">
        <h1>Справочники</h1>
      </div>
      <div className="tabs">
        {Object.entries(sections).map(([key, title]) => (
          <button
            key={key}
            disabled={busy}
            aria-pressed={key === page}
            onClick={() => open(key)}
          >
            {title}
          </button>
        ))}
      </div>
      <section>
        <div className="summary">
          <h2>{sections[page]}</h2>
          <button
            className="primary"
            disabled={busy}
            onClick={() => {
              setError("");
              setEditing({});
            }}
          >
            <Plus />
            Добавить
          </button>
        </div>
        {editing ? (
          <Editor
            row={editing}
            page={page}
            data={data}
            busy={busy}
            error={error}
            close={() => {
              setEditing(null);
              setError("");
            }}
            save={change}
          />
        ) : (
          error && <p role="alert">{error}</p>
        )}
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>№</th>
                {columns.map((key) => (
                  <th key={key}>{fields[page][key]}</th>
                ))}
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {data[page].map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  {columns.map((key) => (
                    <td key={key}>{display(key, row[key])}</td>
                  ))}
                  <td className="actions">
                    <button
                      disabled={busy}
                      aria-label="Изменить"
                      onClick={() => {
                        setError("");
                        setEditing(row);
                      }}
                    >
                      <Pencil />
                    </button>
                    <button
                      disabled={busy}
                      aria-label="Удалить"
                      onClick={() => {
                        if (
                          confirm(
                            "Удалить запись №" +
                              row.id +
                              "? Связанные данные могут быть удалены.",
                          )
                        )
                          change(row.id, "DELETE");
                      }}
                    >
                      <Trash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data[page].length && <p>Записей пока нет.</p>}
      </section>
    </>
  );
}
