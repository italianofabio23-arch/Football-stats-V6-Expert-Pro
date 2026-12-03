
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
  let duplicates = 0;
  let errors = 0;
  let blockedUntil = 0;

  
  const MIN_REQUEST_GAP = 6500;

  let nextRequestAt = 0;
  let pumpTimer = null;

  function pump() {

    if (pumpTimer !== null) return;

    while (
      active < MAX_PARALLEL &&
      queue.length > 0
    ) {

      
if (Date.now() < blockedUntil) {

  const recoveryWait =
    blockedUntil - Date.now() + 1000;

  console.info(
    "V118 Auto Recovery:",
    Math.ceil(recoveryWait / 1000),
    "secondi"
  );

  pumpTimer = setTimeout(() => {
    pumpTimer = null;
    pump();
  }, recoveryWait);

  return;
}
      

      const wait = nextRequestAt - Date.now();

      if (wait > 0) {
        pumpTimer = setTimeout(() => {
          pumpTimer = null;
          pump();
        }, wait);

        return;
      }

      const job = queue.shift();

      nextRequestAt =
        Date.now() + MIN_REQUEST_GAP;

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

  if (seconds > 90) {
    return Promise.reject(
      new Error(
        "API Guardian: pausa prolungata. " +
        "Motivo: " +
        (window.V6ApiLimitReason ||
          "Limite API")
      )
    );
  }

  console.info(
    "V118 - Richiesta in attesa:",
    seconds,
    "secondi"
  );
}
    

  console.info(
    "V118 - Richiesta in attesa:",
    seconds,
    "secondi"
  );
}
    

    
task = new Promise((resolve, reject) => {

  const job = {
    url,

    resolve: (data) => {
      clearTimeout(queueTimeout);
      resolve(data);
    },

    reject: (error) => {
      clearTimeout(queueTimeout);
      reject(error);
    }
  };

  const queueTimeout = setTimeout(() => {

    const index = queue.indexOf(job);

    if (index !== -1) {

      queue.splice(index, 1);

      job.reject(
        new Error(
          "V118: attesa API superiore a 180 secondi"
        )
      );
    }

  }, 180000);

  queue.push(job);
});
  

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
