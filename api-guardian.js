
"use strict";

// ========================================
// V6 FOOTBALL PRO - API GUARDIAN 2.0
// ========================================

window.V6ApiGuardian = (() => {

  const MAX_PARALLEL = 3;
  
  const TIMEOUT = 90000;

  const pending = new Map();
  const queue = [];

  let active = 0;
  let requests = 0;
  const requestsByType = {};
  let duplicates = 0;
  let errors = 0;
  let blockedUntil = 0;

  
  
  function pump() {

    while (
      active < MAX_PARALLEL &&
      queue.length > 0
    ) {

      const job = queue.shift();

      if (Date.now() < blockedUntil) {

        job.reject(
          new Error(
            "API Guardian: pausa richieste. " +
            (window.V6ApiLimitReason ||
              "Limite API")
          )
        );

        continue;
      }

      active++;

      execute(job).finally(() => {
        active--;
        pump();
      });
    }
  }
  
  

  async function execute(job) {

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      TIMEOUT
    );

    try {

      requests++;

try {
  const url = new URL(job.url, location.href);
  const path = url.searchParams.get("path") || "";

  let type = "Altre";

  if (path === "/fixtures/headtohead") {
    type = "H2H";
  } else if (path === "/fixtures/players" ||
             path === "/players") {
    type = "Giocatori";
  } else if (path === "/standings") {
    type = "Classifiche";
  } else if (path === "/teams/statistics") {
    type = "Statistiche";
  } else if (path === "/fixtures") {
    if (url.searchParams.has("id")) {
      type = "Risultati";
    } else if (url.searchParams.has("team")) {
      type = "Storico squadre";
    } else if (
      url.searchParams.get("status") === "FT"
    ) {
      type = "Storico campionati";
    } else {
      type = "Calendario";
    }
  }

  requestsByType[type] =
    (requestsByType[type] || 0) + 1;

} catch (e) {
  requestsByType.Altre =
    (requestsByType.Altre || 0) + 1;
}
      
      const response = await fetch(job.url, {
        cache: "no-store",
        signal: controller.signal
      });

      if (response.status === 429) {

window.V6ApiLimitReason =
  "HTTP 429 - Limite richieste API raggiunto";

console.warn(
  "V6 API GUARDIAN:",
  window.V6ApiLimitReason
);
        
        const retry = response.headers.get(
          "Retry-After"
        );

        const seconds = Number(retry);

        const delay = retry &&
          Number.isFinite(seconds)
          ? seconds * 1000
          : 60000;

        blockedUntil = Date.now() +
          Math.max(60000, delay);
      }

      const body = await response.text();

      if (!response.ok) errors++;

      try {

        const data = JSON.parse(body);
        const apiErrors = data?.errors || {};

        const rateError = Object.keys(apiErrors)
          .some(k =>
            /requests|rate.?limit/i.test(k)
          );

        if (rateError) {


window.V6ApiLimitReason =
  Object.entries(apiErrors)
    .map(([key, value]) =>
      key + ": " + String(value)
    )
    .join(" | ")
    .replace(/[<>&"']/g, "")
    .slice(0, 300);

console.warn(
  "V6 API LIMIT:",
  window.V6ApiLimitReason
);
          
          
          blockedUntil = Math.max(
            blockedUntil,
            Date.now() + 60000
          );
        }

      } catch {
        // La risposta sara' verificata dal motore.
      }

      job.resolve({
        body,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers
      });

    } catch (error) {

      errors++;

      job.reject(
        error.name === "AbortError"
          ? new Error("API Guardian: timeout")
          : error
      );

    } finally {

      clearTimeout(timer);
    }
  }

  
  function request(url) {

    if (Date.now() < blockedUntil) {

      const seconds = Math.ceil(
        (blockedUntil - Date.now()) / 1000
      );

      return Promise.reject(
        new Error(
          "API Guardian: protezione attiva. " +
          "Riprova tra " + seconds + " secondi. " +
          "Motivo: " +
          (window.V6ApiLimitReason ||
            "Limite API")
        )
      );
    }

    let task = pending.get(url);

    if (task) {

      duplicates++;

    } else {

      task = new Promise((resolve, reject) => {

        queue.push({
          url,
          resolve,
          reject
        });

      });

      pending.set(url, task);

      const cleanup = () => {
        pending.delete(url);
      };

      task.then(cleanup, cleanup);

      pump();
    }

    return task.then(data =>
      new Response(
        [204, 205, 304].includes(data.status)
          ? null
          : data.body,
        {
          status: data.status,
          statusText: data.statusText,
          headers: data.headers
        }
      )
    );
  }
  

  function getStats() {

    return {
      requests,
      byType: { ...requestsByType },
      duplicates,
      errors,
      active,
      queued: queue.length,

      blocked:
        Date.now() < blockedUntil,

      status:
        Date.now() < blockedUntil
          ? "PROTEZIONE ATTIVA"
          : "OPERATIVO"
    };
  }

  return {
    request,
    getStats
  };

})();

console.info("V6 PRO - API GUARDIAN 2.0 READY");
