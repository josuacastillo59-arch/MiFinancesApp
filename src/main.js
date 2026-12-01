import { getSupabase } from "./supabase.js";

const app = document.querySelector("#app");

if (!app) throw new Error("No se encontró el contenedor principal de Thrift Help.");

const STORAGE_KEY = "thrift-help-state";
const currency = new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short" });
const longDateFormatter = new Intl.DateTimeFormat("es-CR", { weekday: "long", day: "numeric", month: "long" });
const today = new Date();

const categoryDefaults = ["Pases", "Comida", "Gustos", "Educación", "Vivienda", "Transporte", "Salud", "Servicios", "Compras", "Suscripciones", "Deudas", "Ahorro", "Otros"];

const iconPaths = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-6h6v6"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v9a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"/><path d="M16 14h.01"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m15 9 4-4"/><path d="M19 5h-3M19 5v3"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  arrowUp: '<path d="m5 12 7-7 7 7M12 5v14"/>',
  arrowDown: '<path d="m19 12-7 7-7-7M12 19V5"/>',
  mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 11v1a7 7 0 0 1-14 0v-1M12 19v3M8 22h8"/>',
  expenseReceipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h4"/><path d="m15 16-1.5 1.5L12 16"/>',
  incomeWallet: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 17.5v-11Z"/><path d="M4 8h17M16 14h.01"/><path d="M12 11v6M9 14h6"/>',
  transferFlow: '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M9.5 8.5 14.5 13.5M14 7h6M17 4l3 3-3 3M10 17H4M7 14l-3 3 3 3"/>',
  transfer: '<path d="M7 7h13l-3-3M17 17H4l3 3M20 7l-3 3M4 17l3-3"/>',
  chart: '<path d="M4 19V5M4 19h16"/><path d="m7 15 3-4 3 2 5-7"/>',
  settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.76 1.76-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V20h-2.5v-.14a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-1.76-1.76.06-.06A1.7 1.7 0 0 0 8.24 15a1.7 1.7 0 0 0-1.56-1.03H6.5v-2.5h.18A1.7 1.7 0 0 0 8.24 10a1.7 1.7 0 0 0-.34-1.88l-.06-.06L9.6 6.3l.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 12.57 5V4.8h2.5V5a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.76 1.76-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 21 10.89h.2v2.5H21A1.7 1.7 0 0 0 19.4 15Z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5M12 7v5l3 2"/>',
  tag: '<path d="M20 13 13 20 3 10V3h7l10 10Z"/><circle cx="7" cy="7" r="1"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
  edit: '<path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z"/><path d="m13 6 4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M20.5 15.7A8.5 8.5 0 0 1 8.3 3.5 8.5 8.5 0 1 0 20.5 15.7Z"/>',
  spark: '<path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3ZM19 17l.5 2.5L22 20l-2.5.5L19 23l-.5-2.5L16 20l2.5-.5L19 17Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  restaurant: '<path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M16 3v18M16 3c3 1 4 3 4 6h-4"/>',
  transport: '<path d="M5 16V7c0-2 2-3 7-3s7 1 7 3v9M5 16h14M7 20h2M15 20h2M5 11h14M8 16h.01M16 16h.01"/>',
  shopping: '<path d="M5 8h14l-1 12H6L5 8ZM9 8a3 3 0 0 1 6 0"/>',
  bank: '<path d="m3 9 9-5 9 5M5 10v7M9 10v7M15 10v7M19 10v7M3 20h18"/>',
  food: '<path d="M6 3v8M3 3v4a3 3 0 0 0 6 0V3M6 11v10M16 3v18M16 3c3 1 4 3 4 6h-4"/>',
  flag: '<path d="M5 21V4M5 5c5-4 8 4 14 0v9c-6 4-9-4-14 0"/>',
  repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  credit: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
  heart: '<path d="M20.8 8.8c0 5.5-8.8 10.2-8.8 10.2S3.2 14.3 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/>',
  receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3ZM8 8h8M8 12h8M8 16h4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1 .9-1.8 1.2-1.8 2.7M12 17h.01"/>'
};

