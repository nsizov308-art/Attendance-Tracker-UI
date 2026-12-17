import { useEffect, useState } from "react";
import { NotebookTabs } from "lucide-react";
import { list } from "./api";
import { sections } from "./catalog";
import Journal from "./pages/Journal";
import Directory from "./pages/Directory";

export default function App() {
  const [page, setPage] = useState("journal");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setError("");
    try {
      const entries = await Promise.all(
        Object.keys(sections).map(async (key) => [key, await list(key)]),
      );
      setData(Object.fromEntries(entries));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);

  return (
    <>
      {Object.values(import.meta.glob("./Banners/index.js", { eager: true })).map(({ Banners }) => <Banners key="banners" page={page} />)}
      <header>
        <nav>
          <strong>
            <NotebookTabs /> Посещаемость
          </strong>
          <button
            disabled={busy}
            aria-pressed={page === "journal"}
            onClick={() => setPage("journal")}
          >
            Журнал
          </button>
          <button
            disabled={busy}
            aria-pressed={page !== "journal"}
            onClick={() => setPage("lessons")}
          >
            Справочники
          </button>
        </nav>
      </header>
      <main>
        {error ? (
          <p role="alert">
            Не удалось загрузить данные. {error}{" "}
            <button onClick={load}>Повторить</button>
          </p>
        ) : !data ? (
          <p>Загружаем журнал…</p>
        ) : page === "journal" ? (
          <Journal data={data} busy={busy} setBusy={setBusy} open={setPage} />
        ) : (
          <Directory
            key={page}
            page={page}
            data={data}
            open={setPage}
            busy={busy}
            setBusy={setBusy}
            reload={load}
          />
        )}
      </main>
    </>
  );
}
