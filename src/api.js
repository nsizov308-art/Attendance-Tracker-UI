const base = import.meta.env.VITE_API_URL;

export async function request(path, method = "GET", data) {
  if (!base) throw new Error("Укажите VITE_API_URL в .env и перезапустите Vite.");

  const response = await fetch(base + "/" + path, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(90000),
  });
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Ошибка сервера");
  return result;
}

export async function list(resource, filters = {}) {
  const items = [];
  while (true) {
    const query = new URLSearchParams({
      ...filters,
      limit: 200,
      offset: items.length,
    });
    const page = await request(resource + "?" + query);
    items.push(...page);
    if (page.length < 200) return items;
  }
}
