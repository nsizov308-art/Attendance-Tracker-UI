import { useState } from "react";
import { CalendarDays, UsersRound, GraduationCap } from "lucide-react";
import { date, label } from "../catalog";
import Roster from "../components/Roster";

export default function Journal({ data, open, busy, setBusy }) {
  const loads = data["teaching-loads"];
  const [group, setGroup] = useState(
    loads.find((x) => x.id === data.lessons[0]?.teaching_load_id)?.group_id ??
      data.groups[0]?.id,
  );
  const [selected, setSelected] = useState(null);
  const groupLoads = loads.filter((x) => x.group_id === group);
  function loadFor(lesson) {
    return groupLoads.find((x) => x.id === lesson.teaching_load_id);
  }
  const lessons = data.lessons
    .filter(loadFor)
    .sort((a, b) => b.lesson_date.localeCompare(a.lesson_date));
  const lesson = lessons.find((x) => x.id === selected) ?? lessons[0];
  const students = data.students
    .filter((x) => x.group_id === group)
    .sort((a, b) => a.last_name.localeCompare(b.last_name, "ru"));

  return (
    <>
      <div className="heading">
        <h1>Журнал посещаемости</h1>
        <button disabled={busy} onClick={() => open("lessons")}>
          <CalendarDays /> Все занятия
        </button>
      </div>
      <section className="filters">
        <label>
          <span>
            <UsersRound /> Группа
          </span>
          <select
            disabled={busy || !group}
            value={group ?? ""}
            onChange={(e) => setGroup(Number(e.target.value))}
          >
            {data.groups.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            <CalendarDays /> Занятие
          </span>
          <select
            disabled={busy || !lesson}
            value={lesson?.id ?? ""}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            {lessons.map((x) => (
              <option key={x.id} value={x.id}>
                {date(x.lesson_date)} ·{" "}
                {label(data, "discipline_id", loadFor(x).discipline_id)} · №
                {x.id}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span>
            <GraduationCap /> Преподаватель
          </span>
          <b>
            {lesson
              ? label(data, "teacher_id", loadFor(lesson).teacher_id)
              : "—"}
          </b>
        </div>
      </section>
      {!group ? (
        <p>Сначала добавьте группу в справочниках.</p>
      ) : !lesson ? (
        <p>У группы пока нет занятий.</p>
      ) : !students.length ? (
        <p>Добавьте студентов в группу через справочники.</p>
      ) : !data["attendance-statuses"].length ? (
        <p>Добавьте статусы посещаемости в справочниках.</p>
      ) : (
        <Roster
          key={lesson.id}
          lessonId={lesson.id}
          students={students}
          statuses={data["attendance-statuses"]}
          busy={busy}
          setBusy={setBusy}
        />
      )}
    </>
  );
}
