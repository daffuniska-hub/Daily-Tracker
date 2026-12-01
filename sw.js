// ========================================
// DAILY CHECKLIST - SERVICE WORKER
// ========================================

// Nama cache aplikasi
const CACHE_NAME = "daily-checklist-v1";

// File yang akan disimpan ke cache
const FILES_TO_CACHE = [
"./",
"./index.html",
"./style.css",
"./script.js",
"./manifest.webmanifest",
"./icon.jpg"
];

// ========================================
// INSTALL SERVICE WORKER
// ========================================

self.addEventListener("install", (event) => {

event.waitUntil(
    caches.open(CACHE_NAME)
        .then((cache) => {
            return cache.addAll(FILES_TO_CACHE);
        })
);

// Mengaktifkan service worker baru
self.skipWaiting();

});

// ========================================
// ACTIVATE SERVICE WORKER
// ========================================

self.addEventListener("activate", (event) => {

event.waitUntil(
    caches.keys().then((cacheNames) => {

        return Promise.all(
            cacheNames.map((cacheName) => {

                // Menghapus cache versi lama
                if (cacheName !== CACHE_NAME) {
                    return caches.delete(cacheName);
                }

            })
        );

    })
);

// Mengambil kendali halaman
self.clients.claim();

});

// ========================================
// FETCH REQUEST
// ========================================

self.addEventListener("fetch", (event) => {

// Hanya menangani request GET
if (event.request.method !== "GET") {
    return;
}

// Mengabaikan request dari luar origin
if (new URL(event.request.url).origin !== self.location.origin) {
    return;
}

// Strategi Network First untuk halaman HTML
if (event.request.mode === "navigate") {

    event.respondWith(
        fetch(event.request)
            .then((response) => {

                // Simpan halaman terbaru ke cache
                const responseClone = response.clone();

                caches.open(CACHE_NAME).then((cache) => {
                    cache.put("./index.html", responseClone);
                });

                return response;

            })
            .catch(() => {

                // Jika offline, gunakan cache
                return caches.match(event.request)
                    .then((response) => {
                        return response || caches.match("./index.html");
                    });

            })
    );

    return;
}

// Strategi Cache First untuk file lainnya
event.respondWith(
    caches.match(event.request)
        .then((cachedResponse) => {

            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request);

        })
);

});