function icon(name, size = 20, className = "") {
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.spark}</svg>`;
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isoDate(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDate(date);
}

function addMonths(dateString, amount) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setMonth(date.getMonth() + amount);
  return isoDate(date);
}

function formatMoney(amount) {
  return currency.format(Number(amount) || 0).replace("CRC", "₡").replace(/\s+/g, " ");
}

function formatDate(dateString) {
  if (!dateString) return "Sin fecha";
  return dateFormatter.format(new Date(`${dateString}T12:00:00`));
}

function formatLongDate() {
  return longDateFormatter.format(new Date()).replace(/^./, (letter) => letter.toUpperCase());
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

function defaultState() {
  return {
    version: 2,
    profile: { name: "", email: "" },
    settings: { theme: "dark", notifications: false },
    categories: [...categoryDefaults],
    accounts: [],
    transactions: [],
    goals: [],
    recurring: [],
    logs: []
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.version === 2) {
      saved.settings = { ...saved.settings, theme: "dark" };
      return saved;
    }
  } catch (error) {
    console.warn("No se pudo leer el estado local", error);
  }
  return defaultState();
}

let state = loadState();
let currentView = "home";
let transactionFilter = "all";
let setupPrompted = false;
let pendingQuickCapture = false;
let pendingQuickVoice = false;
let speechRecognition = null;
let supabase = null;
let cloudSession = null;
let cloudStatus = "Sin cuenta conectada";
let cloudSyncTimer = null;
let installPrompt = null;
const ANDROID_APK_URL = "https://github.com/josuacastillo59-arch/MiFinancesApp/releases/download/android-latest/app-debug.apk";

function persistLocal() {
  const storageKey = cloudSession ? `${STORAGE_KEY}:${cloudSession.user.id}` : STORAGE_KEY;
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function queueCloudSync() {
  if (!cloudSession) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => pushStateToCloud(), 450);
}

async function pushStateToCloud() {
  if (!cloudSession) return;
  const { error } = await supabase.from("user_state").upsert({
    id: cloudSession.user.id,
    payload: state,
    updated_at: new Date().toISOString()
  }, { onConflict: "id" });
  cloudStatus = error ? "Error de sincronización" : "Sincronizado";
  if (error) console.warn("No se pudo sincronizar con Supabase", error);
}

function persist() {
  persistLocal();
  queueCloudSync();
}

async function pullStateFromCloud() {
  if (!cloudSession) return;
  const { data, error } = await supabase.from("user_state").select("payload").eq("id", cloudSession.user.id).maybeSingle();
  if (error) {
    cloudStatus = "Error de sincronización";
    console.warn("No se pudo leer Supabase", error);
    return;
  }
  if (data?.payload?.version === 2) {
    state = { ...defaultState(), ...data.payload, settings: { ...defaultState().settings, ...data.payload.settings } };
    persistLocal();
  } else {
    const hasLocalData = state.accounts.length || state.transactions.length || state.goals.length || state.recurring.length;
    const importLocalData = hasLocalData && confirm("Esta cuenta de Supabase aún no tiene datos. ¿Quieres guardar aquí los datos locales actuales? Si eliges Cancelar, empezará limpia para evitar mezclar datos de otra persona.");
    if (!importLocalData) state = defaultState();
    persistLocal();
    await pushStateToCloud();
  }
  cloudStatus = "Sincronizado";
  render();
}

async function initCloudSync() {
  try {
    supabase = await getSupabase();
  } catch (error) {
    cloudStatus = "Modo local (sin conexión)";
    console.warn("Supabase no está disponible; se mantiene el modo local", error);
    render();
    return;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    cloudStatus = "Supabase no disponible";
    return;
  }
  cloudSession = data.session;
  cloudStatus = cloudSession ? "Conectando…" : "Sin cuenta conectada";
  if (cloudSession) await pullStateFromCloud();
  supabase.auth.onAuthStateChange((_event, session) => {
    cloudSession = session;
    cloudStatus = session ? "Conectando…" : "Sin cuenta conectada";
    if (session) void pullStateFromCloud();
    else render();
  });
  render();
}

function addLog(action, detail) {
  const now = new Date();
  state.logs.unshift({ id: uid("log"), action, detail, date: isoDate(now), time: now.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" }) });
  state.logs = state.logs.slice(0, 80);
}

function getAccount(id) {
  return state.accounts.find((account) => account.id === id) || state.accounts.find((account) => account.primary) || state.accounts[0];
}

function getPrimaryAccount() {
  return state.accounts.find((account) => account.primary) || state.accounts[0];
}

function totals() {
  return state.transactions.reduce((result, transaction) => {
    if (transaction.kind === "income") result.income += transaction.amount;
    if (transaction.kind === "expense") result.expense += transaction.amount;
    return result;
  }, { income: 0, expense: 0 });
}

function currentBalance() {
  return state.accounts.reduce((total, account) => total + Number(account.balance || 0), 0);
}

function categoryIcon(category) {
  const icons = { Comida: "food", Pases: "transport", Transporte: "transport", Compras: "shopping", Servicios: "phone", Educación: "spark", Vivienda: "bank", Gustos: "spark", Salud: "heart", Ahorro: "target" };
  return icons[category] || "tag";
}

function movementTone(transaction) {
  if (transaction.kind === "income") return "income";
  if (transaction.kind === "transfer") return "transfer";
  return "expense";
}

function movementAmount(transaction) {
  if (transaction.kind === "income") return `+${formatMoney(transaction.amount)}`;
  if (transaction.kind === "transfer") return formatMoney(transaction.amount);
  return `-${formatMoney(transaction.amount)}`;
}

function movementLabel(transaction) {
  if (transaction.kind === "transfer") return `${transaction.description} · ${getAccount(transaction.accountId)?.name || "Cuenta"} → ${getAccount(transaction.toAccountId)?.name || "Cuenta"}`;
  return transaction.description;
}

function progress(goal) {
  return Math.min(100, Math.round((goal.saved / Math.max(goal.target, 1)) * 100));
}

function processRecurring() {
  const todayString = isoDate();
  let changed = false;
  state.recurring.forEach((recurring) => {
    if (!recurring.active) return;
    while (recurring.nextDate <= todayString) {
      const transaction = { id: uid("tx"), kind: "expense", amount: Number(recurring.amount), description: recurring.name, category: recurring.category, accountId: recurring.accountId, date: recurring.nextDate, source: "recurring", status: "confirmed" };
      state.transactions.unshift(transaction);
      const account = getAccount(recurring.accountId);
      if (account) account.balance -= transaction.amount;
      addLog("Pago automático generado", `${recurring.name} · ${formatMoney(transaction.amount)}`);
      recurring.nextDate = addMonths(recurring.nextDate, 1);
      changed = true;
    }
  });
  if (changed) persist();
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  }
}

async function requestNotifications() {
  const nativeQuickCapture = typeof window.ThriftNative?.setQuickCaptureEnabled === "function";
  if (nativeQuickCapture) {
    state.settings.notifications = !state.settings.notifications;
    window.ThriftNative.setQuickCaptureEnabled(state.settings.notifications);
    addLog(state.settings.notifications ? "Acceso nativo desde la cortina activado" : "Acceso nativo desde la cortina desactivado", "Preferencia del teléfono");
    persist();
    updateNotificationToggleUI();
    return;
  }
  if (!("Notification" in window)) {
    alert("Este navegador no permite notificaciones web.");
    return;
  }
  if (state.settings.notifications) {
    state.settings.notifications = false;
    await closeQuickCaptureNotification();
    addLog("Acceso desde la cortina desactivado", "La notificación rápida fue ocultada");
    persist();
    updateNotificationToggleUI();
    return;
  }
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  state.settings.notifications = permission === "granted";
  addLog(permission === "granted" ? "Acceso desde la cortina activado" : "Notificaciones rechazadas", "Preferencia del dispositivo");
  persist();
  updateNotificationToggleUI();
  if (permission === "denied") {
    alert("El permiso está bloqueado. Activa las notificaciones de Thrift Help desde los ajustes del navegador o del teléfono.");
    return;
  }
  if (permission === "granted") showQuickCaptureNotification();
}

async function showNotification(title, options) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(title, options);
    else new Notification(title, options);
  } catch (error) {
    console.warn("No se pudo mostrar la notificación", error);
  }
}

async function closeQuickCaptureNotification() {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    const notifications = registration ? await registration.getNotifications({ tag: "thrift-help-quick-capture" }) : [];
    notifications.forEach((notification) => notification.close());
  } catch (error) {
    console.warn("No se pudo ocultar la notificación rápida", error);
  }
}

function updateNotificationToggleUI() {
  const settingRow = document.querySelector(".setting-row[data-action='request-notifications']");
  const switchElement = settingRow?.querySelector(".switch");
  const statusElement = settingRow?.querySelector("[data-notification-status]");
  switchElement?.classList.toggle("checked", state.settings.notifications);
  if (statusElement) {
    statusElement.textContent = state.settings.notifications
      ? "Listo: toca Anotar gasto en la notificación"
      : ("Notification" in window && Notification.permission === "denied" ? "Permiso bloqueado en este dispositivo" : "Activa una notificación con el botón Anotar gasto");
  }
  const notificationButton = document.querySelector(".notification-button");
  if (state.settings.notifications && notificationButton && !notificationButton.querySelector("i")) {
    notificationButton.insertAdjacentHTML("beforeend", "<i></i>");
  }
  if (!state.settings.notifications) notificationButton?.querySelector("i")?.remove();
}

function isPWAInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function renderInstallCard() {
  if (isPWAInstalled() || window.ThriftNative) return "";
  return `<article class="install-card" data-install-card><span class="install-card-icon">${icon("download", 19)}</span><div><strong>Instalar Thrift Help</strong><p>La PWA mantiene todas las funciones web. Para la cortina nativa descarga la app Android.</p></div><div class="install-card-actions"><button class="subtle-button" data-action="install-pwa">Instalar PWA</button><a class="subtle-button install-apk-link" href="${ANDROID_APK_URL}" target="_blank" rel="noopener">Android nativo</a></div></article>`;
}

function renderNativeDownloadRow() {
  return `<button class="menu-row native-download-row" data-action="download-native"><span class="menu-icon teal">${icon("download", 20)}</span><span><strong>Android nativo</strong><small>Descarga la app con acceso desde la cortina</small></span><span class="install-badge">APK</span></button>`;
}

async function installPWA() {
  if (!installPrompt) {
    alert("En Android, abre el menú del navegador y elige ‘Instalar aplicación’ o ‘Agregar a pantalla de inicio’.");
    return;
  }
  const promptEvent = installPrompt;
  installPrompt = null;
  await promptEvent.prompt();
  await promptEvent.userChoice;
  render();
}

function consumeNativeCaptures() {
  const bridge = window.ThriftNative;
  const account = getPrimaryAccount();
  if (!bridge?.consumeQuickCaptures || !account) return;
  let entries;
  try {
    entries = JSON.parse(bridge.consumeQuickCaptures() || "[]");
  } catch (error) {
    console.warn("No se pudieron leer los gastos capturados desde Android", error);
    return;
  }
  if (!Array.isArray(entries) || !entries.length) return;
  entries.forEach((entry) => {
    const amount = Number(entry.amount) || 0;
    if (!amount) return;
    const transaction = { id: uid("tx"), kind: "expense", amount, description: String(entry.description || "Gasto desde notificación"), category: String(entry.category || "Otros"), accountId: account.id, date: isoDate(), source: "native-notification", status: "confirmed" };
    state.transactions.unshift(transaction);
    account.balance -= amount;
    addLog("Gasto anotado desde la cortina", movementLabel(transaction));
  });
  persist();
  render();
}

function showQuickCaptureNotification() {
  return showNotification("Thrift Help", {
    body: "Acceso rápido para registrar un gasto.",
    icon: "./referencia/thrift-help-app-icon.svg",
    badge: "./referencia/thrift-help-app-icon.svg",
    image: "./referencia/referencia-logo-thrift-help.png",
    tag: "thrift-help-quick-capture",
    requireInteraction: true,
    ongoing: true,
    silent: true,
    renotify: false,
    color: "#2bb88a",
    timestamp: Date.now(),
    data: { url: "./?quickAction=expense" },
    actions: [
      { action: "quick-voice", title: "Dictar gasto" },
      { action: "quick-expense", title: "Anotar gasto" }
    ]
  });
}

function checkUpcomingReminders() {
  if (!state.settings.notifications || !("Notification" in window) || Notification.permission !== "granted") return;
  const todayDate = new Date(`${isoDate()}T12:00:00`);
  const upcoming = state.recurring.find((item) => {
    if (!item.active) return false;
    const dueDate = new Date(`${item.nextDate}T12:00:00`);
    const daysUntil = Math.ceil((dueDate - todayDate) / 86400000);
    return daysUntil >= 0 && daysUntil <= 2;
  });
  if (!upcoming) return;
  const reminderKey = `thrift-help-reminder-${upcoming.id}-${upcoming.nextDate}`;
  if (localStorage.getItem(reminderKey)) return;
  localStorage.setItem(reminderKey, "shown");
  showNotification(`Próximo pago: ${upcoming.name}`, { body: `${formatMoney(upcoming.amount)} · Día ${upcoming.day}`, icon: "./referencia/referencia-logo-thrift-help.png", tag: reminderKey });
}

function renderMovement(transaction) {
  const tone = movementTone(transaction);
  return `<li class="movement-row">
    <span class="movement-icon ${tone}">${icon(categoryIcon(transaction.category), 19)}</span>
    <span class="movement-main"><strong>${escapeHTML(movementLabel(transaction))}</strong><small>${escapeHTML(transaction.category || "Movimiento")} · ${formatDate(transaction.date)}${transaction.source === "recurring" ? " · Automático" : ""}</small></span>
    <strong class="movement-value ${tone}">${movementAmount(transaction)}</strong>
  </li>`;
}

function renderGoal(goal, compact = false) {
  const percentage = progress(goal);
  return `<article class="goal-card ${compact ? "goal-card-compact" : ""}">
    <div class="goal-top"><span class="goal-symbol ${goal.color}">${icon(goal.color === "gold" ? "flag" : "target", 20)}</span><button class="icon-button" data-action="goal-menu" data-id="${goal.id}" aria-label="Opciones de meta">${icon("more", 19)}</button></div>
    <div class="goal-name-row"><strong>${escapeHTML(goal.name)}</strong><span>${percentage}%</span></div>
    <div class="progress-track"><span class="progress-fill ${goal.color}" style="width:${percentage}%"></span></div>
    <div class="goal-values"><span>${formatMoney(goal.saved)}</span><span>de ${formatMoney(goal.target)}</span></div>
    ${compact ? `<button class="subtle-button full-width" data-action="contribute-goal" data-id="${goal.id}">${icon("plus", 16)} Añadir ahorro</button>` : `<div class="goal-actions"><button class="subtle-button" data-action="contribute-goal" data-id="${goal.id}">${icon("plus", 15)} Añadir</button><button class="subtle-button ghost" data-action="contribute-goal" data-id="${goal.id}" data-operation="reduce">Reducir</button></div>`}
  </article>`;
}

function viewMeta() {
  return {
    home: ["Inicio", "Tu dinero, más claro."],
    accounts: ["Cuentas", "Todo lo que tienes, en un solo lugar."],
    transactions: ["Movimientos", "Revisa cada entrada y cada salida."],
    goals: ["Metas", "Ahorra con una dirección clara."],
    more: ["Más", "Ajusta Thrift Help a tu manera."],
    recurring: ["Pagos habituales", "Tus compromisos, bajo control."],
    logs: ["Historial de actividad", "Cada cambio importante queda registrado."],
    categories: ["Categorías", "Organiza tus movimientos como prefieras."],
    settings: ["Ajustes", "Privacidad y preferencias."]
  }[currentView] || ["Thrift Help", "Control de gastos"];
}

function renderLogo() {
  return `<div class="brand-lockup" role="img" aria-label="Thrift Help">
    <svg class="brand-mark" viewBox="0 0 74 74" aria-hidden="true">
      <rect class="brand-mark-bg" x="2" y="2" width="70" height="70" rx="21" />
      <path class="brand-mark-light" d="M19 22h26M32 22v32" />
      <path class="brand-mark-green" d="M50 22v32M63 22v32" />
      <circle class="brand-mark-gold" cx="57" cy="39" r="8" />
    </svg>
    <span class="brand-copy"><strong>Thrift <em>Help</em></strong><small>CONTROL DE GASTOS</small></span>
  </div>`;
}

function renderHeader() {
  const [title, subtitle] = viewMeta();
  return `<header class="topbar">
    <div class="topbar-brand">${renderLogo()}</div>
    <div class="topbar-title"><p class="eyebrow">${escapeHTML(subtitle)}</p><h1>${escapeHTML(title)}</h1></div>
    <div class="topbar-actions"><button class="icon-button notification-button" data-action="request-notifications" aria-label="Mostrar acceso rápido para anotar gastos">${icon("bell", 21)}${state.settings.notifications ? '<i></i>' : ""}</button><button class="quick-add" data-action="quick-expense">${icon("plus", 18)}<span>Agregar</span></button></div>
  </header>`;
}

function renderHome() {
  const totalsData = totals();
  const main = getPrimaryAccount();
  const firstGoal = state.goals[0];
  const recent = [...state.transactions].sort((a, b) => `${b.date}${b.id}`.localeCompare(`${a.date}${a.id}`)).slice(0, 4);
  const greeting = state.profile.name ? `Hola, ${escapeHTML(state.profile.name.split(" ")[0])}` : "Hola, ¿cómo va tu día?";
  const setupCard = !main ? `<article class="setup-card"><span class="setup-icon">${icon("spark", 20)}</span><div><strong>Tu espacio empieza aquí</strong><p>Crea tu cuenta principal para comenzar a registrar lo que entra y sale.</p></div><button class="subtle-button" data-action="create-primary-account">Comenzar</button></article>` : "";
  return `<section class="view home-view">
    <div class="home-intro"><div><p class="eyebrow">${formatLongDate()}</p><h2>${greeting}</h2></div><div class="profile-orb">${state.profile.name ? escapeHTML(state.profile.name.slice(0, 1).toUpperCase()) : icon("user", 19)}</div></div>
    <article class="balance-card">
      <div class="balance-card-top"><span>Balance total</span><button class="balance-eye" data-action="toggle-balance" aria-label="Ocultar balance">${icon("spark", 17)}</button></div>
      <button class="balance-amount" data-balance data-action="edit-balance" type="button" aria-label="Editar balance de la cuenta principal">${formatMoney(currentBalance())}</button>
      <div class="balance-card-bottom"><span>${icon("wallet", 15)} ${escapeHTML(main?.name || "Cuenta principal")}</span><span class="balance-status">Disponible</span></div>
      <div class="balance-glow"></div>
    </article>
    ${setupCard}
    <div class="quick-actions" aria-label="Acciones rápidas">
      <button class="quick-action expense-action" data-action="quick-expense"><span>${icon("expenseReceipt", 20)}</span><strong>Gasto</strong><small>Registrar salida</small></button>
      <button class="quick-action income-action" data-action="quick-income"><span>${icon("incomeWallet", 20)}</span><strong>Ingreso</strong><small>Sumar dinero</small></button>
      <button class="quick-action transfer-action" data-action="quick-transfer"><span>${icon("transferFlow", 20)}</span><strong>Transferir</strong><small>Mover entre cuentas</small></button>
    </div>
    <div class="section-heading"><div><p class="eyebrow">Este mes</p><h2>Tu resumen</h2></div><button class="text-button" data-nav="transactions">Ver movimientos ${icon("chevron", 15)}</button></div>
    <div class="summary-grid"><article class="summary-card"><div class="summary-icon income">${icon("arrowUp", 18)}</div><span>Ingresos</span><strong>${formatMoney(totalsData.income)}</strong><small class="positive-text">Entradas confirmadas</small></article><article class="summary-card"><div class="summary-icon expense">${icon("arrowDown", 18)}</div><span>Gastos</span><strong>${formatMoney(totalsData.expense)}</strong><small class="negative-text">Salidas registradas</small></article></div>
    ${firstGoal ? `<div class="section-heading goal-heading"><div><p class="eyebrow">Tu siguiente paso</p><h2>Meta de ahorro</h2></div><button class="text-button" data-nav="goals">Ver metas ${icon("chevron", 15)}</button></div>${renderGoal(firstGoal, true)}` : ""}
    <div class="section-heading recent-heading"><div><p class="eyebrow">Últimos registros</p><h2>Actividad reciente</h2></div></div>
    <article class="panel movement-panel"><ul class="movement-list">${recent.length ? recent.map(renderMovement).join("") : '<li class="empty-state">Aún no hay movimientos. Agrega el primero.</li>'}</ul></article>
  </section>`;
}

function renderAccounts() {
  const primary = getPrimaryAccount();
  if (!primary) return `<section class="view"><div class="empty-card first-account-card"><span class="empty-icon">${icon("wallet", 25)}</span><strong>Comienza con tu cuenta principal</strong><p>Créala con el nombre que prefieras. El saldo inicial es opcional y podrás modificarlo después.</p><button class="primary-button" data-action="create-primary-account">Crear cuenta principal</button></div></section>`;
  const others = state.accounts.filter((account) => account.id !== primary?.id);
  const emptyAccounts = `<div class="empty-card"><span class="empty-icon">${icon("wallet", 23)}</span><strong>Aún no tienes otras cuentas</strong><p>Crea una cuenta para separar tu efectivo, banco o tarjeta.</p><button class="subtle-button" data-action="add-account">Crear cuenta</button></div>`;
  return `<section class="view"><article class="primary-account-card"><div class="account-card-header"><span class="account-emblem">${icon("wallet", 22)}</span><span class="primary-label">Cuenta principal</span><button class="icon-button light" data-action="edit-primary-account" aria-label="Editar cuenta">${icon("edit", 17)}</button></div><strong>${escapeHTML(primary?.name || "Principal")}</strong><p>${escapeHTML(primary?.type || "Cuenta personal")}</p><div class="primary-balance">${formatMoney(primary?.balance || 0)}</div><span class="account-number">Siempre disponible para tus registros rápidos</span></article><div class="section-heading page-section-heading"><div><p class="eyebrow">Tus espacios</p><h2>Otras cuentas</h2></div><button class="text-button" data-action="add-account">${icon("plus", 16)} Nueva cuenta</button></div><div class="account-list">${others.length ? others.map(renderAccountCard).join("") : emptyAccounts}</div><div class="tip-card">${icon("spark", 19)}<div><strong>Una cuenta para cada realidad</strong><p>Usa nombres que te ayuden a ubicar el dinero: “Efectivo”, “Banco” o “Tarjeta de viajes”.</p></div></div></section>`;
}

function renderAccountCard(account) {
  return `<article class="account-card"><div class="account-card-header"><span class="account-emblem soft">${icon(account.type.toLowerCase().includes("tarjeta") ? "credit" : "bank", 20)}</span><button class="icon-button" data-action="account-menu" data-id="${account.id}" aria-label="Opciones de cuenta">${icon("more", 19)}</button></div><strong>${escapeHTML(account.name)}</strong><p>${escapeHTML(account.type)}</p><div class="account-card-bottom"><b>${formatMoney(account.balance)}</b><span>Saldo actual</span></div></article>`;
}

function renderTransactions() {
  let transactions = [...state.transactions].sort((a, b) => `${b.date}${b.id}`.localeCompare(`${a.date}${a.id}`));
  if (transactionFilter !== "all") transactions = transactions.filter((transaction) => transaction.kind === transactionFilter);
  const emptyTransactions = `<div class="empty-card"><span class="empty-icon">${icon("receipt", 23)}</span><strong>No hay movimientos en este filtro</strong><p>Prueba con otra vista o agrega un registro nuevo.</p></div>`;
  return `<section class="view"><div class="filter-row"><button class="filter-chip ${transactionFilter === "all" ? "active" : ""}" data-filter="all">Todos</button><button class="filter-chip ${transactionFilter === "expense" ? "active" : ""}" data-filter="expense">Gastos</button><button class="filter-chip ${transactionFilter === "income" ? "active" : ""}" data-filter="income">Ingresos</button><button class="filter-chip ${transactionFilter === "transfer" ? "active" : ""}" data-filter="transfer">Transferencias</button></div><div class="transaction-list">${transactions.length ? transactions.map((transaction) => `<article class="transaction-card"><span class="movement-icon ${movementTone(transaction)}">${icon(categoryIcon(transaction.category), 19)}</span><div class="transaction-info"><strong>${escapeHTML(movementLabel(transaction))}</strong><small>${escapeHTML(transaction.category || "Movimiento")} · ${formatDate(transaction.date)}${transaction.source === "recurring" ? " · Generado automáticamente" : ""}</small></div><div class="transaction-total"><b class="${movementTone(transaction)}">${movementAmount(transaction)}</b><small>${escapeHTML(getAccount(transaction.accountId)?.name || "Cuenta")}</small></div></article>`).join("") : emptyTransactions}</div></section>`;
}

function renderGoals() {
  const totalSaved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const emptyGoals = `<div class="empty-card"><span class="empty-icon">${icon("target", 23)}</span><strong>Crea una meta que te ilusione</strong><p>Una meta hace que ahorrar sea mucho más visible.</p><button class="subtle-button" data-action="add-goal">Crear primera meta</button></div>`;
  return `<section class="view"><div class="goals-overview"><div><p class="eyebrow">Ahorro acumulado</p><strong>${formatMoney(totalSaved)}</strong><small>de ${formatMoney(totalTarget)} en todas tus metas</small></div><span class="overview-target">${state.goals.length} ${state.goals.length === 1 ? "meta" : "metas"}</span></div><div class="section-heading page-section-heading"><div><p class="eyebrow">Tus objetivos</p><h2>Metas de ahorro</h2></div><button class="text-button" data-action="add-goal">${icon("plus", 16)} Nueva meta</button></div><div class="goals-grid">${state.goals.length ? state.goals.map((goal) => renderGoal(goal)).join("") : emptyGoals}</div></section>`;
}

function renderMore() {
  const profileName = state.profile.name || "Perfil local";
  return `<section class="view more-view"><article class="profile-card"><div class="profile-orb large">${state.profile.name ? escapeHTML(state.profile.name.slice(0, 1).toUpperCase()) : icon("user", 22)}</div><div><strong>${escapeHTML(profileName)}</strong><p>${state.profile.email ? escapeHTML(state.profile.email) : "Tus datos viven en este dispositivo"}</p></div><button class="icon-button light" data-nav="settings" aria-label="Editar perfil">${icon("edit", 17)}</button></article><div class="menu-group"><p class="eyebrow">Organiza tu día</p><button class="menu-row" data-nav="recurring"><span class="menu-icon green">${icon("repeat", 20)}</span><span><strong>Pagos habituales</strong><small>${state.recurring.filter((item) => item.active).length} activos · generación automática</small></span>${icon("chevron", 17)}</button><button class="menu-row" data-nav="logs"><span class="menu-icon gold">${icon("history", 20)}</span><span><strong>Historial de actividad</strong><small>${state.logs.length} eventos registrados</small></span>${icon("chevron", 17)}</button><button class="menu-row" data-nav="categories"><span class="menu-icon blue">${icon("tag", 20)}</span><span><strong>Categorías</strong><small>${state.categories.length} disponibles</small></span>${icon("chevron", 17)}</button></div><div class="menu-group"><p class="eyebrow">Tu experiencia</p><button class="menu-row" data-nav="settings"><span class="menu-icon purple">${icon("settings", 20)}</span><span><strong>Ajustes</strong><small>Modo oscuro, cuenta y acceso rápido</small></span>${icon("chevron", 17)}</button><button class="menu-row" data-action="export-data"><span class="menu-icon teal">${icon("download", 20)}</span><span><strong>Guardar una copia</strong><small>Descarga tus datos locales</small></span>${icon("chevron", 17)}</button></div><div class="local-note">${icon("lock", 16)} <span><strong>Modo local activo</strong><br />Tus movimientos se guardan en este dispositivo. Puedes vincular una cuenta más adelante.</span></div></section>`;
}

function renderRecurring() {
  const emptyRecurring = `<div class="empty-card"><span class="empty-icon">${icon("calendar", 23)}</span><strong>No hay pagos habituales</strong><p>Agrega los pagos que se repiten para no olvidarlos.</p><button class="subtle-button" data-action="add-recurring">Agregar pago</button></div>`;
  return `<section class="view"><div class="info-banner">${icon("spark", 19)}<div><strong>Se generan automáticamente</strong><p>Al llegar la fecha, el movimiento queda confirmado y aparece en tu historial.</p></div></div><div class="section-heading page-section-heading"><div><p class="eyebrow">Compromisos</p><h2>Pagos habituales</h2></div><button class="text-button" data-action="add-recurring">${icon("plus", 16)} Nuevo</button></div><div class="recurring-list">${state.recurring.length ? state.recurring.map((item) => `<article class="recurring-card"><span class="recurring-icon">${icon("calendar", 20)}</span><div><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.category)} · Día ${item.day} de cada mes</small></div><div class="recurring-side"><b>${formatMoney(item.amount)}</b><span class="status-dot ${item.active ? "on" : "off"}">${item.active ? "Activo" : "Pausado"}</span></div><button class="icon-button" data-action="recurring-menu" data-id="${item.id}" aria-label="Opciones">${icon("more", 19)}</button></article>`).join("") : emptyRecurring}</div></section>`;
}

function renderLogs() {
  const emptyLogs = `<div class="empty-card"><span class="empty-icon">${icon("history", 23)}</span><strong>Aún no hay actividad</strong><p>Aquí aparecerán tus registros, cambios y movimientos automáticos.</p></div>`;
  return `<section class="view"><div class="info-banner muted-banner">${icon("history", 19)}<div><strong>Tu historial es transparente</strong><p>Aquí puedes comprobar qué ocurrió y cuándo, incluyendo movimientos automáticos.</p></div></div><div class="log-list">${state.logs.length ? state.logs.map((log) => `<article class="log-row"><span class="log-marker">${icon(log.action.includes("automático") ? "repeat" : "check", 15)}</span><div><strong>${escapeHTML(log.action)}</strong><p>${escapeHTML(log.detail)}</p></div><time>${formatDate(log.date)}<br />${escapeHTML(log.time)}</time></article>`).join("") : emptyLogs}</div></section>`;
}

function renderCategories() {
  return `<section class="view"><div class="info-banner">${icon("tag", 19)}<div><strong>Hazlo tuyo</strong><p>Las categorías sugeridas son un punto de partida. Puedes crear las que necesites.</p></div></div><div class="category-grid">${state.categories.map((category, index) => `<div class="category-pill"><span class="category-dot dot-${index % 6}">${icon(categoryIcon(category), 16)}</span><span>${escapeHTML(category)}</span>${index >= categoryDefaults.length ? `<button data-action="delete-category" data-category="${escapeHTML(category)}" aria-label="Eliminar categoría">${icon("close", 14)}</button>` : ""}</div>`).join("")}</div><button class="outline-button" data-action="add-category">${icon("plus", 17)} Crear categoría</button></section>`;
}

function renderSettings() {
  const notificationsBlocked = "Notification" in window && Notification.permission === "denied";
  return `<section class="view settings-view"><article class="settings-profile"><span class="profile-orb large">${state.profile.name ? escapeHTML(state.profile.name.slice(0, 1).toUpperCase()) : icon("user", 22)}</span><div><p class="eyebrow">Tu perfil</p><h2>${escapeHTML(state.profile.name || "Modo local")}</h2><small>${state.profile.email ? escapeHTML(state.profile.email) : "Sin cuenta vinculada"}</small><span class="cloud-status ${cloudSession ? "connected" : ""}">${escapeHTML(cloudStatus)}</span></div></article><form id="settings-form" class="settings-form"><label class="field-label">Tu nombre<input name="name" value="${escapeHTML(state.profile.name)}" placeholder="¿Cómo te llamamos?" /></label><label class="field-label">Correo electrónico <span class="optional">opcional</span><input name="email" type="email" value="${escapeHTML(state.profile.email)}" placeholder="tu@correo.com" /></label><button class="primary-button full-width" type="submit">Guardar cambios</button></form><div class="settings-section"><p class="eyebrow">Experiencia</p><div class="setting-row setting-row-static"><span class="setting-leading dark">${icon("moon", 19)}</span><span><strong>Modo oscuro</strong><small>Diseñado para consultar tus finanzas con comodidad</small></span><span class="mode-badge">Activo</span></div></div><div class="settings-section"><p class="eyebrow">Acceso rápido</p><button class="setting-row" data-action="request-notifications"><span class="setting-leading green">${icon("bell", 19)}</span><span><strong>Acceso desde la cortina</strong><small data-notification-status>${state.settings.notifications ? "Listo: toca Anotar gasto en la notificación" : notificationsBlocked ? "Permiso bloqueado en este dispositivo" : "Activa una notificación con el botón Anotar gasto"}</small></span><span class="switch ${state.settings.notifications ? "checked" : ""}"><i></i></span></button></div><div class="settings-section"><p class="eyebrow">Cuenta</p><button class="setting-row" data-action="auth-info"><span class="setting-leading blue">${icon("lock", 19)}</span><span><strong>${cloudSession ? "Cuenta conectada" : "Vincular con correo"}</strong><small>${cloudSession ? escapeHTML(cloudSession.user.email || "Tus datos se sincronizan con Supabase") : "Sincroniza tus datos entre dispositivos"}</small></span>${icon("chevron", 17)}</button></div><button class="danger-link" data-action="reset-data">Borrar todos los datos locales</button></section>`;
}

function renderView() {
  if (currentView === "home") return renderHome();
  if (currentView === "accounts") return renderAccounts();
  if (currentView === "transactions") return renderTransactions();
  if (currentView === "goals") return renderGoals();
  if (currentView === "more") return renderMore();
  if (currentView === "recurring") return renderRecurring();
  if (currentView === "logs") return renderLogs();
  if (currentView === "categories") return renderCategories();
  if (currentView === "settings") return renderSettings();
  return renderHome();
}

function renderBottomNav() {
  const items = [["home", "home", "Inicio"], ["accounts", "wallet", "Cuentas"], ["goals", "target", "Metas"], ["more", "more", "Más"]];
  return `<nav class="bottom-nav" aria-label="Navegación principal">${items.map(([view, iconName, label]) => `<button class="bottom-nav-item ${currentView === view || (currentView === "transactions" && view === "home") ? "active" : ""}" data-nav="${view}">${icon(iconName, 21)}<span>${label}</span></button>`).join("")}<button class="bottom-nav-add" data-action="quick-expense" aria-label="Agregar movimiento">${icon("plus", 25)}</button></nav>`;
}

function render() {
  document.documentElement.dataset.theme = state.settings.theme;
  app.innerHTML = `<div class="app-shell">${renderHeader()}<main id="main-content">${renderView()}</main>${renderBottomNav()}<div id="modal-root"></div></div>`;
  bindViewEvents();
  if (currentView === "more") {
    const experienceGroup = app.querySelector(".more-view .menu-group:last-of-type");
    if (experienceGroup) {
      experienceGroup.insertAdjacentHTML("beforeend", renderNativeDownloadRow());
      experienceGroup.querySelector("[data-action='download-native']")?.addEventListener("click", handleAction);
    }
  }
  if (currentView === "settings") {
    const installCard = renderInstallCard();
    const settingsForm = app.querySelector("#settings-form");
    if (installCard && settingsForm) {
      settingsForm.insertAdjacentHTML("afterend", installCard);
      app.querySelector("[data-install-card] [data-action='install-pwa']")?.addEventListener("click", handleAction);
    }
  }
  const quickAction = new URLSearchParams(location.search).get("quickAction");
  if (quickAction === "expense" || quickAction === "voice") {
    pendingQuickCapture = quickAction === "expense";
    pendingQuickVoice = quickAction === "voice";
    history.replaceState({}, "", location.pathname + location.hash);
    if (state.accounts.length) setTimeout(() => {
      const startVoice = pendingQuickVoice;
      pendingQuickCapture = false;
      pendingQuickVoice = false;
      openMovementModal("expense", { startVoice });
    }, 80);
  }
  if (!state.accounts.length && !setupPrompted) {
    setupPrompted = true;
    setTimeout(openPrimaryAccountModal, 0);
  }
}

function openModal(content) {
  const root = document.querySelector("#modal-root");
  if (!root) return;
  root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><div class="modal-sheet" role="dialog" aria-modal="true" data-modal-card>${content}</div></div>`;
  const backdrop = root.querySelector(".modal-backdrop");
  backdrop?.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });
  root.querySelectorAll("[data-modal-card] [data-action]").forEach((element) => element.addEventListener("click", handleAction));
  document.body.classList.add("modal-open");
}

