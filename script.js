"use strict";

/* =====================================================================
   SUPER MULTIPLICATIONS — POINT D'ENTRÉE
   ===================================================================== */

function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("Erreur Service Worker :", err);
    });
}

if (document.readyState === "complete") {
    registerServiceWorker();
} else {
    window.addEventListener("load", registerServiceWorker, { once: true });
}

function boot() {
    import("./js/main.js").catch((err) => {
        console.error("Erreur lors du chargement des modules :", err);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
    boot();
}