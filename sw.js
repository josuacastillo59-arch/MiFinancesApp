const CACHE_NAME = "thrift-help-v11";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./src/main.js",
  "./src/supabase.js",
  "./src/styles.css",
  "./referencia/referencia-logo-thrift-help.png",
  "./referencia/thrift-help-app-icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
  ));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request)));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.action === "quick-voice"
    ? "./?quickAction=voice"
    : event.action === "quick-expense"
      ? "./?quickAction=expense"
      : event.notification.data?.url || "./";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    const activeWindow = windows.find((window) => "focus" in window);
    if (!activeWindow) return clients.openWindow(targetUrl);
    return activeWindow.navigate(targetUrl).then(() => activeWindow.focus());
  }));
});