function closeModal() {
  if (speechRecognition) {
    speechRecognition.abort();
    speechRecognition = null;
  }
  document.querySelector("#modal-root")?.replaceChildren();
  document.body.classList.remove("modal-open");
}

function accountOptions(selectedId) {
  return state.accounts.map((account) => `<option value="${account.id}" ${account.id === selectedId ? "selected" : ""}>${escapeHTML(account.name)}</option>`).join("");
}

function categoryOptions(selected) {
  return state.categories.filter((category) => category !== "Ahorro").map((category) => `<option value="${escapeHTML(category)}" ${category === selected ? "selected" : ""}>${escapeHTML(category)}</option>`).join("");
}

function parseSpokenAmount(transcript) {
  const match = transcript.match(/(?:₡|CRC|colones?)?\s*(\d[\d.,]*)/i);
  if (!match) return null;
  let raw = match[1].replace(/\s/g, "");
  if (raw.includes(",") && raw.includes(".")) {
    raw = raw.lastIndexOf(",") > raw.lastIndexOf(".") ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "");
  } else if (raw.includes(",")) {
    const parts = raw.split(",");
    raw = parts[parts.length - 1].length === 2 ? raw.replace(",", ".") : raw.replace(/,/g, "");
  } else if (raw.includes(".") && raw.split(".").at(-1).length === 3) {
    raw = raw.replace(/\./g, "");
  }
  const amount = Number(raw);
  return Number.isFinite(amount) ? Math.round(amount) : null;
}

