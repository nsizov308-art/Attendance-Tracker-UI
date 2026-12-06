import { useState, useEffect } from "react";
import { CloudCheck } from "lucide-react";
import { list, request } from "../api";

const colors = {
  Присутствовал: "green",
  Отсутствовал: "red",
  Опоздал: "amber",
  "Уважительная причина": "blue",
};
export default function Roster({
  lessonId,
  students,
  statuses,
  busy,
  setBusy,
}) {
  const [marks, setMarks] = useState(null);
  const [error, setError] = useState("");
  async function load() {
    setError("");
    try {
      const rows = await list("attendance", { lesson_id: lessonId });
      setMarks(Object.fromEntries(rows.map((row) => [row.student_id, row])));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [lessonId]);

  async function save(studentId, statusId) {
    const previous = marks[studentId];
    const path = previous ? "attendance/" + previous.id : "attendance";
    const body = {
      student_id: studentId,
      lesson_id: lessonId,
      status_id: statusId,
    };
    setBusy(true);
    try {
      const saved = statusId
        ? await request(path, previous ? "PUT" : "POST", body)
        : await request(path, "DELETE");
      setMarks({ ...marks, [studentId]: saved });
    } catch (e) {
      setError("Не удалось подтвердить сохранение. " + e.message);
    } finally {
      setBusy(false);
    }
  }
  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <button
          onClick={() => {
            setMarks(null);
            load();
          }}
        >
          Обновить список
        </button>
      </p>
    );
  if (!marks) return <p>Загружаем отметки…</p>;
  const count = students.filter((s) => marks[s.id]).length;

  return (
    <section>
      <div className="summary">
        <h2>Список студентов</h2>
        <span>
          Отмечено {count} из {students.length}
          <progress value={count} max={students.length} />
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th className="number">№</th>
            <th>Студент</th>
            <th className="book">Зачётная книжка</th>
            <th>Посещаемость</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, i) => {
            const name = student.last_name + " " + student.first_name;
            const status = statuses.find(
              (x) => x.id === marks[student.id]?.status_id,
            );
            return (
              <tr key={student.id}>
                <td className="number">{i + 1}</td>
                <td>
                  <strong>{name}</strong>
                  <small>{student.record_book_no}</small>
                </td>
                <td className="book">{student.record_book_no}</td>
                <td>
                  <select
                    className={"mark " + (colors[status?.name] ?? "")}
                    aria-label={name}
                    disabled={busy}
                    value={status?.id ?? ""}
                    onChange={(e) => save(student.id, Number(e.target.value))}
                  >
                    <option value="">Без отметки</option>
                    {statuses.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <footer role="status">
        <CloudCheck />
        {busy ? "Сохраняем…" : "Отметки сохраняются автоматически"}
      </footer>
    </section>
  );
}
