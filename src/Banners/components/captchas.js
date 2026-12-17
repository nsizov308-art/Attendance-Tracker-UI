// Для нового задания добавьте объект с подсказками и функцией проверки.
export const captchas = [
  { type: "bugs", question: "Задавите всех жуков" },
  { type: "bear", question: "Накормите мишку" },
  { type: "photos", question: "Выберите лучшего преподавателя" },
  {
    type: "hello-world",
    question: "Чтобы продолжить, выведите «Hello World» в консоль на C#.",
    placeholder: "Введите команду на C#",
    error: "Проверьте команду Console.WriteLine, кавычки и точку с запятой.",
    check: (answer) =>
      /^(?:System\s*\.\s*)?Console\s*\.\s*Write(?:Line)?\s*\(\s*"Hello,? [Ww]orld!?"\s*\)\s*;$/.test(answer),
  },
];