function applyVoiceTranscript(transcript, form) {
  const amount = parseSpokenAmount(transcript);
  if (amount) form.querySelector("[name='amount']").value = amount;
  const amountText = transcript.replace(/(?:₡|CRC|colones?)?\s*\d[\d.,]*/i, "");
  const description = amountText
    .replace(/\b(anota|anotar|registra|registrar|gasto|gasté|gaste|pagué|pague)\b/gi, "")
    .replace(/\b(en|por|de)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (description) form.querySelector("[name='description']").value = description.charAt(0).toUpperCase() + description.slice(1);
  const category = state.categories.find((item) => transcript.toLocaleLowerCase("es-CR").includes(item.toLocaleLowerCase("es-CR")));
  if (category) form.querySelector("[name='category']").value = category;
}

function updateVoiceCaptureButton(listening, status) {
  const button = document.querySelector("[data-action='voice-capture']");
  if (!button) return;
  button.classList.toggle("is-listening", listening);
  button.setAttribute("aria-pressed", String(listening));
  const statusElement = button.querySelector("[data-voice-status]");
  if (statusElement && status) statusElement.textContent = status;
}

function startVoiceCapture() {
  const form = document.querySelector("#movement-form");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!form) return;
  if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    updateVoiceCaptureButton(false, "Requiere HTTPS");
    return alert("El dictado por voz solo funciona en HTTPS o en localhost.");
  }
  if (!Recognition) {
    updateVoiceCaptureButton(false, "No disponible en este navegador");
    return alert("El dictado por voz requiere Chrome o un navegador compatible y permiso para usar el micrófono.");
  }
  if (speechRecognition) {
    speechRecognition.stop();
    return;
  }
  const recognition = new Recognition();
  recognition.lang = "es-CR";
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => updateVoiceCaptureButton(true, "Escuchando…");
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results).map((result) => result[0].transcript).join(" ");
    updateVoiceCaptureButton(true, transcript || "Escuchando…");
    if (event.results[event.results.length - 1].isFinal) applyVoiceTranscript(transcript, form);
  };
  recognition.onerror = (event) => {
    const messages = {
      "not-allowed": "Permiso de micrófono bloqueado",
      "audio-capture": "No se encontró un micrófono",
      "no-speech": "No detecté voz; inténtalo otra vez",
      "network": "El reconocimiento necesita conexión",
      aborted: "Dictado detenido"
    };
    updateVoiceCaptureButton(false, messages[event.error] || "No se pudo iniciar el dictado");
  };
  recognition.onend = () => {
    speechRecognition = null;
    updateVoiceCaptureButton(false, "Listo para otro dictado");
  };
  speechRecognition = recognition;
  try {
    recognition.start();
  } catch (error) {
    speechRecognition = null;
    updateVoiceCaptureButton(false, "Toca para dictar");
  }
}

