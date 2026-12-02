// Client behaviour: theme toggle, mobile filter drawer, filter controls and debounced search.
// Everything else is server-rendered HTML; state lives in the URL query.

const SEARCH_DEBOUNCE_MS = 220;
const FOCUS_KEY = "book-search-focus";
const THEME_KEY = "theme";
type Theme = "light" | "dark" | "system";

const SELECTED = ["bg-card", "dark:bg-card-dark", "text-black", "dark:text-white"];
const UNSELECTED = ["text-muted", "hover:text-black", "dark:hover:text-white"];

const isTheme = (value: string | null): value is Theme =>
  value === "light" || value === "dark" || value === "system";

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && systemDark));
}

function paintToggle(theme: Theme) {
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-theme]")) {
    const on = button.dataset.theme === theme;
    button.setAttribute("aria-pressed", String(on));
    button.classList.remove(...(on ? UNSELECTED : SELECTED));
    button.classList.add(...(on ? SELECTED : UNSELECTED));
  }
}

paintToggle(readTheme());
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (readTheme() === "system") applyTheme("system");
});

/** Full-document navigation with one query param changed (page resets). */
function setParam(key: string, value: string | undefined) {
  const params = new URLSearchParams(location.search);
  params.delete("page");
  if (value) params.set(key, value);
  else params.delete(key);
  const query = params.toString();
  location.replace(query ? `${location.pathname}?${query}` : location.pathname);
}

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const themeButton = target.closest<HTMLButtonElement>("[data-theme]");
  if (themeButton) {
    const theme = themeButton.dataset.theme as Theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
    applyTheme(theme);
    paintToggle(theme);
    return;
  }
  const dialog = document.querySelector<HTMLDialogElement>("[data-filters-dialog]");
  if (target.closest("[data-open-filters]")) dialog?.showModal();
  else if (target.closest("[data-close-filters]")) dialog?.close();
  else if (dialog && (target === dialog || (dialog.contains(target) && target.closest("a[href]")))) dialog.close();
});

document.addEventListener("input", (event) => {
  const input = event.target as HTMLInputElement;
  if (input.type !== "range") return;
  const readouts: string[] = JSON.parse(input.dataset.readouts ?? "[]");
  const readout = document.getElementById(`${input.id}-readout`);
  if (readout) readout.textContent = readouts[Number(input.value)] ?? "";
});

document.addEventListener("change", (event) => {
  const input = event.target as HTMLInputElement | HTMLSelectElement;
  if (input instanceof HTMLInputElement && input.type === "range") {
    const values = (input.dataset.values ?? "").split(",").map(Number);
    const next = values[Number(input.value)] ?? Number(input.dataset.clear);
    setParam(input.dataset.param!, next === Number(input.dataset.clear) ? undefined : String(next));
  } else if (input instanceof HTMLSelectElement && input.dataset.param) {
    setParam(input.dataset.param, input.value || undefined);
  } else if (input instanceof HTMLInputElement && input.dataset.list) {
    setParam("list", input.checked ? input.dataset.list : undefined);
  }
});

// Search: navigate shortly after typing stops, and put the caret back after the reload.
const form = document.querySelector<HTMLFormElement>("[data-search-form]");
const field = form?.querySelector<HTMLInputElement>("input[name=search]");
if (form && field) {
  let timer: ReturnType<typeof setTimeout>;
  const pending = () => {
    form.dataset.filtering = "";
    form.setAttribute("aria-busy", "true");
    form.querySelector("[data-search-icon]")?.setAttribute("hidden", "");
    form.querySelector("[data-search-spinner]")?.removeAttribute("hidden");
  };
  const go = (value: string, replace: boolean) => {
    const params = new URLSearchParams(location.search);
    params.delete("page");
    if (value) params.set("search", value);
    else params.delete("search");
    const query = params.toString();
    const href = query ? `/?${query}` : "/";
    if (replace && location.pathname === "/") location.replace(href);
    else location.assign(href);
  };
  field.addEventListener("input", () => {
    clearTimeout(timer);
    const value = field.value.trim();
    timer = setTimeout(() => {
      pending();
      try {
        sessionStorage.setItem(FOCUS_KEY, "1");
      } catch {}
      go(value, true);
    }, SEARCH_DEBOUNCE_MS);
  });
  form.querySelector("[data-clear-search]")?.addEventListener("click", () => {
    clearTimeout(timer);
    pending();
    go("", false);
  });
  try {
    if (sessionStorage.getItem(FOCUS_KEY)) {
      sessionStorage.removeItem(FOCUS_KEY);
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }
  } catch {}
}
