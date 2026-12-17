import { useEffect, useState } from "react";
import { AlarmClock, BadgeCheck, BookX, FileCheck2 } from "lucide-react";
import "./AttendanceFeed.css";

const subjects = [
  "Администрирование информационных систем",
  "Инфокоммуникационные системы и сети",
  "Информационная безопасность компьютерных систем и сетей",
  "Корпоративные информационные системы",
  "Методы и средства защиты данных",
  "Общая физическая подготовка",
  "Объектно-ориентированная методология разработки программных продуктов",
  "Основы теории управления в информационных системах",
  "Постановка эксперимента",
  "Системы и сети хранения данных",
  "Техническая защита информации",
  "Управление данными",
];

const students = [
  "Илья Миронов",
  "Анна Белова",
  "Артём Серов",
  "Вера Зорина",
  "Максим Лавров",
  "Алиса Туманова",
  "Егор Лисицын",
  "Полина Котова",
  "Данил Ветров",
  "Дарья Власова",
  "Роман Дубов",
  "Ксения Громова",
  "Никита Волков",
  "Софья Орлова",
  "Тимур Осипов",
  "Елена Жукова",
  "Павел Яшин",
  "Злата Крылова",
  "Кирилл Демин",
  "Таисия Гурова",
];

const marks = [
  { label: "Н · Пропуск", color: "red", icon: BookX },
  { label: "Опоздание", color: "gold", icon: AlarmClock },
  { label: "Уважительная причина", color: "blue", icon: FileCheck2 },
  { label: "Присутствие", color: "mint", icon: BadgeCheck },
];

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function nextFeed(rows) {
  const student = pick(
    students.filter((name) => !rows.some((row) => row.student === name)),
  );
  const entry = { student, subject: pick(subjects), mark: pick(marks) };
  return [entry, ...rows.slice(0, 13)];
}

function initialFeed() {
  let rows = [];
  for (let i = 0; i < 14; i++) rows = nextFeed(rows);
  return rows;
}

export default function AttendanceFeed() {
  const [rows, setRows] = useState(initialFeed);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setRows(nextFeed);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <aside className="attendance-feed" aria-label="Лента отметок">
      <strong className="feed-heading">Отметки</strong>
      <div className="feed-window">
        <div className="feed-rows" key={rows[0].student}>
          {rows.map(({ student, subject, mark }) => (
            <div className="feed-entry" key={student} data-color={mark.color}>
              <div>
                <mark.icon />
                {mark.label}
              </div>
              <strong>{student}</strong>
              <div>{subject}</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