function openMovementModal(kind = "expense", options = {}) {
  if (!state.accounts.length) return openPrimaryAccountModal();
  const primary = getPrimaryAccount();
  const voiceButton = kind === "expense" ? `<button type="button" class="voice-capture-button" data-action="voice-capture" aria-pressed="false"><span class="voice-indicator">${icon("mic", 18)}</span><span><strong>Hablar</strong><small data-voice-status>Toca para dictar</small></span></button>` : "";
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Nuevo registro</p><h2>¿Qué pasó hoy?</h2></div><div class="modal-heading-actions">${voiceButton}<button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div></div><form id="movement-form" class="modal-form" data-kind="${kind}"><div class="segmented-control"><button type="button" class="${kind === "expense" ? "active expense" : ""}" data-kind-switch="expense">Gasto</button><button type="button" class="${kind === "income" ? "active income" : ""}" data-kind-switch="income">Ingreso</button><button type="button" class="${kind === "transfer" ? "active transfer" : ""}" data-kind-switch="transfer">Transferir</button></div><label class="amount-field"><span>Monto</span><div><b>₡</b><input name="amount" type="number" min="1" step="1" inputmode="decimal" placeholder="0" required autofocus /></div></label><label class="field-label">Descripción<input name="description" placeholder="Descripción del movimiento" required /></label>${kind === "transfer" ? `<div class="two-fields"><label class="field-label">Desde<select name="accountId">${accountOptions(primary?.id)}</select></label><label class="field-label">Hacia<select name="toAccountId">${accountOptions(state.accounts[1]?.id || primary?.id)}</select></label></div>` : `<div class="two-fields"><label class="field-label">Cuenta<select name="accountId">${accountOptions(primary?.id)}</select></label><label class="field-label">Categoría<select name="category">${categoryOptions(kind === "income" ? "Otros" : "Comida")}</select></label></div>`}<label class="field-label">Fecha<input name="date" type="date" value="${isoDate()}" required /></label><button class="primary-button full-width" type="submit">Guardar ${kind === "expense" ? "gasto" : kind === "income" ? "ingreso" : "transferencia"}</button><p class="form-hint">${icon("lock", 14)} Se guarda localmente y puedes editarlo después.</p></form>`);
  const amountInput = document.querySelector("#movement-form input[name='amount']");
  amountInput?.focus();
  if (options.startVoice) {
    const voiceButton = document.querySelector("[data-action='voice-capture']");
    updateVoiceCaptureButton(false, "Toca Hablar para activar el micrófono");
    voiceButton?.focus();
  }
}

function openPrimaryAccountModal() {
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Primer paso</p><h2>Crea tu cuenta principal</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="primary-account-form" class="modal-form"><label class="field-label">Nombre de la cuenta<input name="name" placeholder="Nombre de la cuenta" required autofocus /></label><label class="field-label">Tipo de cuenta<input name="type" value="Cuenta personal" required /></label><label class="amount-field"><span>Saldo inicial <em class="optional">opcional</em></span><div><b>₡</b><input name="initialBalance" type="number" min="0" step="1" inputmode="decimal" placeholder="0" /></div></label><p class="form-hint">${icon("info", 14)} Puedes agregar saldo o ingresos más adelante.</p><button class="primary-button full-width" type="submit">Crear cuenta principal</button></form>`);
}

