// Названия разделов и полей для общей формы справочников.
export const sections = {
  lessons: "Занятия",
  groups: "Группы",
  students: "Студенты",
  teachers: "Преподаватели",
  disciplines: "Дисциплины",
  "teaching-loads": "Учебная нагрузка",
  "attendance-statuses": "Статусы",
};
export const fields = {
  lessons: { lesson_date: "Дата", teaching_load_id: "Учебная нагрузка" },
  groups: {
    name: "Название",
    faculty: "Факультет",
    direction: "Направление",
    course: "Курс",
  },
  students: {
    last_name: "Фамилия",
    first_name: "Имя",
    group_id: "Группа",
    record_book_no: "Зачётная книжка",
  },
  teachers: { last_name: "Фамилия", first_name: "Имя", job_title: "Должность" },
  disciplines: { name: "Название" },
  "teaching-loads": {
    group_id: "Группа",
    discipline_id: "Дисциплина",
    teacher_id: "Преподаватель",
    planned_lessons: "План занятий",
  },
  "attendance-statuses": { name: "Название" },
};
export const relations = {
  group_id: "groups",
  teacher_id: "teachers",
  discipline_id: "disciplines",
  teaching_load_id: "teaching-loads",
};
export function date(value) {
  return value.slice(0, 10).split("-").reverse().join(".");
}
export function label(data, field, id) {
  const row = data[relations[field]].find((item) => item.id === id);
  if (!row) return "—";
  if (field === "teacher_id") return row.last_name + " " + row.first_name;
  if (field === "teaching_load_id")
    return ["group_id", "discipline_id", "teacher_id"]
      .map((key) => label(data, key, row[key]))
      .join(" · ");
  return row.name;
}