function openBalanceModal() {
  const account = getPrimaryAccount();
  if (!account) return openPrimaryAccountModal();
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Cuenta principal</p><h2>Actualiza tu balance</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="balance-form" class="modal-form"><div class="balance-edit-context"><span class="account-emblem">${icon("wallet", 20)}</span><div><strong>${escapeHTML(account.name)}</strong><small>Saldo actual: ${formatMoney(account.balance)}</small></div></div><label class="amount-field"><span>Nuevo balance</span><div><b>₡</b><input name="balance" type="number" min="0" step="1" inputmode="decimal" value="${account.balance}" required autofocus /></div></label><p class="form-hint">${icon("info", 14)} Esto ajusta el saldo de la cuenta y no crea un ingreso.</p><button class="primary-button full-width" type="submit">Guardar balance</button></form>`);
}

function openAccountModal(account = null) {
  openModal(`<div class="modal-heading"><div><p class="eyebrow">${account ? "Editar cuenta" : "Nueva cuenta"}</p><h2>${account ? "Actualiza los datos" : "Crea un espacio"}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="account-form" class="modal-form" data-id="${account?.id || ""}"><label class="field-label">Nombre de la cuenta<input name="name" value="${escapeHTML(account?.name || "")}" placeholder="Nombre de la cuenta" required /></label><label class="field-label">Tipo de cuenta<input name="type" value="${escapeHTML(account?.type || "Cuenta personal")}" placeholder="Tipo de cuenta" required /></label>${account?.primary ? '<p class="form-hint">'+icon("info", 14)+" Esta es tu cuenta principal y no se puede eliminar.</p>" : ""}<button class="primary-button full-width" type="submit">${account ? "Guardar cambios" : "Crear cuenta"}</button></form>`);
}

function openGoalModal() {
  if (!state.accounts.length) return openPrimaryAccountModal();
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Nueva meta</p><h2>Dale forma a un objetivo</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="goal-form" class="modal-form"><label class="field-label">Nombre de la meta<input name="name" placeholder="Nombre de la meta" required /></label><label class="amount-field"><span>¿Cuánto quieres reunir?</span><div><b>₡</b><input name="target" type="number" min="1" step="1" inputmode="decimal" placeholder="0" required /></div></label><label class="field-label">Cuenta vinculada<select name="accountId">${accountOptions(getPrimaryAccount()?.id)}</select></label><label class="check-row"><input type="checkbox" name="deductFromAccount" checked /><span><strong>Descontar aportes de la cuenta</strong><small>El dinero de esta meta saldrá de la cuenta seleccionada.</small></span></label><button class="primary-button full-width" type="submit">Crear meta</button></form>`);
}

function openContributionModal(goal, operation = "add") {
  openModal(`<div class="modal-heading"><div><p class="eyebrow">${operation === "reduce" ? "Retirar ahorro" : "Sumar a tu meta"}</p><h2>${escapeHTML(goal.name)}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><div class="contribution-preview"><span>Avance actual</span><strong>${formatMoney(goal.saved)}</strong><div class="progress-track"><span class="progress-fill ${goal.color}" style="width:${progress(goal)}%"></span></div></div><form id="contribution-form" class="modal-form" data-id="${goal.id}" data-operation="${operation}"><label class="amount-field"><span>${operation === "reduce" ? "¿Cuánto vas a retirar?" : "¿Cuánto quieres aportar?"}</span><div><b>₡</b><input name="amount" type="number" min="1" max="${operation === "reduce" ? goal.saved : ""}" step="1" inputmode="decimal" placeholder="0" required /></div></label><button class="primary-button full-width" type="submit">${operation === "reduce" ? "Reducir ahorro" : "Añadir ahorro"}</button></form>`);
}

function openRecurringModal(item = null) {
  if (!state.accounts.length) return openPrimaryAccountModal();
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Pago habitual</p><h2>${item ? "Editar compromiso" : "Automatiza lo repetido"}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="recurring-form" class="modal-form" data-id="${item?.id || ""}"><label class="field-label">Nombre<input name="name" value="${escapeHTML(item?.name || "")}" placeholder="Nombre del pago" required /></label><label class="amount-field"><span>Monto mensual</span><div><b>₡</b><input name="amount" type="number" min="1" step="1" inputmode="decimal" value="${item?.amount || ""}" placeholder="0" required /></div></label><div class="two-fields"><label class="field-label">Categoría<select name="category">${categoryOptions(item?.category || "Servicios")}</select></label><label class="field-label">Día del mes<input name="day" type="number" min="1" max="28" value="${item?.day || 1}" required /></label></div><label class="field-label">Cuenta<select name="accountId">${accountOptions(item?.accountId || getPrimaryAccount()?.id)}</select></label><button class="primary-button full-width" type="submit">${item ? "Guardar cambios" : "Activar pago"}</button></form>`);
}

function openCategoryModal() {
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Nueva categoría</p><h2>¿Cómo lo llamarías?</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><form id="category-form" class="modal-form"><label class="field-label">Nombre<input name="name" placeholder="Nombre de categoría" required /></label><button class="primary-button full-width" type="submit">Crear categoría</button></form>`);
}

function openAuthInfo() {
  if (cloudSession) {
    return openModal(`<div class="modal-heading"><div><p class="eyebrow">Supabase conectado</p><h2>${escapeHTML(cloudSession.user.email || "Tu cuenta")}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><div class="auth-copy"><span class="auth-symbol">${icon("check", 25)}</span><p>Tus datos locales se sincronizan de forma privada con tu proyecto ThriftHelp.</p></div><button class="outline-button full-width" data-action="sign-out">Cerrar sesión</button>`);
  }
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Supabase</p><h2>Sincroniza tus finanzas</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><div class="auth-copy"><span class="auth-symbol">${icon("lock", 25)}</span><p>Crea una cuenta o inicia sesión para conservar tus movimientos en varios dispositivos. La app seguirá funcionando en modo local si no quieres conectarte.</p></div><form id="auth-form" class="modal-form"><label class="field-label">Correo electrónico<input name="email" type="email" placeholder="tu@correo.com" required autofocus /></label><label class="field-label">Contraseña<input name="password" type="password" minlength="6" placeholder="Mínimo 6 caracteres" required /></label><p class="form-hint auth-status" data-auth-status>Tu cuenta solo puede acceder a sus propios datos.</p><button class="primary-button full-width" name="authMode" value="signin" type="submit">Iniciar sesión</button><button class="outline-button full-width" name="authMode" value="signup" type="submit">Crear cuenta</button></form>`);
}

async function handleAuthSubmit(form) {
  const data = new FormData(form);
  const email = String(data.get("email") || "").trim();
  const password = String(data.get("password") || "");
  const mode = String(data.get("authMode") || "signin");
  const status = form.querySelector("[data-auth-status]");
  if (!supabase) {
    if (status) status.textContent = "Supabase no está disponible ahora. Puedes seguir en modo local.";
    return;
  }
  if (status) status.textContent = mode === "signup" ? "Creando tu cuenta…" : "Conectando…";
  const result = mode === "signup"
    ? await supabase.auth.signUp({ email, password })
    : await supabase.auth.signInWithPassword({ email, password });
  if (result.error) {
    if (status) status.textContent = result.error.message;
    return;
  }
  if (mode === "signup" && !result.data.session) {
    if (status) status.textContent = "Revisa tu correo para confirmar la cuenta y luego inicia sesión.";
    return;
  }
  closeModal();
  render();
}

function openOptionsMenu(title, items) {
  openModal(`<div class="modal-heading"><div><p class="eyebrow">Opciones</p><h2>${escapeHTML(title)}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Cerrar">${icon("close", 20)}</button></div><div class="action-list">${items.map((item) => `<button class="action-list-row ${item.danger ? "danger" : ""}" data-action="${item.action}" data-id="${item.id || ""}">${icon(item.icon, 19)}<span>${escapeHTML(item.label)}</span></button>`).join("")}</div>`);
}

function handleMovementSubmit(form) {
  const data = new FormData(form);
  const kind = form.dataset.kind;
  const amount = Number(data.get("amount"));
  if (!amount || amount <= 0) return;
  const transaction = { id: uid("tx"), kind, amount, description: String(data.get("description")), accountId: String(data.get("accountId")), date: String(data.get("date")), source: "manual", status: "confirmed" };
  if (kind !== "transfer") transaction.category = String(data.get("category"));
  if (kind === "transfer") transaction.toAccountId = String(data.get("toAccountId"));
  if (kind === "transfer" && transaction.accountId === transaction.toAccountId) return alert("Elige dos cuentas diferentes para transferir.");
  state.transactions.unshift(transaction);
  if (kind === "expense") getAccount(transaction.accountId).balance -= amount;
  if (kind === "income") getAccount(transaction.accountId).balance += amount;
  if (kind === "transfer") {
    getAccount(transaction.accountId).balance -= amount;
    getAccount(transaction.toAccountId).balance += amount;
  }
  addLog(kind === "transfer" ? "Transferencia registrada" : kind === "income" ? "Ingreso registrado" : "Gasto registrado", movementLabel(transaction));
  persist();
  closeModal();
  render();
}

function bindViewEvents() {
  app.querySelectorAll("[data-nav]").forEach((element) => element.addEventListener("click", () => {
    currentView = element.dataset.nav;
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  }));
  app.querySelectorAll("[data-filter]").forEach((element) => element.addEventListener("click", () => { transactionFilter = element.dataset.filter; render(); }));
  app.querySelectorAll("[data-action]").forEach((element) => element.addEventListener("click", handleAction));
  app.querySelectorAll("#settings-form").forEach((form) => form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    state.profile.name = String(data.get("name") || "").trim();
    state.profile.email = String(data.get("email") || "").trim();
    addLog("Perfil actualizado", state.profile.name || "Modo local");
    persist();
    render();
  }));
}

function handleAction(event) {
  const element = event.currentTarget;
  const action = element.dataset.action;
  const id = element.dataset.id;
  if (action === "close-modal") return closeModal();
  if (action === "quick-expense") return openMovementModal("expense");
  if (action === "voice-capture") return startVoiceCapture();
  if (action === "quick-income") return openMovementModal("income");
  if (action === "quick-transfer") return openMovementModal("transfer");
  if (action === "edit-balance") return openBalanceModal();
  if (action === "create-primary-account") return openPrimaryAccountModal();
  if (action === "add-account") return state.accounts.length ? openAccountModal() : openPrimaryAccountModal();
  if (action === "edit-primary-account") return openAccountModal(getPrimaryAccount());
  if (action === "add-goal") return openGoalModal();
  if (action === "add-recurring") return openRecurringModal();
  if (action === "add-category") return openCategoryModal();
  if (action === "request-notifications") return requestNotifications();
  if (action === "auth-info") return openAuthInfo();
  if (action === "install-pwa") return installPWA();
  if (action === "download-native") {
    window.open(ANDROID_APK_URL, "_blank", "noopener");
    return;
  }
  if (action === "sign-out") return supabase.auth.signOut().then(() => { cloudSession = null; state = loadState(); closeModal(); render(); });
  if (action === "export-data") {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `thrift-help-respaldo-${isoDate()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    addLog("Respaldo descargado", "Copia de datos locales");
    persist();
    return;
  }
  if (action === "goal-menu") {
    const goal = state.goals.find((item) => item.id === id);
    if (!goal) return;
    return openOptionsMenu(goal.name, [{ action: "contribute-goal", id, icon: "plus", label: "Añadir ahorro" }, { action: "contribute-goal-reduce", id, icon: "arrowDown", label: "Reducir ahorro" }, { action: "delete-goal", id, icon: "trash", label: "Eliminar meta", danger: true }]);
  }
  if (action === "contribute-goal") return openContributionModal(state.goals.find((goal) => goal.id === id), "add");
  if (action === "contribute-goal-reduce") return openContributionModal(state.goals.find((goal) => goal.id === id), "reduce");
  if (action === "delete-goal") {
    const goal = state.goals.find((item) => item.id === id);
    if (!goal || !confirm(`¿Eliminar la meta “${goal.name}”?`)) return;
    state.goals = state.goals.filter((item) => item.id !== id);
    addLog("Meta eliminada", goal.name);
    persist();
    closeModal();
    return render();
  }
  if (action === "account-menu") {
    const account = state.accounts.find((item) => item.id === id);
    if (!account) return;
    return openOptionsMenu(account.name, [{ action: "edit-account", id, icon: "edit", label: "Editar cuenta" }, { action: "delete-account", id, icon: "trash", label: "Eliminar cuenta", danger: true }]);
  }
  if (action === "edit-account") {
    closeModal();
    return openAccountModal(state.accounts.find((item) => item.id === id));
  }
  if (action === "delete-account") {
    const account = state.accounts.find((item) => item.id === id);
    if (!account || account.primary) return alert("La cuenta principal siempre debe existir.");
    if (!confirm(`¿Eliminar “${account.name}”? Sus movimientos se conservarán.`)) return;
    state.accounts = state.accounts.filter((item) => item.id !== id);
    addLog("Cuenta eliminada", account.name);
    persist();
    closeModal();
    return render();
  }
  if (action === "recurring-menu") {
    const item = state.recurring.find((recurring) => recurring.id === id);
    if (!item) return;
    return openOptionsMenu(item.name, [{ action: "edit-recurring", id, icon: "edit", label: "Editar pago" }, { action: "toggle-recurring", id, icon: item.active ? "moon" : "check", label: item.active ? "Pausar pago" : "Activar pago" }, { action: "delete-recurring", id, icon: "trash", label: "Eliminar pago", danger: true }]);
  }
  if (action === "edit-recurring") { closeModal(); return openRecurringModal(state.recurring.find((item) => item.id === id)); }
  if (action === "toggle-recurring") {
    const item = state.recurring.find((recurring) => recurring.id === id);
    if (!item) return;
    item.active = !item.active;
    addLog(item.active ? "Pago habitual activado" : "Pago habitual pausado", item.name);
    persist();
    closeModal();
    return render();
  }
  if (action === "delete-recurring") {
    const item = state.recurring.find((recurring) => recurring.id === id);
    if (!item || !confirm(`¿Eliminar el pago habitual “${item.name}”?`)) return;
    state.recurring = state.recurring.filter((recurring) => recurring.id !== id);
    addLog("Pago habitual eliminado", item.name);
    persist();
    closeModal();
    return render();
  }
  if (action === "delete-category") {
    const category = element.dataset.category;
    state.categories = state.categories.filter((item) => item !== category);
    addLog("Categoría eliminada", category);
    persist();
    return render();
  }
  if (action === "reset-data") {
    if (!confirm("Se borrarán todas tus cuentas, movimientos, metas y configuraciones locales. ¿Continuar?")) return;
    state = defaultState();
    setupPrompted = false;
    persist();
    render();
  }
  if (action === "toggle-balance") {
    const amount = document.querySelector("[data-balance]");
    if (amount) amount.textContent = amount.textContent.includes("•") ? formatMoney(currentBalance()) : "₡ ••••••";
  }
}

document.addEventListener("click", (event) => {
  const kindButton = event.target.closest("[data-kind-switch]");
  if (!kindButton) return;
  const form = document.querySelector("#movement-form");
  if (!form) return;
  const selectedKind = kindButton.dataset.kindSwitch;
  const description = form.querySelector("[name='description']")?.value || "";
  closeModal();
  openMovementModal(selectedKind);
  const newDescription = document.querySelector("#movement-form [name='description']");
  if (newDescription) newDescription.value = description;
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.id === "movement-form") return handleMovementSubmit(form);
  if (form.id === "auth-form") return handleAuthSubmit(form);
  if (form.id === "balance-form") {
    const account = getPrimaryAccount();
    const newBalance = Math.max(0, Number(new FormData(form).get("balance")) || 0);
    if (!account) return;
    const previousBalance = account.balance;
    account.balance = newBalance;
    addLog("Balance actualizado", `${account.name} · ${formatMoney(previousBalance)} → ${formatMoney(newBalance)}`);
    persist();
    closeModal();
    render();
    return;
  }
  if (form.id === "primary-account-form") {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const type = String(data.get("type") || "Cuenta personal").trim();
    const initialBalance = Math.max(0, Number(data.get("initialBalance")) || 0);
    if (!name) return;
    const account = { id: uid("account"), name, type, balance: initialBalance, primary: true, createdAt: isoDate() };
    state.accounts.push(account);
    addLog("Cuenta principal creada", account.name);
    if (initialBalance > 0) addLog("Saldo inicial configurado", formatMoney(initialBalance));
    persist();
    closeModal();
    render();
    consumeNativeCaptures();
    if (pendingQuickVoice || pendingQuickCapture) {
      const startVoice = pendingQuickVoice;
      pendingQuickVoice = false;
      pendingQuickCapture = false;
      setTimeout(() => openMovementModal("expense", { startVoice }), 80);
    }
    return;
  }
  if (form.id === "account-form") {
    const data = new FormData(form);
    const account = form.dataset.id ? state.accounts.find((item) => item.id === form.dataset.id) : null;
    if (account) { account.name = String(data.get("name")); account.type = String(data.get("type")); addLog("Cuenta actualizada", account.name); }
    else { const newAccount = { id: uid("account"), name: String(data.get("name")), type: String(data.get("type")), balance: 0, primary: false, createdAt: isoDate() }; state.accounts.push(newAccount); addLog("Cuenta creada", newAccount.name); }
    persist(); closeModal(); render();
  }
  if (form.id === "goal-form") {
    const data = new FormData(form);
    const goal = { id: uid("goal"), name: String(data.get("name")), target: Number(data.get("target")), saved: 0, accountId: String(data.get("accountId")), deductFromAccount: data.get("deductFromAccount") === "on", color: state.goals.length % 2 ? "gold" : "teal", createdAt: isoDate() };
    state.goals.push(goal); addLog("Meta creada", goal.name); persist(); closeModal(); render();
  }
  if (form.id === "contribution-form") {
    const data = new FormData(form); const goal = state.goals.find((item) => item.id === form.dataset.id); const amount = Number(data.get("amount")); const operation = form.dataset.operation;
    if (!goal || !amount || amount <= 0) return;
    if (operation === "reduce" && amount > goal.saved) return alert("No puedes retirar más de lo que tiene la meta.");
    goal.saved += operation === "reduce" ? -amount : amount;
    if (goal.deductFromAccount) { const account = getAccount(goal.accountId); account.balance += operation === "reduce" ? amount : -amount; }
    if (goal.deductFromAccount) { const transaction = { id: uid("tx"), kind: operation === "reduce" ? "income" : "expense", amount, description: `${operation === "reduce" ? "Retiro de" : "Aporte a"} ${goal.name}`, category: "Ahorro", accountId: goal.accountId, date: isoDate(), source: "manual", status: "confirmed" }; state.transactions.unshift(transaction); }
    addLog(operation === "reduce" ? "Ahorro reducido" : "Aporte a meta", `${goal.name} · ${formatMoney(amount)}`); persist(); closeModal(); render();
  }
  if (form.id === "recurring-form") {
    const data = new FormData(form); const item = form.dataset.id ? state.recurring.find((recurring) => recurring.id === form.dataset.id) : null; const day = Number(data.get("day")); const monthDate = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (item) { item.name = String(data.get("name")); item.amount = Number(data.get("amount")); item.category = String(data.get("category")); item.day = day; item.accountId = String(data.get("accountId")); addLog("Pago habitual actualizado", item.name); }
    else { const newItem = { id: uid("rec"), name: String(data.get("name")), amount: Number(data.get("amount")), category: String(data.get("category")), day, accountId: String(data.get("accountId")), nextDate: monthDate <= isoDate() ? addMonths(monthDate, 1) : monthDate, active: true }; state.recurring.push(newItem); addLog("Pago habitual creado", newItem.name); }
    persist(); closeModal(); render();
  }
  if (form.id === "category-form") {
    const name = String(new FormData(form).get("name")).trim();
    if (name && !state.categories.some((category) => category.toLowerCase() === name.toLowerCase())) { state.categories.push(name); addLog("Categoría creada", name); persist(); }
    closeModal(); render();
  }
});

processRecurring();
registerServiceWorker();
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  render();
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  render();
});
render();
void initCloudSync().then(consumeNativeCaptures);
setTimeout(checkUpcomingReminders, 700);
