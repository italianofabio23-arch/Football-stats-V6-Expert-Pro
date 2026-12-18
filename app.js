"use strict";
// V125 PRO - INDEXEDDB SMART MEMORY

const V6_DB_NAME = "V6ProSmartMemory";
const V6_DB_STORE = "profiles";

function openV6SmartDB() {

  return new Promise((resolve, reject) => {

    const request = indexedDB.open(
      V6_DB_NAME, 1
    );

    request.onupgradeneeded = () => {

      const db = request.result;

      if (!db.objectStoreNames.contains(
        V6_DB_STORE
      )) {
        db.createObjectStore(V6_DB_STORE);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };

    request.onblocked = () => {
      reject(new Error("Database bloccato"));
    };
  });
}

async function saveV6SmartDB(key, value) {

  const db = await openV6SmartDB();

  try {

    await new Promise((resolve, reject) => {

      const tx = db.transaction(
        V6_DB_STORE, "readwrite"
      );

      tx.oncomplete = () => resolve();

      tx.onerror = () => reject(tx.error);

      tx.onabort = () => reject(
        tx.error || new Error(
          "Salvataggio interrotto"
        )
      );

      tx.objectStore(V6_DB_STORE)
        .put(value, key);
    });

  } finally {
    db.close();
  }
}

async function loadV6SmartDB(key) {

  const db = await openV6SmartDB();

  try {

    return await new Promise(
      (resolve, reject) => {

        const tx = db.transaction(
          V6_DB_STORE, "readonly"
        );

        const request = tx
          .objectStore(V6_DB_STORE)
          .get(key);

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = () => {
          reject(request.error);
        };

        tx.onabort = () => reject(
          tx.error
        );
      }
    );

  } finally {
    db.close();
  }
}
// V125 - SMART MEMORY BRIDGE

const v6SmartProfileCache = new Map();

function readV6SmartProfile(key) {

  if (v6SmartProfileCache.has(key)) {
    return v6SmartProfileCache.get(key);
  }

  return localStorage.getItem(key);
}

async function writeV6SmartProfile(key, value) {

  const raw = typeof value === "string"
    ? value
    : JSON.stringify(value);

  await saveV6SmartDB(key, raw);

  const verified = await loadV6SmartDB(key);

  if (verified !== raw) {
    throw new Error(
      "Verifica salvataggio IndexedDB fallita"
    );
  }

  v6SmartProfileCache.set(key, raw);
}
// V125 - SMART MEMORY MIGRATION

async function initV6SmartMemory() {

  const db = await openV6SmartDB();

  try {

    await new Promise((resolve, reject) => {

      const tx = db.transaction(
        V6_DB_STORE, "readonly"
      );

      const request = tx
        .objectStore(V6_DB_STORE)
        .openCursor();

      request.onsuccess = () => {

        const cursor = request.result;

        if (cursor) {

          v6SmartProfileCache.set(
            cursor.key,
            cursor.value
          );

          cursor.continue();
        }
      };

      tx.oncomplete = () => resolve();

      tx.onerror = () => reject(tx.error);

      tx.onabort = () => reject(
        tx.error || new Error(
          "Lettura memoria interrotta"
        )
      );
    });

  } finally {
    db.close();
  }

  const keys = Object.keys(localStorage)
    .filter(key =>
      /^v6_learning_profile_v7_\d+_\d+$/
        .test(key)
    );

  let migrated = 0;

  for (const key of keys) {

    if (v6SmartProfileCache.has(key))
      continue;

    const raw = localStorage.getItem(key);

    if (!raw) continue;

    await writeV6SmartProfile(key, raw);

    migrated++;
  }

  return {
    migrated,
    total: v6SmartProfileCache.size
  };
}
// V125 - AUTOMATIC MEMORY STARTUP

const v6SmartMemoryReady =
  initV6SmartMemory()
    .then(result => {

      console.info(
        "V125 SMART MEMORY OK",
        result
      );

      alert(
  "SMART MEMORY DIAGNOSTIC\n" +
  "Profili caricati: " + result.total +
  "\nProfili migrati: " + result.migrated
);

return result;
    })
    .catch(error => {
alert(
  "ERRORE CARICAMENTO MEMORIA: " +
  String(error)
);
      console.error(
        "V125 SMART MEMORY ERROR",
        error
      );

      return {
        migrated: 0,
        total: v6SmartProfileCache.size,
        error: error.message
      };
    });
// ==========================================
// FOOTBALL STATS V5 EXPERT
// BLOCCO 1 - Configurazione e controlli pagina
// ==========================================

const searchBtn = document.getElementById("searchBtn");
const resultsContainer = document.getElementById("resultsContainer");
const resultsInfo = document.getElementById("resultsInfo");
const matchesCount = document.getElementById("matchesCount");

const presetButtons = document.querySelectorAll(".preset");
const windowButtons = document.querySelectorAll(".window-btn");
const leagueCheckboxes = document.querySelectorAll(
  '.league-grid input[type="checkbox"]'
);
// V133 - CAMPIONATI CLEAN
const v133LeagueLabels = {
  SA: ["🇮🇹", "Serie A"],
  SERIE_B: ["🇮🇹", "Serie B"],
  PL: ["🇬🇧", "Premier"],
  CH: ["🇬🇧", "Championship"],
  PD: ["🇪🇸", "La Liga"],
  PD2: ["🇪🇸", "La Liga 2"],
  BL1: ["🇩🇪", "Bundesliga"],
  FL1: ["🇫🇷", "Ligue 1"],
  FL2: ["🇫🇷", "Ligue 2"],
  NL1: ["🇳🇱", "Eredivisie"],
  NL2: ["🇳🇱", "Eerste Div."],
  PT1: ["🇵🇹", "Portogallo"],
  TR1: ["🇹🇷", "Turchia"],
  SC1: ["🇬🇧", "Scozia"],
  CL: ["🏆", "Champions"],
  EL: ["🏆", "Europa League"],
  BSA: ["🇧🇷", "Brasile A"],
  BSB: ["🇧🇷", "Brasile B"],
  NO1: ["🇳🇴", "Norvegia"],
  SE1: ["🇸🇪", "Svezia"],
  CZ1: ["🇨🇿", "Rep. Ceca"],
  DK1: ["🇩🇰", "Danimarca"],
  BE1: ["🇧🇪", "Belgio"]
};

leagueCheckboxes.forEach(input => {
  const data = v133LeagueLabels[input.value];
  const label = input.closest("label");

  if (!data || !label) return;

  const flag = document.createElement("span");
  flag.className = "v133-flag";
  flag.textContent = data[0];
  flag.setAttribute("aria-hidden", "true");

  const name = document.createElement("span");
  name.className = "v133-league-name";
  name.textContent = data[1];

  label.replaceChildren(input, flag, name);
});
let selectedStrategy = "GG / BTTS";
let selectedDays = 1;
// ========================================
// V6 PRO - STORICO AFFIDABILITA' REALE
// ========================================

const V6_PRO_HISTORY_KEY =
  "v6_pro_prediction_history_v1";

function loadV6ProHistory() {
  try {
    const saved = localStorage.getItem(
      V6_PRO_HISTORY_KEY
    );

    const history = JSON.parse(saved || "[]");

    return Array.isArray(history) ? history : [];
  } catch (error) {
    console.warn("Errore lettura storico V6 Pro", error);
    return [];
  }
}

function saveV6ProHistory(history) {
  try {
    localStorage.setItem(
      V6_PRO_HISTORY_KEY,
      JSON.stringify(history)
    );
    return true;
  } catch (error) {
    console.warn("Errore salvataggio storico V6 Pro", error);
    return false;
  }
}
// V6 PRO - REGISTRAZIONE PRE-MATCH
function recordV6ProPrematchCandidates(candidates) {
  const history = loadV6ProHistory();
  const existing = new Set(history.map(x => x.id));
  let added = 0;

  for (const item of candidates || []) {
    const match = item?.match;
    if (!match) continue;

    const raw = match.raw || match;
    const fixtureId = Number(
      raw?.fixture?.id ?? raw?.id
    );

    const date = raw?.fixture?.date || match.date;
    const kickoff = Date.parse(date || "");
    const status = String(
      raw?.fixture?.status?.short || match.status || ""
    ).toUpperCase();

    if (!Number.isFinite(fixtureId) || fixtureId <= 0 ||
        !Number.isFinite(kickoff) ||
        kickoff <= Date.now() ||
        !["NS", "SCHEDULED", "TIMED"].includes(status)) {
      continue;
    }

        // V129 SMART DATA GUARDIAN
    const homePlayed =
      Number(match.expertData?.homePlayed);

    const awayPlayed =
      Number(match.expertData?.awayPlayed);

    if (
      !Number.isInteger(homePlayed) ||
      !Number.isInteger(awayPlayed) ||
      homePlayed < 8 ||
      awayPlayed < 8
    ) {
      continue;
  }

    for (const option of item.aiMarketOptions || []) {
      const market = String(option.label || "")
        .replace(/^🎯\s*/, "").trim();

      const probability = Number(option.value);
      const confidence = Number(option.confidence);

      
if (
    !(market.includes("+") ||
      (
        item.validationVersion === 129 &&
        [
          
"Casa Over 0.5 gol 1T",
"Trasferta Over 0.5 gol 1T",
"Casa Over 0.5 gol 2T",
"Trasferta Over 0.5 gol 2T",
          
          "Over 1.5 gol",
          "Gol Gol",
"Casa Over 0.5 gol",
"Trasferta Over 0.5 gol",
"No Gol",
          "Over 2.5 gol",
          "Under 2.5 gol"
        ].includes(market)
      )
    ) ||
  
          !Number.isFinite(probability) ||
          probability < 75 || probability > 100 ||
          !Number.isFinite(confidence) ||
          confidence < 75) continue;

      const id = `${fixtureId}|${market}`;
      if (existing.has(id)) continue;

      history.push({
        id,
        fixtureId,
        date,
                leagueId: match.raw?.league?.id ?? null,
        leagueName: match.raw?.league?.name ?? null,
        season: match.raw?.league?.season ?? null,
        validationVersion: item.validationVersion ?? null,
        homeSample: homePlayed,
        awaySample: awayPlayed,
        home: match.home,
        away: match.away,
        market,
        probability,
        confidence,
        createdAt: new Date().toISOString(),
        status: "pending",
        result: null,
        won: null
      });

      existing.add(id);
      added++;
    }
  }

    // V129 SMART HISTORY GUARDIAN
  if (added > 0) {
    const saved = saveV6ProHistory(history);
    window.v129HistoryStatus = saved
      ? "OK - Storico Combo salvato"
      : "ERRORE - Storico Combo non salvato";
    if (saved) {
      console.log(
        "V129 Combo registrate:", added,
        "| Totale storico:", history.length
      );
    } else {
      console.error(
        "V129 Errore salvataggio Combo"
      );
    }
  }
}
// ========================================
// V6 PRO - VERIFICA REALE MERCATI COMBO
// ========================================

function evaluateV6ProComboResult(
  market, homeGoals, awayGoals
) {
  const h = Number(homeGoals);
  const a = Number(awayGoals);

  if (
    !Number.isInteger(h) ||
    !Number.isInteger(a) ||
    h < 0 || a < 0
  ) {
    return null;
  }

  const total = h + a;
  const gg = h > 0 && a > 0;

  const rules = {
    "Casa Over 0.5 gol": h >= 1,
"Trasferta Over 0.5 gol": a >= 1,
    "No Gol": h === 0 || a === 0,
    "Gol Gol": gg,
    "Over 1.5 gol": total >= 2,
"Over 2.5 gol": total >= 3,
"Under 2.5 gol": total <= 2,
    "1X + Over 1.5": h >= a && total >= 2,
    "X2 + Over 1.5": a >= h && total >= 2,
    "1X + Over 2.5": h >= a && total >= 3,
    "X2 + Over 2.5": a >= h && total >= 3,
    "GG + Over 2.5": gg && total >= 3,
    "12 + Over 2.5": h !== a && total >= 3,
    "1 + Over 2.5": h > a && total >= 3,
    "2 + Over 1.5": a > h && total >= 2,
    "X2 + GG": a >= h && gg
  };

  const key = String(market || "")
    .replace(/^🎯\s*/, "")
    .trim();

  return Object.prototype.hasOwnProperty.call(
    rules, key
  ) ? rules[key] : null;
}

// V6 PRO - VERIFICA ESITI ANOMALIE
function evaluateV6GoalAnomaly(item, fixture) {
  if (
    fixture?.fixture?.status?.short !== "FT"
  ) return null;

  const full = fixture?.score?.fulltime;
  const half = fixture?.score?.halftime;

  function valid(n) {
    return Number.isInteger(n) && n >= 0;
  }

  if (
    !valid(full?.home) ||
    !valid(full?.away)
  ) return null;

  let h = full.home;
  let a = full.away;

  if (item.period === "1T" ||
      item.period === "2T") {

    if (
      !valid(half?.home) ||
      !valid(half?.away) ||
      half.home > full.home ||
      half.away > full.away
    ) return null;

    if (item.period === "1T") {
      h = half.home;
      a = half.away;
    } else {
      h = full.home - half.home;
      a = full.away - half.away;
    }

  } else if (item.period !== "FT") {
    return null;
  }

  const total = h + a;
  let won = null;

  switch (item.market) {
    case "Casa Over 0.5 gol":
      won = h > 0;
      break;

    case "Trasferta Over 0.5 gol":
      won = a > 0;
      break;

    case "Gol Gol":
      won = h > 0 && a > 0;
      break;

    case "No Gol":
      won = h === 0 || a === 0;
      break;

    default:
      const m = String(item.market).match(
        /^(Over|Under) (\d+\.\d+) gol$/
      );

      if (m) {
        const line = Number(m[2]);

        won = m[1] === "Over"
          ? total > line
          : total < line;
      }
  }

  if (typeof won !== "boolean") return null;

  return {
    won,
    home: h,
    away: a
  };
}


// ========================================
// V6 PRO - RECUPERO RISULTATI REALI
// ========================================

async function fetchV6ProFixtureById(fixtureId) {
  const id = Number(fixtureId);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  const url =
    `${BACKEND}/api/football?path=%2Ffixtures&id=${id}`;

  const response = await window.V6ApiGuardian.request(url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(
      `Errore API risultati: ${response.status}`
    );
  }

  const data = await response.json();

  const errors = data.errors || [];

if (Object.keys(errors).length > 0) {
  throw new Error(
    "API-Football: " +
    JSON.stringify(errors).slice(0, 350)
  );
}

  const fixtures = Array.isArray(data.response)
    ? data.response
    : [];

  return fixtures.find(game =>
    Number(game?.fixture?.id) === id
  ) || null;
}
// ========================================
// V6 PRO - AGGIORNAMENTO ESITI REALI
// ========================================

// V6 PRO - AGGIORNAMENTO STORICO PROGRESSIVO
let v6ProHistoryCheckRunning = false;

// V6 PRO - STORICO ESITI ANOMALIE
function loadV6GoalAnomalyHistory() {
  try {
    const history = JSON.parse(
      localStorage.getItem(
        "v6_pro_goal_anomalies_history_v1"
      ) || "[]"
    );

    return Array.isArray(history)
      ? history : [];

  } catch (error) {
    console.warn("V6 Storico Anomalie:", error);
    return [];
  }
}

function settleV6GoalAnomalies(fixture) {
  try {
    const id = Number(fixture?.fixture?.id);

    if (!Number.isSafeInteger(id) ||
        id <= 0) return 0;

    const history = loadV6GoalAnomalyHistory();

    let updated = 0;

    for (const item of history) {
      if (
        Number(item.fixtureId) !== id ||
        item.status !== "pending"
      ) continue;

      const created = Date.parse(item.createdAt);
      const kickoff = Date.parse(item.date);
      const actualKickoff = Date.parse(
        fixture?.fixture?.date || ""
      );

      if (
        !Number.isFinite(created) ||
        !Number.isFinite(kickoff) ||
        !Number.isFinite(actualKickoff) ||
        created >= kickoff ||
        created >= actualKickoff
      ) continue;

      const result =
        evaluateV6GoalAnomaly(item, fixture);

      if (!result) continue;

      item.won = result.won;

      item.result = {
        home: result.home,
        away: result.away
      };

      item.status = "settled";
      item.settledAt = new Date().toISOString();

      updated++;
    }

    if (updated > 0) {
      localStorage.setItem(
        "v6_pro_goal_anomalies_history_v1",
        JSON.stringify(history)
      );
    }

    return updated;

  } catch (error) {
    console.warn("V6 Esiti Anomalie:", error);
    return 0;
  }
}


async function updateV6ProHistoryResults() {
  if (v6ProHistoryCheckRunning) return;
  // Protezione limite richieste API
  const pauseUntil = Number(
    localStorage.getItem("v6_pro_api_pause_until")
  ) || 0;

  if (Date.now() < pauseUntil) {
    console.warn(
      "V6 Pro: verifica sospesa per limite API"
    );
    return;
  }
  v6ProHistoryCheckRunning = true;

  try {
    const now = Date.now();

        const due = [
      ...loadV6ProHistory(),
      ...loadV6GoalAnomalyHistory()
    ]
      .filter(item => {
        const kickoff = Date.parse(item.date || "");
        const id = Number(item.fixtureId);

        return item.status === "pending" &&
          Number.isInteger(id) && id > 0 &&
          Number.isFinite(kickoff) &&
          now >= kickoff + 10800000;
      })
      .sort((a, b) =>
        Date.parse(a.date) - Date.parse(b.date)
      );

    const ids = [...new Set(
      due.map(item => Number(item.fixtureId))
    )];

    if (!ids.length) return;
    // V6 PRO - RISPARMIO CHIAMATE RISULTATI
    const lastCheckKey =
      "v6_pro_history_last_check_v1";

    const lastCheck = Number(
      localStorage.getItem(lastCheckKey)
    ) || 0;

    // Massimo una verifica automatica ogni 60 minuti
    if (Date.now() - lastCheck < 60 * 60 * 1000) {
      return;
    }

    localStorage.setItem(
      lastCheckKey,
      String(Date.now())
    );
    // Non ricontrolla sempre le stesse partite
    const cursorKey = "v6_pro_check_cursor_v1";

    const cursor = Math.max(
      0,
      Number(localStorage.getItem(cursorKey)) || 0
    ) % ids.length;

    const batch = [];

    for (let i = 0; i < Math.min(3, ids.length); i++) {
      batch.push(ids[(cursor + i) % ids.length]);
    }

    localStorage.setItem(
      cursorKey,
      String((cursor + batch.length) % ids.length)
    );

    for (const fixtureId of batch) {
      try {
        const fixture = await fetchV6ProFixtureById(
          fixtureId
        );

        if (
          String(
            fixture?.fixture?.status?.short || ""
          ).toUpperCase() !== "FT"
        ) {
          continue;
        }
        // V6 PRO - VERIFICA ANOMALIE GOL
        settleV6GoalAnomalies(fixture);
        const h = fixture.goals?.home;
        const a = fixture.goals?.away;

        if (h == null || a == null) continue;

        const homeGoals = Number(h);
        const awayGoals = Number(a);

        if (
          !Number.isInteger(homeGoals) ||
          !Number.isInteger(awayGoals) ||
          homeGoals < 0 ||
          awayGoals < 0
        ) {
          continue;
        }

        // Rilegge lo storico prima di ogni salvataggio
        const history = loadV6ProHistory();
        let updated = 0;

        for (const item of history) {
          if (
            Number(item.fixtureId) !== fixtureId ||
            item.status !== "pending"
          ) {
            continue;
          }

          const kickoff = Date.parse(item.date || "");
          const created = Date.parse(item.createdAt || "");

          // Accetta soltanto pronostici pre-match
          if (
            !Number.isFinite(kickoff) ||
            !Number.isFinite(created) ||
            created >= kickoff
          ) {
            continue;
          }

          
// V130 HALF TIME RESULT ENGINE
const halfMarket = String(item.market || "")
  .match(/^(Casa Over 0\.5 gol|Trasferta Over 0\.5 gol) (1T|2T)$/);

let won;
let resultHome = homeGoals;
let resultAway = awayGoals;

if (halfMarket) {

  const result = evaluateV6GoalAnomaly({
    market: halfMarket[1],
    period: halfMarket[2]
  }, fixture);

  if (!result) continue;

  won = result.won;
  resultHome = result.home;
  resultAway = result.away;

} else {

  won = evaluateV6ProComboResult(
    item.market,
    homeGoals,
    awayGoals
  );

}

if (typeof won !== "boolean") continue;

item.won = won;
item.result = {
  home: resultHome,
  away: resultAway
};
          
          item.status = "settled";
          item.settledAt = new Date().toISOString();

          updated++;
        }

        // Salva immediatamente ogni partita verificata
        if (updated > 0) {
                    const saved = saveV6ProHistory(history);

          window.v129HistoryStatus = saved
            ? "OK - Risultati Combo aggiornati"
            : "ERRORE - Risultati non salvati";

          if (saved) {
            console.log(
              "V129 Esiti verificati:",
              fixtureId,
              updated
            );
          } else {
            console.error(
              "V129 Errore salvataggio esiti",
              fixtureId
            );
          }
        }

          } catch (error) {
        console.warn(
          "V6 Pro - Verifica non riuscita:",
          fixtureId,
          error
        );

        if (/ratelimit|too many requests|429/i.test(
          String(error?.message || "")
        )) {
          localStorage.setItem(
            "v6_pro_api_pause_until",
            String(Date.now() + 60 * 60 * 1000)
          );

          console.warn(
            "Limite API: verifica sospesa per 60 minuti"
          );

          break;
        }
      }
    }

  } finally {
    v6ProHistoryCheckRunning = false;
  }
}
// ========================================
// V6 PRO - PANNELLO AFFIDABILITA' REALE
// ========================================

// V6 PRO - AFFIDABILITA ANOMALIE
function renderV6GoalAnomalyReliability() {
  const history = loadV6GoalAnomalyHistory();

  const settled = history.filter(x =>
    x.status === "settled" &&
    typeof x.won === "boolean"
  );

  const pending = history.filter(x =>
    x.status === "pending"
  );

  const wins = settled.filter(x => x.won).length;
  const losses = settled.length - wins;

  const rate = settled.length
    ? (100 * wins / settled.length).toFixed(1) + "%"
    : "N/D";

  
  const groups = new Map();

  for (const x of settled) {
    const key = x.market + " | " + x.period;

    if (!groups.has(key)) {
      groups.set(key, {
        n: 0,
        wins: 0,
        strengthSum: 0,
        leagueSum: 0
      });
    }

    if (
      !Number.isFinite(x.strength) ||
      !Number.isFinite(x.leagueFrequency)
    ) continue;

    const g = groups.get(key);

    g.n++;
    if (x.won) g.wins++;

    g.strengthSum += x.strength;
    g.leagueSum += x.leagueFrequency;
  }

  const rows = [...groups.entries()]
    .filter(([key, g]) => g.n > 0)
    .sort((a, b) => b[1].n - a[1].n)
    .map(([key, g]) => {
      const actual = 100 * g.wins / g.n;
      const historical = g.strengthSum / g.n;
      const baseline = g.leagueSum / g.n;

      const difference = actual - baseline;

      let label = "⏳ Raccolta dati";

      if (g.n >= 30) {
        label = difference >= 10
          ? "🟢 Vantaggio storico osservato"
          : difference >= 0
            ? "🟡 Da monitorare"
            : "🔴 Sotto la media campionato";
      }

      return `
        <div class="market-box">
          <strong>${escapeHtml(key)}</strong>

          <p>Esiti positivi: ${g.wins}/${g.n}</p>

          <p>Frequenza storica:
            ${historical.toFixed(1)}%</p>

          <p>Media campionato:
            ${baseline.toFixed(1)}%</p>

          <p>Successo osservato:
            ${actual.toFixed(1)}%</p>

          <p>Scostamento reale:
            ${difference.toFixed(1)} punti %</p>

          <strong>${label}</strong>
        </div>
      `;
    }).join("");
  

  return `
    <div class="market-box"
      style="border:2px solid #22c55e;">

      <h3 style="color:#22c55e;">
        🔬 AFFIDABILITA ANOMALIE V6
      </h3>

      <p>Segnali registrati: ${history.length}</p>
      <p>⏳ In attesa: ${pending.length}</p>
      <p>📊 Verificati: ${settled.length}</p>
      <p>🟢 Positivi: ${wins}</p>
      <p>🔴 Negativi: ${losses}</p>
      <p>Successo osservato: ${rate}</p>

      <div class="market-box">
        <button type="button" onclick="
          (() => {
            const history =
              loadV6GoalAnomalyHistory();

            if (!history.length) {
              alert('Storico anomalie vuoto.');
              return;
            }

            const data = JSON.stringify({
              format: 'v6-pro-anomalies-v1',
              exportedAt: new Date().toISOString(),
              history
            }, null, 2);

            const blob = new Blob([data], {
              type: 'application/json'
            });

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;

            link.download =
              'v6-pro-anomalie-' +
              new Date().toISOString().slice(0, 10) +
              '.json';

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() =>
              window.URL.revokeObjectURL(url), 2000
            );
          })();
        ">
          💾 SCARICA BACKUP ANOMALIE
        </button>
      </div>


      <div class="market-box">
        <strong>📂 RIPRISTINA STORICO ANOMALIE</strong>

        <input type="file"
          accept=".json,application/json"
          style="width:100%;margin-top:10px;"
          onchange="(async (input) => {
            try {
              const file = input.files[0];
              if (!file) return;

              const data = JSON.parse(
                await file.text()
              );

              if (
                data.format !== 'v6-pro-anomalies-v1' ||
                !Array.isArray(data.history)
              ) {
                throw new Error('Backup non valido');
              }

              const key =
                'v6_pro_goal_anomalies_history_v1';

              const history = JSON.parse(
                localStorage.getItem(key) || '[]'
              );

              if (!Array.isArray(history)) {
                throw new Error('Storico locale non valido');
              }

              const existing = new Set(
                history.map(x => x.id)
              );

              let added = 0;

              for (const x of data.history) {
                if (
                  !x ||
                  !Number.isSafeInteger(x.fixtureId) ||
                  x.fixtureId <= 0 ||
                  typeof x.market !== 'string' ||
                  !['FT','1T','2T'].includes(x.period) ||
                  x.id !== x.fixtureId + '|' +
                    x.period + '|' + x.market ||
                  !['pending','settled'].includes(x.status) ||
                  !Number.isFinite(Date.parse(x.date)) ||
                  !Number.isFinite(Date.parse(x.createdAt)) ||
                  Date.parse(x.createdAt) >= Date.parse(x.date) ||
                  !Number.isFinite(x.strength) ||
                  x.strength < 80 ||
                  x.strength > 100 ||
                  !Number.isFinite(x.leagueFrequency) ||
                  x.leagueFrequency < 0 ||
                  x.leagueFrequency > 100 ||
                  (x.status === 'settled' &&
                    typeof x.won !== 'boolean')
                ) continue;

                if (existing.has(x.id)) continue;

                history.push(x);
                existing.add(x.id);
                added++;
              }

              localStorage.setItem(
                key, JSON.stringify(history)
              );

              alert('Anomalie recuperate: ' + added);

              const panel = document.getElementById(
                'v6-pro-reliability-panel'
              );

              if (panel) {
                panel.outerHTML =
                  renderV6ProReliabilityPanel();
              }

            } catch (error) {
              alert('Errore ripristino: ' + error.message);
            } finally {
              input.value = '';
            }
          })(this)">
      </div>


      ${rows}

    </div>
  `;
}


function renderV6ProReliabilityPanel() {
  const history = loadV6ProHistory();

  const settled = history.filter(item =>
    item.status === "settled" &&
    typeof item.won === "boolean"
  );

  const pending = history.filter(item =>
    item.status === "pending"
  );

  const wins = settled.filter(item => item.won).length;
  const losses = settled.length - wins;

  const fixtures = new Set(
    settled.map(item => item.fixtureId)
  ).size;

  const pendingFixtures = new Set(
    pending.map(item => item.fixtureId)
  ).size;

  const hitRate = settled.length
    ? (wins / settled.length * 100).toFixed(1)
    : "—";

  const markets = new Map();

  for (const item of settled) {
    const key = String(item.market || "").trim();
    if (!key) continue;

    if (!markets.has(key)) {
      markets.set(key, {
        count: 0,
        wins: 0,
        predictedSum: 0,
        predictedCount: 0
      });
    }

    const data = markets.get(key);
    data.count++;

    if (item.won) data.wins++;

    const probability = Number(item.probability);

    if (Number.isFinite(probability)) {
      data.predictedSum += probability;
      data.predictedCount++;
    }
  }

  const rows = [...markets.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([market, data]) => {
      const actual = (
        data.wins / data.count * 100
      ).toFixed(1);

      const predicted = data.predictedCount
        ? (
            data.predictedSum /
            data.predictedCount
          ).toFixed(1)
        : "—";

      const label = data.count < 30
        ? "⏳ Campione limitato"
        : "📊 Storico da monitorare";

      return `
        <div class="market-box">
          <strong>${escapeHtml(market)}</strong>
          <div>✅ ${data.wins}/${data.count} vinte</div>
          <div>📈 Successo reale: ${actual}%</div>
          <div>🧠 Previsione media: ${predicted}%</div>
          <div>${label}</div>
        </div>
      `;
    }).join("");

  return `
    <article class="match-card"
      id="v6-pro-reliability-panel">

      <div class="teams">
        🛡️ V6 PRO - CONTROLLO AFFIDABILITÀ
      </div>
      ${renderV6GoalAnomalyReliability()}
      <div class="market-box">
        ✅ Mercati verificati: ${settled.length}
        <div>⚽ Partite distinte: ${fixtures}</div>
        <div>🟢 Vinti: ${wins}</div>
        <div>🔴 Persi: ${losses}</div>
        <div>📊 Successo osservato: ${hitRate}${settled.length ? "%" : ""}</div>
      </div>
      <div class="market-box"
        style="border:1px solid #38bdf8;">

        <h3 style="color:#38bdf8;">
          🛡️ SMART HISTORY GUARDIAN
        </h3>

        <p>Combo registrate: ${history.length}</p>

        <p>In attesa: ${pending.length}</p>

        <p>Verificate: ${settled.length}</p>

        <p>${escapeHtml(
          window.v129HistoryStatus ||
          "Nessun nuovo salvataggio in questa sessione"
        )}</p>

      </div>
      <div class="market-box">
        ⏳ Mercati in attesa: ${pending.length}
        <div>Partite in attesa: ${pendingFixtures}</div>
      </div>
            <div class="market-box">
        <button type="button" onclick="
          (() => {
                      try {
              const history = loadV6ProHistory();

              if (!history.length) {
                alert('Storico vuoto');
                return;
              }

              const data = JSON.stringify({
                format: 'v6-pro-history-v1',
                exportedAt: new Date().toISOString(),
                history: history
              }, null, 2);

              const blob = new Blob([data], {
                type: 'application/json'
              });

              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');

              link.href = url;
              link.download =
                'v6-pro-storico-' +
                new Date().toISOString().slice(0,10) +
                '.json';

              document.body.appendChild(link);
              link.click();

              setTimeout(() => {
                link.remove();
                window.URL.revokeObjectURL(url);
              }, 60000);

              alert('Richiesta download inviata: ' +
                history.length + ' Combo');

            } catch (error) {
              alert('Errore backup: ' + error.message);
            }
          })();
        ">
          💾 SCARICA BACKUP STORICO
        </button>
      </div>
                       <div class="market-box">
        <button type="button" onclick="(async (btn) => {
          const out = btn.nextElementSibling;

          try {
            const history = loadV6ProHistory();

            if (!history.length) {
              out.textContent = 'Storico vuoto.';
              return;
            }

            if (typeof CompressionStream !== 'function') {
              out.textContent =
                'Compressione non supportata.';
              return;
            }

            const data = JSON.stringify({
              format: 'v6-pro-history-v1',
              exportedAt: new Date().toISOString(),
              history
            });

            const stream = new Blob([data])
              .stream()
              .pipeThrough(new CompressionStream('gzip'));

            const bytes = new Uint8Array(
              await new Response(stream).arrayBuffer()
            );

            let binary = '';

            for (let i = 0; i < bytes.length; i += 4096) {
              binary += String.fromCharCode(
                ...bytes.subarray(i, i + 4096)
              );
            }

            const backup =
              'V6PRO-GZIP-1|' +
              history.length + '|' +
              btoa(binary) + '|FINE';

            const area = document.createElement('textarea');
            area.value = backup;
            area.readOnly = true;
            area.rows = 4;
            area.style.width = '100%';

            out.replaceChildren(area);

            let copied = false;

            try {
              await navigator.clipboard.writeText(backup);
              copied = true;
            } catch (error) {
              area.focus();
              area.select();

              try {
                copied = document.execCommand('copy');
              } catch (e) {}
            }

            const message = document.createElement('div');

            message.textContent = copied
              ? '✅ Backup compresso copiato: ' +
                history.length + ' mercati.'
              : 'Seleziona e copia il testo compresso.';

            out.prepend(message);

          } catch (error) {
            out.textContent =
              'Errore compressione: ' + error.message;
          }
        })(this)">
          📋 COPIA BACKUP COMPRESSO
        </button>
        <div style="margin-top:10px;">
          Backup completo in formato GZIP Base64.
        </div>
      </div> 
        <div class="market-box">
        <button type="button" onclick="(async (btn) => {
          const out = btn.nextElementSibling;
          const due = loadV6ProHistory()
            .filter(x => {
              const time = Date.parse(x.date || '');
              return x.status === 'pending' &&
                Number(x.fixtureId) > 0 &&
                Number.isFinite(time) &&
                Date.now() >= time + 10800000;
            });

          const unique = [...new Map(
            due.map(x => [Number(x.fixtureId), x])
          ).values()].sort((a, b) =>
            Date.parse(a.date) - Date.parse(b.date)
          );

          out.textContent =
            'Partite da controllare: ' + unique.length;

          if (!unique.length) {

  const next = loadV6ProHistory()
    .filter(x =>
      x.status === 'pending' &&
      Number(x.fixtureId) > 0 &&
      Number.isFinite(Date.parse(x.date))
    )
    .map(x =>
      Date.parse(x.date) + 10800000
    )
    .sort((a,b) => a-b)[0];

  out.textContent = next
    ? 'Partite da controllare: 0. ' +
      'Prossima verifica disponibile: ' +
      new Date(next).toLocaleString(
        'it-IT',
        {timeZone:'Europe/Rome'}
      )
    : 'Nessuna partita in attesa valida.';

  return;
}

          const samples = [
            unique[0],
            unique[Math.floor(unique.length / 2)],
            unique[unique.length - 1]
          ].filter((x, i, arr) =>
            arr.findIndex(y =>
              y.fixtureId === x.fixtureId
            ) === i
          );

          btn.disabled = true;

          for (const item of samples) {
            try {
              const game = await fetchV6ProFixtureById(
                item.fixtureId
              );

              const status =
                game?.fixture?.status?.short || 'ASSENTE';

              const goals = game
                ? String(game.goals?.home ?? '?') +
                  '-' +
                  String(game.goals?.away ?? '?')
                : 'N/D';

              out.textContent +=
                ' | ID ' + item.fixtureId +
                ': ' + status +
                ' (' + goals + ')';
              // Diagnosi mercato e storico V6 Pro
              const saved = loadV6ProHistory()
                .filter(x =>
                  Number(x.fixtureId) ===
                  Number(item.fixtureId)
                );

              const first = saved[0];

              const verdict =
                first && status === 'FT'
                  ? evaluateV6ProComboResult(
                      first.market,
                      game.goals?.home,
                      game.goals?.away
                    )
                  : null;

              out.textContent +=
                ' | Mercati: ' + saved.length +
                ' | Mercato: ' +
                String(first?.market || 'NESSUNO') +
                ' | Valutazione: ' + String(verdict) +
                ' | Stato storico: ' +
                String(first?.status || 'ASSENTE');
            } catch (error) {
              out.textContent +=
                ' | ID ' + item.fixtureId +
                ': ERRORE ' + error.message;
            }
          }

          btn.disabled = false;
        })(this)">
          🧪 TEST API RISULTATI V6 PRO
        </button>

        <div style="margin-top:10px;overflow-wrap:anywhere;">
          Premi per verificare i risultati.
        </div>
      </div>
      ${rows || `
        <div class="market-box">
          Storico reale ancora insufficiente.
          Servono partite concluse e verificate.
        </div>
      `}

      <div class="market-box">
        ℹ️ Statistiche dei mercati candidati IA,
        non necessariamente giocati.
        Mercati della stessa partita sono correlati.
        Le percentuali storiche non garantiscono
        i risultati futuri.
      </div>

    </article>
  `;
}
// Selezione strategia
presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    presetButtons.forEach((btn) => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    selectedStrategy = button.textContent.trim();
  });
});

// Selezione finestra temporale
windowButtons.forEach((button) => {
  button.addEventListener("click", () => {
    windowButtons.forEach((btn) => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    selectedDays = Number(button.dataset.days) || 1;
  });
});
// Avvia la ricerca quando premi "Cerca partite"
searchBtn.addEventListener("click", async () => {
  showLoading();

  try {
    await Promise.race([
  v6SmartMemoryReady,
  new Promise(resolve =>
    setTimeout(resolve, 5000)
  )
]);

const selectedLeagues = getSelectedLeagues();

    if (!selectedLeagues.length) {
      showEmpty("Seleziona almeno un campionato.");
      return;
    }

    const games = await fetchAllFixtures();
    const filteredGames = filterSelectedLeagues(games);
    const normalizedMatches = normalizeFixtures(filteredGames);

    await renderMatches(normalizedMatches);

  } catch (error) {
    console.error("Errore ricerca partite:", error);

    showError(
      error?.message || "Errore durante il caricamento delle partite."
    );

  } finally {
    stopLoading();
  }
});
// Restituisce i campionati selezionati
function getSelectedLeagues() {
  return [...leagueCheckboxes]
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.value);
}

// Conversione sicura in numero
function safeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
                          }
// ==========================================
// BLOCCO 2 - Utility e gestione interfaccia
// ==========================================

// Protezione del testo inserito nell'HTML
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[char];
  });
}

// Limita una percentuale tra 0 e 100
function clampPercent(value) {
  return Math.max(
    0,
    Math.min(100, Math.round(safeNumber(value)))
  );
}

// Colore della percentuale
function percentClass(value) {
  const percent = clampPercent(value);

  if (percent >= 80) return "high";
  if (percent >= 65) return "medium";
  return "low";
}

// Formatta una data per la visualizzazione
function formatMatchDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}


// V118 - Stato caricamento intelligente

let v118LoadingTimer = null;

function showLoading() {

  clearInterval(v118LoadingTimer);

  const startedAt = Date.now();

  const initialRequests =
    window.V6ApiGuardian?.getStats()?.requests || 0;

  searchBtn.disabled = true;

  searchBtn.textContent =
    "⏳ Analisi in corso...";

  resultsInfo.textContent =
    `Analisi ${selectedStrategy} su ${selectedDays} giorni...`;

  matchesCount.textContent = "0 partite";

  resultsContainer.innerHTML = `
    <div class="empty-state" id="v118Progress">
      ⏳ Preparazione analisi...
    </div>
  `;

  v118LoadingTimer = setInterval(() => {

    const api =
      window.V6ApiGuardian?.getStats() || {};

    const elapsed = Math.floor(
      (Date.now() - startedAt) / 1000
    );

    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    const time =
      minutes + "m " + seconds + "s";

    const sent = Math.max(
      0,
      (api.requests || 0) - initialRequests
    );

    const status = api.blocked
      ? "🛡️ Pausa API - Ripresa automatica"
      : "🟢 Analisi in corso";

    searchBtn.textContent =
      "⏳ Analisi... " + time;

    const panel =
      document.getElementById("v118Progress");

    if (panel) {
      panel.innerHTML = `
        <h3>${status}</h3>
        <p>Tempo trascorso: ${time}</p>
        <p>Richieste inviate: ${sent}</p>
        <p>Richieste in coda: ${api.queued || 0}</p>
        <p>Richieste attive: ${api.active || 0}</p>
        <p>Smart Rate Control 118</p>
      `;
    }

  }, 1000);
}

function stopLoading() {

  clearInterval(v118LoadingTimer);

  v118LoadingTimer = null;

  searchBtn.disabled = false;

  searchBtn.textContent =
  "🔍 Cerca partite";
}


// Nessun risultato
function showEmpty(message) {
  matchesCount.textContent = "0 partite";
  resultsInfo.textContent = message;

  resultsContainer.innerHTML = `
    <div class="empty-state">
      ${escapeHtml(message)}
    </div>
  `;
}

// Gestione errori
function showError(message) {
  matchesCount.textContent = "0 partite";
  resultsInfo.textContent = "Errore durante l'analisi.";

  resultsContainer.innerHTML = `
    <div class="empty-state">
      ❌ ${escapeHtml(message)}
    </div>
  `;
                             }
// ==========================================
// BLOCCO 3 - Schede risultati e percentuali
// ==========================================

function getStrategyKey() {
  const strategy = selectedStrategy.toLowerCase();

  if (strategy.includes("over")) return "over25";
  if (strategy.includes("under")) return "under25";
  if (strategy.includes("corner")) return "corners";
  if (strategy.includes("cartell")) return "cards";

  return "btts";
}

function getStrategyLabel() {
  const key = getStrategyKey();

  const labels = {
    btts: "GG / BTTS",
    over25: "Over 2.5",
    under25: "Under 2.5",
    corners: "Corner",
    cards: "Cartellini"
  };

  return labels[key] || "Pronostico";
}

function getMainProbability(match) {
  const key = getStrategyKey();

  if (!match.probabilities) return 0;

  return clampPercent(
    match.probabilities[key]
  );
}

function renderMarketBox(label, value) {
  const percent = clampPercent(value);

  return `
    <div class="market-box">
      <span>${escapeHtml(label)}</span>

      <div class="market-value ${percentClass(percent)}">
        ${percent}%
      </div>
    </div>
  `;
}
function renderXgBox(label, value) {
  const number = Number(value);

  const xg =
    Number.isFinite(number)
      ? number.toFixed(2)
      : "—";

  return `
    <div class="market-box">
      <span>${escapeHtml(label)}</span>

      <div class="market-value">
        ${xg}
      </div>
    </div>
  `;
}
function getExpertPrediction(probabilities, match = null) {
  if (!probabilities) {
    return {
      label: "Nessun pronostico",
      value: 0
    };
  }

  const options = [
    { label: "🏠 1 Casa", value: probabilities.homeWin },
    { label: "🤝 X Pareggio", value: probabilities.draw },
    { label: "✈️ 2 Ospite", value: probabilities.awayWin },
    { label: "⚽ GG / BTTS", value: probabilities.btts },
    { label: "🔥 Over 2.5", value: probabilities.over25 },
    { label: "🛡️ Under 2.5", value: probabilities.under25 }
  ];

  const best = options.reduce((best, current) => {
  return Number(current.value) > Number(best.value)
    ? current
    : best;
});

if (Number(best.value) < 65) {
  return {
    label: "⚠️ Nessun pronostico forte",
    value: best.value
  };
}

if (Number(best.value) >= 80) {
  const topConfidence = match
    ? calculateConfidenceScore(match, { value: best.value })
    : 0;

  if (topConfidence >= 80) {
    return {
      label: `📊 MODELLO 80+ • ${best.label}`,
      value: best.value
    };
  }
}

if (Number(best.value) >= 70) {
  return {
    label: `🟠 Forte • ${best.label}`,
    value: best.value
  };
}

return {
  label: `🟡 Discreto • ${best.label}`,
  value: best.value
};
}
// ========================================
// V6 - CONFIDENCE SCORE 0-100
// ========================================
function calculateConfidenceScore(match, expertPrediction) {
  const probability = Number(expertPrediction?.value);

  if (!Number.isFinite(probability)) {
    return 0;
  }

  const data = match?.expertData || {};

  const homePlayed = Number(data.homePlayed) || 0;
  const awayPlayed = Number(data.awayPlayed) || 0;

  // Usa il campione più debole tra casa e trasferta
  const minPlayed = Math.min(homePlayed, awayPlayed);

  // Qualità campione:
  // poche partite = fiducia ridotta
  // da circa 8 partite in poi = campione forte
  const sampleScore = Math.min(
    100,
    40 + minPlayed * 7.5
  );

  const homeXg = Number(match?.xg?.home);
  const awayXg = Number(match?.xg?.away);

  let xgReliability = 100;

  if (
    !Number.isFinite(homeXg) ||
    !Number.isFinite(awayXg)
  ) {
    xgReliability = 40;
  } else {
    // Penalizza valori arrivati quasi ai limiti
    // di sicurezza del modello
    if (
      homeXg <= 0.16 ||
      awayXg <= 0.16 ||
      homeXg >= 4.49 ||
      awayXg >= 4.49
    ) {
      xgReliability -= 25;
    }
  }

  const leagueAverage = Number(data.leagueAverage);

  const leagueScore =
    Number.isFinite(leagueAverage) &&
    leagueAverage > 0
      ? 100
      : 50;

  // Probabilità pronostico = 55%
  // Quantità dati = 30%
  // Affidabilità xG = 10%
  // Dati campionato = 5%
  const confidence =
    probability * 0.55 +
    sampleScore * 0.30 +
    xgReliability * 0.10 +
    leagueScore * 0.05;

  return Math.max(
    0,
    Math.min(100, Math.round(confidence))
  );
}
  // ========================================
// V6 - FILTRO ANTI-FALSE TOP
// ========================================

function evaluateV6AntiFalse(
  expertPrediction,
  confidenceScore,
  match = null
) {

  const probability = clampPercent(
    expertPrediction?.value
  );

  const confidence = clampPercent(
    confidenceScore
  );

  const score = Math.min(
    probability, confidence
  );

  function reject(reason) {

    return {
      status: "not-top",
      score,
      label: "🔴 NO BET • " + reason
    };
  }

  if (!match?.expertData) {
    return reject("Dati insufficienti");
  }

  const kickoff = Date.parse(
    match.raw?.fixture?.date || match.date || ""
  );

  if (
    !Number.isFinite(kickoff) ||
    kickoff <= Date.now()
  ) {
    return reject("Partita non pre-match");
  }

  const status = String(
    match.raw?.fixture?.status?.short || ""
  ).toUpperCase();

  if (!["NS", "TIMED", "SCHEDULED"].includes(status)) {
    return reject("Stato partita non valido");
  }

  const homePlayed =
    Number(match.expertData.homePlayed) || 0;

  const awayPlayed =
    Number(match.expertData.awayPlayed) || 0;

  if (Math.min(homePlayed, awayPlayed) < 8) {
    return reject("Campione insufficiente");
  }

  if (
    !Number.isFinite(match.xg?.home) ||
    !Number.isFinite(match.xg?.away) ||
    match.xg.home <= 0 ||
    match.xg.away <= 0
  ) {
    return reject("xG non disponibili");
  }

  if (probability < 75 || confidence < 80) {
    return reject("Soglie modello non superate");
  }

  const label = String(
    expertPrediction?.label || ""
  ).toLowerCase();

  let market = "";

  
if (label.includes("casa over 0.5")) {
  market = "Casa Over 0.5 gol";
} else if (label.includes("trasferta over 0.5")) {
  market = "Trasferta Over 0.5 gol";
} else if (label.includes("no gol")) {
  
  market = "No Gol";
} else if (label.includes("btts")) {
    market = "Gol Gol";
  } else if (label.includes("over 1.5")) {
  market = "Over 1.5 gol";
} else if (label.includes("over 2.5")) {
    market = "Over 2.5 gol";
  } else if (label.includes("under 2.5")) {
    market = "Under 2.5 gol";
  }

  if (!market) {
    return reject("Mercato non validato");
  }

  const anomalies = Array.isArray(
    match.goalAnomalies
  ) ? match.goalAnomalies : [];

  const evidence = anomalies.find(a =>

    a.market === market &&
    a.period === (
  label.endsWith("1t") ? "1T" :
  label.endsWith("2t") ? "2T" : "FT"
) &&
    a.status === "BASELINE_PASS" &&

    a.homeSamples >= 8 &&
    a.awaySamples >= 8 &&
    a.leagueSamples >= 40 &&
    a.difference >= 15

  );

  if (!evidence) {
    return reject("Anomalia non confermata");
  }

  return {

    status: "almost-top",
    score,

    label:
      "🟠 SEGNALE DA VALIDARE • " +
      "Anomalia +" +
      evidence.difference.toFixed(1) +
      " punti %"

  };
}

// ==========================================
// V6 - BOX POSSIBILI MARCATORI
// ==========================================

function renderScorerCandidates(match) {
  const homeCandidates =
    Array.isArray(match?.scorerCandidates?.home)
      ? match.scorerCandidates.home
      : [];

  const awayCandidates =
    Array.isArray(match?.scorerCandidates?.away)
      ? match.scorerCandidates.away
      : [];
console.log("🔎 DEBUG MARCATORI", {
  partita: `${match.home} - ${match.away}`,
  scorerCandidates: match.scorerCandidates,
  casa: homeCandidates.length,
  ospite: awayCandidates.length
});
  const candidates = [
    ...homeCandidates,
    ...awayCandidates
  ]
    .sort(
      (a, b) =>
        Number(b.probability) -
        Number(a.probability)
    )
    .slice(0, 2);

  if (!candidates.length) {
    return `
      <div
        class="market-box"
        style="grid-column: 1 / -1;"
      >
        <span>⚽ POSSIBILI MARCATORI</span>

        <div class="market-value">
          ⚠️ Dati giocatori insufficienti
        </div>
      </div>
    `;
  }

  return `
    <div
      class="market-box"
      style="grid-column: 1 / -1;"
    >
      <span>⚽ POSSIBILI MARCATORI V6</span>

      ${candidates.map((player) => `
        <div
          style="
            margin-top:12px;
            padding-top:10px;
            border-top:1px solid var(--border);
          "
        >
          <div
            style="
              display:flex;
              justify-content:space-between;
              gap:10px;
              align-items:center;
            "
          >
            <strong>
              ${escapeHtml(
                player.name || "Giocatore"
              )}
            </strong>

            <strong
              class="market-value ${percentClass(
                player.probability
              )}"
            >
              ${clampPercent(
                player.probability
              )}%
            </strong>
          </div>

          <small>
            ${escapeHtml(
              player.teamName || ""
            )}
            • ${escapeHtml(
              player.teamSide || ""
            )}
            <br>

            🔥 Gol ultime ${player.appearances || 0}:
            ${Number(player.recentGoals) || 0}

            • 🎯 Tiri:
            ${Number(player.shots) || 0}

            • Tiri in porta:
            ${Number(player.shotsOn) || 0}

            <br>

            ⏱️ Media:
            ${Number(player.avgMinutes) || 0} min

            • 🤝 Gol H2H:
            ${Number(player.h2hGoals) || 0}

            • xG giocatore:
            ${Number(player.playerXg || 0).toFixed(2)}
          </small>
        </div>
      `).join("")}
    </div>
  `;
}
function renderMatchCard(match) {
  const home = escapeHtml(match.home || "Casa");
  const away = escapeHtml(match.away || "Ospite");
  const league = escapeHtml(match.league || "Campionato");
  const date = formatMatchDate(match.date);

  const probabilities = match.probabilities || {};

  const mainProbability = getMainProbability(match);
  const mainLabel = getStrategyLabel();
  const expertPrediction = getExpertPrediction(probabilities, match);
  const confidenceScore = calculateConfidenceScore(match, expertPrediction);
  const v6AntiFalse = evaluateV6AntiFalse(
  expertPrediction,
  confidenceScore, match
);
  return `
    <article class="match-card">

      <div class="match-top">
        <div class="match-league">
          ${league}
        </div>

        <div class="match-date">
          ${escapeHtml(date)}
        </div>
      </div>

      <div class="teams">
        ⚽ ${home} - ${away}
      </div>
${match.upsetRisk?.score != null ? `
  <div class="market-box">
    <strong>🧠 MOTIVAZIONE E RISCHIO SORPRESA</strong>

<p>
  📊 Punti in classifica:
  ${home}: ${match.homePoints ?? "N/D"} |
  ${away}: ${match.awayPoints ?? "N/D"}
</p>
<p>
  📈 Differenza punti:
  ${match.homePoints != null && match.awayPoints != null
    ? Math.abs(Number(match.homePoints) - Number(match.awayPoints))
    : "N/D"}
</p>

    <p>
      🏠 ${home}:
      ${escapeHtml(match.homeMotivation?.reason || "N/D")}
      (${match.homeMotivation?.score ?? "N/D"}/100)
    </p>

    <p>
      ✈️ ${away}:
      ${escapeHtml(match.awayMotivation?.reason || "N/D")}
      (${match.awayMotivation?.score ?? "N/D"}/100)
    </p>

    <p>
      ⚠️ Rischio sorpresa:
      <strong>
        ${escapeHtml(match.upsetRisk.level)}
        (${match.upsetRisk.score}/100)
      </strong>
    </p>

    <small>
      ${escapeHtml(match.upsetRisk.reason)}
    </small>
  </div>
` : `
  <div class="market-box">
    🧠 Analisi motivazionale: dati insufficienti
  </div>
`}
      <div class="market-grid">
${renderMarketBox(
  `🔥 Pronostico Expert: ${expertPrediction.label}`,
  expertPrediction.value
)}
${renderMarketBox(
  "🎯 Confidence Score",
  confidenceScore
)}

        ${renderMarketBox(
          mainLabel,
          mainProbability
        )}
        <div class="market-box">
  <span>🛡️ Anti-False 2.0</span>

  <div class="market-value">
    ${escapeHtml(v6AntiFalse.label)}
  </div>

  <small>
    Score ${v6AntiFalse.score}/100
  </small>
</div>

      ${mainLabel !== "GG / BTTS"
  ? renderMarketBox("GG / BTTS", probabilities.btts)
  : ""}

${mainLabel !== "Over 2.5"
  ? renderMarketBox("Over 2.5", probabilities.over25)
  : ""}

<div class="stats-fixed-grid">

  <div class="stat-xg-home">
    ${renderXgBox("xG Casa", match.xg?.home)}
  </div>

  <div class="stat-draw">
    ${renderMarketBox("🤝 X Pareggio", probabilities.draw)}
  </div>

  <div class="stat-xg-away">
    ${renderXgBox("xG Ospite", match.xg?.away)}
  </div>

  <div class="stat-home">
    ${renderMarketBox("🏠 1 Casa", probabilities.homeWin)}
  </div>

  <div class="stat-away">
    ${renderMarketBox("✈️ 2 Ospite", probabilities.awayWin)}
  </div>

  ${mainLabel !== "Under 2.5"
    ? `<div class="stat-under">
        ${renderMarketBox("Under 2.5", probabilities.under25)}
       </div>`
    : ""}

</div>
${renderScorerCandidates(match)}
      </div>

    </article>
  `;
}
// ==========================================
// BLOCCO 4F - Collegamento xG -> Poisson
// ==========================================

async function enrichMatchWithExpertData(match) {
  try {
    // Il fixture originale API-Football è salvato in raw
    const sourceGame = match.raw || match;

    // V6 PRO - MOTORE STORICO GOL REALI
    const goalProfile =
      await buildV6MatchGoalProfile(sourceGame);

    
    
    const goalCandidates =
      detectV6GoalAnomalies(goalProfile);

    let leagueGoalProfile = null;
    let goalAnomalies = [];

    if (goalCandidates.length > 0) {
      try {
        const leagueFixtures =
          await fetchV6LeagueGoalHistory(
            sourceGame?.league?.id,
            sourceGame?.league?.season
          );

        leagueGoalProfile =
          summarizeV6LeagueGoals(
            leagueFixtures,
            goalProfile.homeId,
            goalProfile.awayId
          );

        for (const c of goalCandidates) {
          const h =
            leagueGoalProfile.home[c.period];

          const a =
            leagueGoalProfile.away[c.period];

          if (!h || !a ||
              h.n < 40 || a.n < 40) continue;

          let baseline = null;

          if (c.market === "Casa Over 0.5 gol") {
            baseline = h.scored;
          } else if (
            c.market === "Trasferta Over 0.5 gol"
          ) {
            baseline = a.scored;
          } else if (c.market === "Gol Gol") {
            baseline = h.btts;
          } else if (c.market === "No Gol") {
            baseline = h.noBtts;
          } else {
            const m = c.market.match(
              /^(Over|Under) (\d+\.\d+) gol$/
            );

            if (m) {
              const type = m[1].toLowerCase();
              baseline = h[type]?.[m[2]];
            }
          }

          if (!baseline ||
              baseline.n < 40 ||
              !Number.isFinite(baseline.percent)) {
            continue;
          }

          const difference =
            c.strength - baseline.percent;

          if (difference < 15) continue;

          goalAnomalies.push({
            ...c,
            leagueFrequency: baseline.percent,
            leagueSamples: baseline.n,
            difference,
            status: "BASELINE_PASS"
          });
        }

        goalAnomalies.sort(
          (a, b) => b.difference - a.difference
        );

      } catch (error) {
        console.warn("V6 League Filter:", error);
      }
    }

    match = {
      ...match,
      goalProfile,
      goalCandidates,
      leagueGoalProfile,
      goalAnomalies
    };
    
    

    
    // Calcolo xG Casa / Ospite
    const xgData =
      await calculateExpectedGoals(sourceGame);

    // Se non abbiamo dati sufficienti,
    // lasciamo la partita invariata
    if (!xgData) {
      return match;
    }

    // Trasforma gli xG in probabilità Poisson
    const probabilities =
      calculatePoissonProbabilities(
        xgData.homeExpectedGoals,
        xgData.awayExpectedGoals
      );
    
    // ======================================
// V6 - POSSIBILI MARCATORI
// ======================================
// I marcatori non devono mai bloccare xG e probabilità.

const homeTeamId =
  Number(sourceGame?.teams?.home?.id);

const awayTeamId =
  Number(sourceGame?.teams?.away?.id);

let scorerCandidates = {
  home: [],
  away: []
};

try {

  if (
    
localStorage.getItem("V130_SCORERS_ENABLED") === "1" &&
Number.isFinite(homeTeamId) &&
    
    Number.isFinite(awayTeamId)
  ) {

    const [
      homeRecentFixtures,
      awayRecentFixtures,
      h2hFixtures
    ] = await Promise.all([
      fetchScorerRecentFixtures(
        homeTeamId,
        2
      ),

      fetchScorerRecentFixtures(
        awayTeamId,
        2
      ),

      fetchScorerHeadToHead(
        homeTeamId,
        awayTeamId,
        2
      )
    ]);

    const [
      homeScorers,
      awayScorers
    ] = await Promise.all([
      buildScorerCandidates(
        homeTeamId,
        homeRecentFixtures,
        h2hFixtures,
        xgData.homeExpectedGoals,
        sourceGame?.league?.season
      ),

      buildScorerCandidates(
        awayTeamId,
        awayRecentFixtures,
        h2hFixtures,
        xgData.awayExpectedGoals,
        sourceGame?.league?.season
      )
    ]);

    scorerCandidates = {
      home: homeScorers.map(
        (player) => ({
          ...player,
          teamSide: "Casa",
          teamName:
            sourceGame?.teams?.home?.name ||
            match.home
        })
      ),

      away: awayScorers.map(
        (player) => ({
          ...player,
          teamSide: "Ospite",
          teamName:
            sourceGame?.teams?.away?.name ||
            match.away
        })
      )
    };
  }

} catch (scorerError) {

  console.warn(
    "Errore marcatori V6 isolato:",
    scorerError
  );

  scorerCandidates = {
    home: [],
    away: []
  };
}
    return {
      ...match,

      probabilities,

      xg: {
        home: xgData.homeExpectedGoals,
        away: xgData.awayExpectedGoals
      },

      scorerCandidates,

      homeMotivation: xgData.homeMotivation,
      awayMotivation: xgData.awayMotivation,

homePoints: xgData.homePoints ?? null,
awayPoints: xgData.awayPoints ?? null,
      
      upsetRisk: calculateUpsetRisk(
  xgData.homeMotivation,
  xgData.awayMotivation,
  probabilities.homeWin,
  probabilities.awayWin,
  xgData.homePoints ?? null,
  xgData.awayPoints ?? null
),

      expertData: xgData
    };

  } catch (error) {
    console.error(
      "Errore analisi V5:",
      error
    );

    return match;
  }
  }
// V133 - MERCATI PUBBLICI PRO
function v133ProAllowedMarket(market) {
  return [
    "Over 1.5 gol", "Over 2.5 gol", "Gol Gol",
    "1 Casa", "X Pareggio", "2 Ospite",
    "Casa Over 1.5 gol", "Trasferta Over 1.5 gol"
  ].includes(market);
}

function v133ProPublicMarkets(match) {
  const f = match.raw?.fixture;

  if (!["NS", "TIMED", "SCHEDULED"].includes(f?.status?.short) ||
      !(Date.parse(f?.date) > Date.now())) return [];

  const p = match.probabilities || {};
  const data = match.expertData || {};
  const rows = new Map();

  function add(market, value, evidence) {
    if (!v133ProAllowedMarket(market) ||
        !Number.isFinite(value) ||
        value < 70 || value > 100 ||
        rows.has(market)) return;

    rows.set(market, {market, value, evidence});
  }

  function teamOver15(lambda) {
    return Number.isFinite(lambda) && lambda > 0
      ? 100 * (1 - Math.exp(-lambda) * (1 + lambda))
      : NaN;
  }

  if (Number(data.homePlayed) >= 8 &&
      Number(data.awayPlayed) >= 8 &&
      Number.isFinite(match.xg?.home) &&
      Number.isFinite(match.xg?.away) &&
      match.xg.home > 0 && match.xg.away > 0) {

    for (const [market, value] of [
      ["Over 1.5 gol", p.over15],
      ["Over 2.5 gol", p.over25],
      ["Gol Gol", p.btts],
      ["1 Casa", p.homeWin],
      ["X Pareggio", p.draw],
      ["2 Ospite", p.awayWin],
      ["Casa Over 1.5 gol", teamOver15(match.xg.home)],
      ["Trasferta Over 1.5 gol", teamOver15(match.xg.away)]
    ]) add(market, value, "Stima");
  }

  for (const d of match.goalAnomalies || []) {
    if (d.period !== "FT" ||
        d.status !== "BASELINE_PASS" ||
        !(d.homeSamples >= 8 && d.awaySamples >= 8 &&
          d.leagueSamples >= 40) ||
        !Number.isFinite(d.frequencyHome) ||
        !Number.isFinite(d.frequencyAway)) continue;

    if (!rows.has(d.market) &&
        d.frequencyHome <= 100 && d.frequencyAway <= 100) {
      add(d.market,
        Math.min(d.frequencyHome, d.frequencyAway),
        "Frequenza storica");
    }
  }

  return [...rows.values()].sort((a, b) => b.value - a.value);
    // V133 - SCHERMATA RISULTATI CLEAN
function renderV133ProClean(matches) {

  function title(market, match) {
    if (market === "Casa Over 1.5 gol")
      return match.home + " Over 1.5 gol";
    if (market === "Trasferta Over 1.5 gol")
      return match.away + " Over 1.5 gol";
    return market;
  }

  function flag(match) {
    const country = match.raw?.league?.country;
    return ({
      Italy: "🇮🇹", England: "🇬🇧", Scotland: "🇬🇧",
      Spain: "🇪🇸", Germany: "🇩🇪", France: "🇫🇷",
      Netherlands: "🇳🇱", Portugal: "🇵🇹",
      Turkey: "🇹🇷", Brazil: "🇧🇷", Norway: "🇳🇴",
      Sweden: "🇸🇪", "Czech Republic": "🇨🇿",
      Denmark: "🇩🇰", Belgium: "🇧🇪", World: "🏆"
    })[country] || "⚽";
  }

  const approved = (window.v86FootballCandidates || [])
    .filter(r => r.statisticalValidated === true &&
      v133ProAllowedMarket(r.market) &&
      Number.isFinite(r.modelProbability) &&
      r.modelProbability >= 75 && r.modelProbability <= 100 &&
      Date.parse(r.kickoff) > Date.now());

  const key = (id, market) => String(id) + "|" + market;

  const approvedKeys = new Set(approved.map(r =>
    key(r.fixtureId, r.market)
  ));

  const proposed = matches.map(match => ({
    match,
    markets: v133ProPublicMarkets(match).filter(r =>
      !approvedKeys.has(key(match.raw?.fixture?.id, r.market))
    )
  })).filter(r => r.markets.length);

  return `
    <div style="grid-column:1/-1;">
      <section class="market-box"
        style="border-color:#22c55e;">
        <h3 style="color:#22c55e;margin:0 0 12px;">
          🟢 APPROVATE DAL SISTEMA (${approved.length})
        </h3>
        ${approved.length ? approved.map(r => `
          <div class="match-card" style="margin-top:8px;">
            <small>${escapeHtml(r.league)} ·
              ${escapeHtml(formatMatchDate(r.kickoff))}</small>
            <p><strong>${escapeHtml(r.home)} – ${escapeHtml(r.away)}</strong></p>
            <p>${escapeHtml(title(r.market, r))}
              <strong style="color:#22c55e;">
                ${Math.round(r.modelProbability)}%
              </strong>
            </p>
          </div>`).join("") :
          "<p>Nessun segnale supera tutti i controlli.</p>"}
        <small>Controlli statistici, non garanzia di esito.</small>
      </section>

      <h3>Partite proposte (${proposed.length})</h3>

      <p class="panel-note">
        Da studiare · Frequenze e stime ≥70%
      </p>

      ${proposed.length ? proposed.map(({match, markets}) => `
        <article class="match-card" style="margin-top:10px;">
          <div class="match-league">
            ${flag(match)} ${escapeHtml(match.league)} ·
            ${escapeHtml(formatMatchDate(match.date))}
          </div>

          <div class="teams" style="margin-top:10px;">
            ${escapeHtml(match.home)} – ${escapeHtml(match.away)}
          </div>

          ${markets.map(r => `
            <div style="display:flex;align-items:center;
              justify-content:space-between;gap:12px;
              padding:12px 0;border-top:1px solid #334155;">
              <div>
                ${escapeHtml(title(r.market, match))}
                <div style="color:#94a3b8;font-size:12px;">
                  ${escapeHtml(r.evidence)}
                </div>
              </div>

              <strong style="color:#fbbf24;font-size:20px;">
                ${Math.round(r.value)}%
              </strong>
            </div>`).join("")}
        </article>`).join("") :
        "<p>Nessun mercato disponibile con i criteri richiesti.</p>"}
    </div>`;
}                              }
async function renderMatches(matches) {
  if (!Array.isArray(matches) || !matches.length) {
    showEmpty(
      "Nessuna partita soddisfa i filtri selezionati."
    );
    return;
  }
resultsInfo.textContent = "🧠 Analisi Expert V5 in corso...";

const enrichedMatches = [];

for (let i = 0; i < matches.length; i += 4) {
  const batch = matches.slice(i, i + 4);

  const batchResults = await Promise.all(
    batch.map(enrichMatchWithExpertData)
  );

  enrichedMatches.push(...batchResults);
}

matches = enrichedMatches;
  matchesCount.textContent =
    `${matches.length} ${matches.length === 1 ? "partita" : "partite"}`;

  resultsInfo.textContent =
    `Calcio • ${selectedDays} ` +
    `${selectedDays === 1 ? "giorno" : "giorni"} • ` +
    `${matches.length} risultati`;

  // V6 PRO - MEMORIA ANOMALIE PRE-MATCH
  try {
    const historyKey =
      "v6_pro_goal_anomalies_history_v1";

    const history = JSON.parse(
      localStorage.getItem(historyKey) || "[]"
    );

    if (!Array.isArray(history)) {
      throw new Error("Storico anomalie non valido");
    }

    const existing = new Set(
      history.map(x => x.id)
    );

    let added = 0;

    for (const match of matches) {
      const raw = match.raw || match;
      const fixtureId = Number(raw?.fixture?.id);
      const date = raw?.fixture?.date;
      const kickoff = Date.parse(date || "");
      const status = String(
        raw?.fixture?.status?.short || ""
      ).toUpperCase();

      const now = Date.now();

      if (
        !Number.isSafeInteger(fixtureId) ||
        fixtureId <= 0 ||
        !Number.isFinite(kickoff) ||
        kickoff <= now ||
        !["NS", "TIMED", "SCHEDULED"].includes(status)
      ) continue;

      for (const a of match.goalAnomalies || []) {
        if (a.status !== "BASELINE_PASS") continue;

        const id =
          fixtureId + "|" + a.period + "|" + a.market;

        if (existing.has(id)) continue;

        history.push({
          ...a,
          id,
          fixtureId,
          date,
          home: match.home,
          away: match.away,
          createdAt: new Date(now).toISOString(),
          status: "pending",
          result: null,
          won: null
        });

        existing.add(id);
        added++;
      }
    }

    if (added > 0) {
      localStorage.setItem(
        historyKey,
        JSON.stringify(history)
      );
    }

    console.log("V6 Anomalie registrate:", added);

  } catch (error) {
    console.warn("V6 Memoria Anomalie:", error);
  }

  
  // V6 PRO - SCANNER ANOMALIE STATISTICHE
  const anomalyRows = matches.flatMap(match =>
    (match.goalAnomalies || [])
      .filter(a => a.status === "BASELINE_PASS")
      .map(a => ({
        ...a,
        home: match.home,
        away: match.away
      }))
  ).sort((a, b) =>
    b.difference - a.difference ||
    b.strength - a.strength
  );

  const anomalyScanner = `
    <div class="match-card"
      style="border:2px solid #22c55e;
             margin-bottom:15px;">

      <h3 style="color:#22c55e;">
        🔬 V6 PRO - ANOMALIE STATISTICHE
      </h3>

      <p>Partite analizzate: ${matches.length}</p>
      <p>Segnali rilevati: ${anomalyRows.length}</p>

      ${anomalyRows.length === 0
        ? `<p>Nessuna anomalia supera i filtri.</p>`
        : anomalyRows.slice(0, 12).map(a => `
          <div class="market-box"
            style="margin:8px 0;padding:12px;">

            <strong>
              ⚽ ${escapeHtml(a.home)}
              - ${escapeHtml(a.away)}
            </strong>

            <p style="color:#22c55e;font-size:17px;">
              ${escapeHtml(a.market)}
              | ${escapeHtml(a.period)}
            </p>

            <p>
              Frequenza storica:
              ${a.strength.toFixed(1)}%
            </p>

            <p>
              Casa: ${a.homeHits}/${a.homeSamples}
              | Ospite: ${a.awayHits}/${a.awaySamples}
            </p>

            <p>
              Campionato:
              ${a.leagueFrequency.toFixed(1)}%
              (${a.leagueSamples} partite)
            </p>

            <strong style="color:#22c55e;">
              Scostamento:
              +${a.difference.toFixed(1)} punti %
            </strong>

            <p><small>Segnale storico da validare</small></p>

          </div>
        `).join("")}

    </div>
  `;

  
  
  // Mantiene la raccolta dello storico Combo
  try {
    renderRiskyExpertSlip(matches);
  } catch (error) {
    console.warn("Storico Combo:", error);
  }

  
  
  const technicalHtml = renderV6SimulationAgent(matches);

resultsContainer.innerHTML =
  renderV133ProClean(matches) +
  `<details class="match-card" style="grid-column:1/-1;">
    <summary style="color:#94a3b8;cursor:pointer;">
      ⚙️ Area tecnica e storico
    </summary>
    ${technicalHtml}
    ${renderV6ProReliabilityPanel()}
  </details>`;
  
  
  
saveV6LastScan(matches);
// V6 PRO - CONTROLLO AUTOMATICO ESITI
updateV6ProHistoryResults()
  .then(() => {
    const panel = document.querySelector(
      "#v6-pro-reliability-panel"
    );

    if (panel) {
      panel.outerHTML =
        renderV6ProReliabilityPanel();
    }
  })
  .catch(error => {
    console.warn(
      "V6 Pro - Aggiornamento storico non riuscito:",
      error
    );
  });
  // V6 STUDIO TV - Esportazione pronostici gol
  try {
    const studioMatches = matches.map(match => {
      const p = match.probabilities || {};
      const sampleSize = Math.min(
        Number(match.expertData?.homePlayed) || 0,
        Number(match.expertData?.awayPlayed) || 0
      );

      const values = [
        ["over25", "Over 2.5 gol", p.over25],
        ["gg", "GG / BTTS", p.btts],
        ["1x2", "1 Casa", p.homeWin],
        ["1x2", "X Pareggio", p.draw],
        ["1x2", "2 Ospite", p.awayWin]
      ];

      return {
        home: match.home,
        away: match.away,
        date: String(match.date || "").slice(0, 10),
        league: String(match.league || ""),
        markets: values
          .filter(([, , v]) => Number.isFinite(Number(v)))
          .map(([key, label, v]) => ({
            category: "goals",
            key,
            label,
            probability: Number(v),
            confidence: calculateConfidenceScore(
              match, { value: Number(v) }
            ),
            sampleSize
          }))
      };
    });

    localStorage.setItem(
      "v6_studio_pro_feed_v1",
      JSON.stringify({
        generatedAt: new Date().toISOString(),
        matches: studioMatches
      })
    );
  } catch (error) {
    console.warn("V6 Studio TV:", error);
  }
  
    }
function renderTop80Slip(matches) {
const picks = matches
  .map((match) => {
    const prediction =
      getExpertPrediction(match.probabilities, match);

    const confidenceScore =
      calculateConfidenceScore(match, prediction);

    const antiFalse =
      evaluateV6AntiFalse(
        prediction,
        confidenceScore, match
      );

    return {
      match,
      prediction,
      confidenceScore,
      antiFalse
    };
  })
  
  .filter(item =>
    Number(item.match?.expertData?.homePlayed) >= 6 &&
    Number(item.match?.expertData?.awayPlayed) >= 6 &&
    item.antiFalse.status === "top"
  )
  
  .sort(
    (a, b) =>
      Number(b.antiFalse.score) -
        Number(a.antiFalse.score) ||
      Number(b.prediction.value) -
        Number(a.prediction.value)
  )
  .slice(0, 3);

  if (picks.length === 0) {
    return `
      <article class="match-card">
        <div class="teams">
          🔥 SCHEDINA TOP 80+
        </div>
        <div class="market-box">
          <span>Nessuna schedina TOP disponibile</span>
        </div>
      </article>
    `;
  }
const combinedTop80Odds = picks.reduce(
  (total, { prediction }) => {
    const probability = Number(prediction.value);

    if (!Number.isFinite(probability) || probability <= 0) {
      return total;
    }

    return total * (100 / probability);
  },
  1
);
  return `
    <article class="match-card">
      <div class="teams">
      ${picks.length === 1 ? "🔥 MIGLIORE TOP TROVATO" : "🔥 SCHEDINA TOP 80+"}
      </div>

      <div class="market-grid">
        ${picks.map(({ match, prediction, antiFalse }) => `
          <div class="market-box">
            <span>
              ${escapeHtml(match.home)} -
              ${escapeHtml(match.away)}
              <br>
              ${escapeHtml(prediction.label)}
              <br>
🛡️ Score Anti-False ${antiFalse.score}/100
            </span>

            <div class="market-value">
  ${clampPercent(prediction.value)}%
  <br>
  <span style="font-size:0.75em">
    Quota stimata ${(100 / Number(prediction.value)).toFixed(2)}
  </span>
</div>
          </div>
        `).join("")}
      </div>
      <div class="market-box" style="margin-top:16px;">
  <span>💰 Quota totale stimata</span>
  <div class="market-value">
    ${combinedTop80Odds.toFixed(2)}
  </div>
</div>
<div class="market-box" style="margin-top:12px;">
  <span>💶 Puntata</span>

  <input
    type="number"
    min="1"
    step="1"
    value="10"
    style="width:100%;margin:10px 0;padding:10px;border-radius:8px;"
    oninput="this.nextElementSibling.textContent='Vincita potenziale €' + ((Number(this.value) || 0) * ${Number(combinedTop80Odds.toFixed(2))}).toFixed(2)"
  >

  <div class="market-value">
    Vincita potenziale €${(10 * Number(combinedTop80Odds.toFixed(2))).toFixed(2)}
  </div>
</div>
    </article>
  `;
}
function teamOver05FromXg(xg) {
  const lambda = Number(xg);

  if (!Number.isFinite(lambda) || lambda <= 0) {
    return 0;
  }

  return clampPercent(
    (1 - Math.exp(-lambda)) * 100
  );
}

function teamOver15FromXg(xg) {
  const lambda = Number(xg);

  if (!Number.isFinite(lambda) || lambda <= 0) {
    return 0;
  }

  return clampPercent(
    (
      1 -
      Math.exp(-lambda) * (1 + lambda)
    ) * 100
  );
}

function calculateV6ComboProbabilities(homeXg, awayXg) {
  const h = Number(homeXg);
  const a = Number(awayXg);

  if (
    !Number.isFinite(h) || !Number.isFinite(a) ||
    h <= 0 || a <= 0
  ) {
    return null;
  }

  const homeLambda = Math.max(0.05, Math.min(6, h));
  const awayLambda = Math.max(0.05, Math.min(6, a));

  
const markets = {
  "1X + Over 1.5": 0,
  "X2 + Over 1.5": 0,
  "1X + Over 2.5": 0,
  "X2 + Over 2.5": 0,
  "GG": 0,
  "GG + Over 2.5": 0,
  "12 + Over 2.5": 0,
  "1 + Over 2.5": 0,
  "2 + Over 1.5": 0,
  "X2 + GG": 0
};
  

  for (let homeGoals = 0; homeGoals <= 25; homeGoals++) {
    const homeP = poissonProbability(homeGoals, homeLambda);

    for (let awayGoals = 0; awayGoals <= 25; awayGoals++) {
      const awayP = poissonProbability(awayGoals, awayLambda);
      const p = homeP * awayP * 100;
      const total = homeGoals + awayGoals;
      const bothScore = homeGoals > 0 && awayGoals > 0;

      if (homeGoals >= awayGoals && total >= 2) {
        markets["1X + Over 1.5"] += p;
      }
      if (awayGoals >= homeGoals && total >= 2) {
        markets["X2 + Over 1.5"] += p;
      }
      if (homeGoals >= awayGoals && total >= 3) {
        markets["1X + Over 2.5"] += p;
      }
      if (awayGoals >= homeGoals && total >= 3) {
        markets["X2 + Over 2.5"] += p;
      }
      if (bothScore) {
        markets["GG"] += p;
      }
      if (bothScore && total >= 3) {
        markets["GG + Over 2.5"] += p;
      }
      if (homeGoals !== awayGoals && total >= 3) {
        markets["12 + Over 2.5"] += p;
      }
      
if (homeGoals > awayGoals && total >= 3) {
  markets["1 + Over 2.5"] += p;
}

if (awayGoals > homeGoals && total >= 2) {
  markets["2 + Over 1.5"] += p;
}

if (awayGoals >= homeGoals && bothScore) {
  markets["X2 + GG"] += p;
}
      
    }
  }

  for (const key of Object.keys(markets)) {
    markets[key] = clampPercent(markets[key]);
  }

  return markets;
}
// ========================================
// AGENTE IA V6 PRO - AUTOMATICO E MANUALE
// ========================================

const AI_AGENT_MODES = {
  AUTOMATIC: "automatic",
  MANUAL: "manual"
};

let aiAgentMode = AI_AGENT_MODES.AUTOMATIC;

const AI_AGENT_BET_TYPES = {
  SINGLE: "single",
  DOUBLE: "double"
};

let aiAgentBetType = AI_AGENT_BET_TYPES.SINGLE;

function calculateAiAgentScore(prediction, match = null) {
  const probability = Number(prediction.value);
  const confidence = Number(prediction.confidence);
  const xg = Number(prediction.xg);

const marketLabel = String(prediction.label || "");
const upsetRisk = match?.upsetRisk?.score;
  
  if (
    !Number.isFinite(probability) ||
    !Number.isFinite(confidence)
  ) {
    return 0;
  }

  const probabilityScore = probability * 0.45;
  const confidenceScore = confidence * 0.35;
  const xgScore = Number.isFinite(xg)
    ? Math.min(Math.max(xg, 0) / 4, 1) * 20
    : 0;

  
const homeWin = Number(match?.probabilities?.homeWin);
const awayWin = Number(match?.probabilities?.awayWin);

const favoriteSide =
  Number.isFinite(homeWin) && Number.isFinite(awayWin)
    ? homeWin > awayWin ? "home"
      : awayWin > homeWin ? "away" : null
    : null;

const backsFavorite =
  (favoriteSide === "home" &&
    /\b(?:1X|1)\s*\+/.test(marketLabel)) ||
  (favoriteSide === "away" &&
    /\b(?:X2|2)\s*\+/.test(marketLabel));

const risk = Number(upsetRisk);
const riskPenalty =
  backsFavorite && Number.isFinite(risk) && risk > 45
    ? Math.min(10, (risk - 45) * 0.4)
    : 0;

return Math.max(0, Math.min(100, Math.round(
  probabilityScore + confidenceScore + xgScore - riskPenalty
)));
  
}
// Partite scelte manualmente dall'utente
let aiAgentManualSelections = [];
function getAiAgentMatchId(match) {
  const source = match.raw || match;

  return String(
    match.id ||
    source.fixture?.id ||
    source.id ||
    `${match.home}-${match.away}-${match.date}`
  );
}
function selectAiAgentPicks(candidates) {
  if (!Array.isArray(candidates)) return [];
  // V6 PRO - SINGOLA EXPERT QUOTA PIU' ALTA
  if (aiAgentBetType === AI_AGENT_BET_TYPES.SINGLE) {
    const picks = candidates
      .filter(item =>
        item?.match &&
        Array.isArray(item.aiMarketOptions)
      )
      .filter(item =>
        Number(item.match.expertData?.homePlayed) >= 8 &&
        Number(item.match.expertData?.awayPlayed) >= 8
      )
      .flatMap(item =>
        item.aiMarketOptions
          .filter(option =>
            String(option.label).includes("+") &&
            Number(option.value) >= 50 &&
            Number(option.value) <= 62 &&
            Number(option.confidence) >= 75
          )
          .map(option => ({
            match: item.match,
            prediction: option,
            aiScore: calculateAiAgentScore(
              option, item.match
            )
          }))
          .filter(pick => pick.aiScore >= 68)
      )
      .filter(item =>
        aiAgentMode !== AI_AGENT_MODES.MANUAL ||
        aiAgentManualSelections.includes(
          getAiAgentMatchId(item.match)
        )
      )
      .sort((a, b) => b.aiScore - a.aiScore);

    return picks.slice(0, 1);
  }
    // V6 PRO - DOPPIA EXPERT SELETTIVA
  if (aiAgentBetType === AI_AGENT_BET_TYPES.DOUBLE) {
    const picks = candidates
      .filter(item =>
        item?.match &&
        Array.isArray(item.aiMarketOptions)
      )
      .filter(item =>
        Number(item.match.expertData?.homePlayed) >= 8 &&
        Number(item.match.expertData?.awayPlayed) >= 8
      )
      .flatMap(item =>
        item.aiMarketOptions
          .filter(option =>
            String(option.label).includes("+") &&
            Number(option.value) >= 62 &&
            Number(option.value) <= 75 &&
            Number(option.confidence) >= 78
          )
          .map(option => ({
            match: item.match,
            prediction: option,
            aiScore: calculateAiAgentScore(
              option, item.match
            )
          }))
          .filter(pick => pick.aiScore >= 72)
      )
      .filter(item =>
        aiAgentMode !== AI_AGENT_MODES.MANUAL ||
        aiAgentManualSelections.includes(
          getAiAgentMatchId(item.match)
        )
      )
      .sort((a, b) =>
        b.aiScore - a.aiScore
      );

    const selected = [];
    const usedMatches = new Set();

    for (const pick of picks) {
      const id = getAiAgentMatchId(pick.match);

      if (usedMatches.has(id)) continue;

      selected.push(pick);
      usedMatches.add(id);

      if (selected.length === 2) break;
    }

    return selected.length === 2 ? selected : [];
  }
  const ranked = candidates
    .filter(item =>
      item &&
      item.match &&
      item.prediction &&
      Number(item.prediction.value) >= 55
    )
    .map(item => ({
      ...item,
      
aiScore: calculateAiAgentScore(item.prediction, item.match)
      
    }))
    .filter(item => item.aiScore >= 60)
    .sort((a, b) => b.aiScore - a.aiScore);

  const limit =
    aiAgentBetType === AI_AGENT_BET_TYPES.DOUBLE
      ? 2
      : 1;
if (aiAgentMode === AI_AGENT_MODES.MANUAL) {
  return ranked
    .filter(item =>
      aiAgentManualSelections.includes(
        getAiAgentMatchId(item.match)
      )
    )
    .slice(0, limit);
    }
  const safePicks = ranked.filter(item =>
    
  Number(item.match?.expertData?.homePlayed) >= 6 &&
  Number(item.match?.expertData?.awayPlayed) >= 6 &&
    
  Number(item.prediction.value) >= 65 &&
  Number(item.prediction.confidence) >= 75 &&
  item.aiScore >= 70
);

return safePicks.slice(0, limit);
}
function renderRiskyExpertSlip(matches) {
  window.aiAgentAllMatches = [];
  const candidates = matches
    .map((match) => {
      
const source = match.raw || match;

const kickoff = Date.parse(
  source?.fixture?.date ||
  source?.utcDate ||
  match.date ||
  ""
);

const status = String(
  source?.fixture?.status?.short ||
  (typeof match.status === "string" ? match.status : "")
).toUpperCase();

if (
  !Number.isFinite(kickoff) ||
  kickoff <= Date.now() ||
  !["NS", "SCHEDULED", "TIMED"].includes(status)
) {
  return null;
}
      
      const p = match.probabilities || {};

      const homeXg = Number(match.xg?.home);
      const awayXg = Number(match.xg?.away);

      if (
        !Number.isFinite(homeXg) ||
        !Number.isFinite(awayXg)
      ) {
        return null;
      }

      const options = [];

const comboMarkets =
  calculateV6ComboProbabilities(homeXg, awayXg);

if (comboMarkets) {
  Object.entries(comboMarkets).forEach(([label, probability]) => {
    const confidence = calculateConfidenceScore(
      match, { value: probability }
    );

    if (probability >= 53 && confidence >= 65) {
      options.push({
        label: "🎯 " + label,
        value: probability,
        confidence,
        xg: homeXg + awayXg,
        priority: label.includes("+") ? 7 : 6
      });
    }
  });
}
      
      // =====================================
      // CASA OVER 1.5 GOL
      // solo con xG molto alto
      // =====================================
      if (homeXg >= 2.50) {
        const probability =
          teamOver15FromXg(homeXg);

        const confidence =
          calculateConfidenceScore(
            match,
            { value: probability }
          );

        if (
          probability >= 70 &&
          confidence >= 75
        ) {
          options.push({
            label: "🏠 Casa Over 1.5 Gol",
            value: probability,
            confidence,
            xg: homeXg,
            priority: 5
          });
        }
      }

      // =====================================
      // OSPITE OVER 1.5 GOL
      // solo con xG molto alto
      // =====================================
      if (awayXg >= 2.50) {
        const probability =
          teamOver15FromXg(awayXg);

        const confidence =
          calculateConfidenceScore(
            match,
            { value: probability }
          );

        if (
          probability >= 70 &&
          confidence >= 75
        ) {
          options.push({
            label: "✈️ Ospite Over 1.5 Gol",
            value: probability,
            confidence,
            xg: awayXg,
            priority: 5
          });
        }
      }

      // =====================================
      // CASA SEGNA OVER 0.5
      // =====================================
      if (homeXg >= 1.60) {
        const probability =
          teamOver05FromXg(homeXg);

        const confidence =
          calculateConfidenceScore(
            match,
            { value: probability }
          );

        if (
          probability >= 76 &&
          confidence >= 75
        ) {
          options.push({
            label: "🏠 Casa Over 0.5 Gol",
            value: probability,
            confidence,
            xg: homeXg,
            priority: 4
          });
        }
      }

      // =====================================
      // OSPITE SEGNA OVER 0.5
      // =====================================
      if (awayXg >= 1.60) {
        const probability =
          teamOver05FromXg(awayXg);

        const confidence =
          calculateConfidenceScore(
            match,
            { value: probability }
          );

        if (
          probability >= 76 &&
          confidence >= 75
        ) {
          options.push({
            label: "✈️ Ospite Over 0.5 Gol",
            value: probability,
            confidence,
            xg: awayXg,
            priority: 4
          });
        }
      }

      // =====================================
      // OVER 2.5 PARTITA
      // =====================================
      const over25 = Number(p.over25);

      if (Number.isFinite(over25)) {
        const confidence =
          calculateConfidenceScore(
            match,
            { value: over25 }
          );

        if (
          over25 >= 72 &&
          confidence >= 75
        ) {
          options.push({
            label: "🔥 Over 2.5",
            value: over25,
            confidence,
            xg: homeXg + awayXg,
            priority: 3
          });
        }
      }

      // =====================================
      // GG / BTTS
      // =====================================
      const btts = Number(p.btts);

      if (Number.isFinite(btts)) {
        const confidence =
          calculateConfidenceScore(
            match,
            { value: btts }
          );

        if (
          btts >= 70 &&
          confidence >= 75
        ) {
          options.push({
            label: "⚽ GG / BTTS",
            value: btts,
            confidence,
            xg: homeXg + awayXg,
            priority: 2
          });
        }
      }
const aiMarketOptions = [...options];
const comboOptions = options.filter(
  option => option.label.includes("+")
);

      
      
    if (!options.length) {
  return {
    match,
    prediction: null,
    aiMarketOptions
  };
    }

      // Preferisce:
      // 1. mercati squadra con xG alto
      // 2. maggiore confidence
      // 3. maggiore probabilità
      
options.sort((a, b) => {
  const score = (pick) => {
    const probability = Number(pick.value) || 0;
    const confidence = Number(pick.confidence) || 0;

    return probability * 0.65 + confidence * 0.35;
  };

  return score(b) - score(a);
});
      

  return {
  match,
  prediction: options[0],
  aiMarketOptions
};
    })
    .filter(item => {
  if (item?.aiMarketOptions?.length) {
    window.aiAgentAllMatches = window.aiAgentAllMatches || [];
    window.aiAgentAllMatches.push(item);
  }
  return item && item.prediction;
})
  
    .sort(
      (a, b) =>
        b.prediction.confidence -
          a.prediction.confidence ||
        b.prediction.priority -
          a.prediction.priority ||
        b.prediction.value -
          a.prediction.value
    );
// Selezione indipendente Agente IA V6
  window.aiAgentCandidates = window.aiAgentAllMatches.map(item => ({
  ...item,
  
prediction: [...item.aiMarketOptions]
  
  .sort((a, b) =>
    b.confidence - a.confidence ||
    b.value - a.value
  )[0]
}));
  window.aiAgentCandidates = window.aiAgentCandidates.filter(item => item && item.prediction);
  // V129 - Registrazione affidata al nuovo motore
const aiAgentPicks = selectAiAgentPicks(window.aiAgentCandidates);
  
  // Combo V6: minimo 5, massimo 6 incontri
  const picks = [];
const marketCounts = {};

for (const candidate of candidates) {
  const market = candidate.prediction.label;

const aiScore = calculateAiAgentScore(
  candidate.prediction,
  candidate.match
);

if (aiScore < 70) continue;
  
if (
  !(Number(candidate.match?.expertData?.homePlayed) >= 6) ||
  !(Number(candidate.match?.expertData?.awayPlayed) >= 6)
) continue;
  
  if ((marketCounts[market] || 0) >= 2) {
    continue;
  }

  picks.push(candidate);
  marketCounts[market] = (marketCounts[market] || 0) + 1;

  if (picks.length === 6) {
    break;
  }
}

  if (picks.length < 5) {
  return renderAiAgentPanel(aiAgentPicks) + `
      <article class="match-card">
        <div class="teams">
          🔥 COMBO EXPERT V6 • 5/6 PARTITE
        </div>

        <div class="market-box">
          <span>
            Solo ${picks.length}/5 partite idonee.
            Servono almeno 5 incontri con dati sufficienti.
          </span>
        </div>
      </article>
    `;
  }
  

  const combinedEstimatedOdds =
    picks.reduce(
      (total, { prediction }) => {
        const probability =
          Number(prediction.value);

        if (
          !Number.isFinite(probability) ||
          probability <= 0
        ) {
          return total;
        }

        return total * (100 / probability);
      },
      1
    );

    return renderAiAgentPanel(aiAgentPicks) + `
    <article class="match-card">

      <div class="teams">
        
🔥 COMBO EXPERT V6 • 5/6 PARTITE

      </div>

      <div class="market-box"
           style="margin-bottom:14px;">
        <span>
          ${
            picks.length >= 6
              ? `✅ ${picks.length} selezioni trovate`
              : `⚠️ Solo ${picks.length} selezioni superano i filtri`
          }
        </span>
      </div>

      <div class="market-grid">

        ${picks.map(
          ({ match, prediction }) => `
          <div class="market-box">

            <span>
              ${escapeHtml(match.home)} -
              ${escapeHtml(match.away)}
              <br>

              ${escapeHtml(prediction.label)}
              <br>

              ⚽ xG ${Number(prediction.xg).toFixed(2)}
              <br>

              🎯 Confidence Gol
              ${prediction.confidence}%
            </span>

            <div class="market-value">

              ${clampPercent(
                prediction.value
              )}%

              <br>

              <span style="font-size:0.75em">
                Quota stimata
                ${(
                  100 /
                  Number(prediction.value)
                ).toFixed(2)}
              </span>

            </div>
          </div>
        `
        ).join("")}

      </div>

      <div
        class="market-box"
        style="margin-top:16px;"
      >
        <span>
          💰 Quota totale stimata
        </span>

        <div class="market-value">
          ${combinedEstimatedOdds.toFixed(2)}
        </div>
      </div>

      <div
        class="market-box"
        style="margin-top:12px;"
      >

        <span>💶 Puntata</span>

        <input
          type="number"
          min="1"
          step="1"
          value="10"
          style="width:100%;
                 margin:10px 0;
                 padding:10px;
                 border-radius:8px;"
          oninput="
            this.nextElementSibling.textContent =
            'Vincita potenziale €' +
            (
              (Number(this.value) || 0) *
              ${Number(
                combinedEstimatedOdds.toFixed(2)
              )}
            ).toFixed(2)
          "
        >

        <div class="market-value">
          Vincita potenziale €
          ${(
            10 *
            Number(
              combinedEstimatedOdds.toFixed(2)
            )
          ).toFixed(2)}
        </div>

      </div>

    </article>
  `;
}

function selectHighOddsV6Picks(matches) {
  const picks = [];

  for (const match of matches) {
    const source = match.raw || match;

    const kickoff = Date.parse(
      source?.fixture?.date ||
      source?.utcDate ||
      match.date ||
      ""
    );

    const status = String(
      source?.fixture?.status?.short ||
      match.status ||
      ""
    ).toUpperCase();

    if (!Number.isFinite(kickoff) || kickoff <= Date.now()) continue;
    if (!["NS", "SCHEDULED", "TIMED"].includes(status)) continue;

    const data = match.expertData;

    if (
      !(Number(data?.homePlayed) >= 6) ||
      !(Number(data?.awayPlayed) >= 6)
    ) continue;

    const markets = calculateV6ComboProbabilities(
      match.xg?.home,
      match.xg?.away
    );

    if (!markets) continue;

    const options = Object.entries(markets)
      .filter(([label, value]) =>
        label.includes("+") &&
        Number(value) >= 50 &&
        Number(value) <= 76
      )
      .map(([label, value]) => {
        const prediction = {
          label,
          value,
          confidence: calculateConfidenceScore(match, { value }),
          xg: Number(match.xg.home) + Number(match.xg.away)
        };

        return {
          match,
          prediction,
          aiScore: calculateAiAgentScore(prediction, match)
        };
      })
      .filter(item =>
        item.prediction.confidence >= 70 &&
        item.aiScore >= 65
      )
    
.sort((a, b) =>
  Number(b.prediction.label.includes("Over 2.5")) -
  Number(a.prediction.label.includes("Over 2.5")) ||
  b.aiScore - a.aiScore
);
    

    if (options.length) {
      picks.push(options[0]);
    }
  }

  
return picks
  .sort((a, b) =>
    Number(b.prediction.label.includes("Over 2.5")) -
    Number(a.prediction.label.includes("Over 2.5")) ||
    b.aiScore - a.aiScore
  )
  .slice(0, 6);
  
}

function renderHighOddsV6Slip(matches) {
  const picks = selectHighOddsV6Picks(matches);

  const combinedProbability = picks.reduce(
    (total, item) =>
      total * (Number(item.prediction.value) / 100),
    1
  );

  const fairOdds = combinedProbability > 0
    ? 1 / combinedProbability
    : 0;

  return `
    <article class="match-card">
      <div class="teams">
        🔥 COMBO ALTA QUOTA V6 • 5/6 PARTITE
      </div>

      <div class="market-box">
        ⚠️ RISCHIO ALTO • Stime statistiche
      </div>

      <div class="market-grid">
        ${picks.map(({ match, prediction, aiScore }) => `
          <div class="market-box">
            <strong>
              ${escapeHtml(match.home)} -
              ${escapeHtml(match.away)}
            </strong>
            <br>
            ${escapeHtml(prediction.label)}
            <div class="market-value">
              ${clampPercent(prediction.value)}%
            </div>
            <small>
              Confidence: ${prediction.confidence}%
              | IA: ${aiScore}/100
            </small>
          </div>
        `).join("")}
      </div>

      <div class="market-box">
        Selezioni disponibili: ${picks.length}/6
        <br>
        ${picks.length >= 5
          ? `Quota equa combinata: ${fairOdds.toFixed(2)}`
          : "⚠️ Meno di 5 selezioni idonee."
        }
        <br>
        Stime teoriche con eventi ipotizzati indipendenti.
      </div>
    </article>
  `;
}

// ========================================
// AGENTE IA V6 PRO - PANNELLO PRONOSTICI
// ========================================
function toggleAiAgentMatch(matchId) {
  const id = String(matchId);
  const index = aiAgentManualSelections.indexOf(id);

  if (index >= 0) {
    aiAgentManualSelections.splice(index, 1);
  } else {
    const limit =
      aiAgentBetType === AI_AGENT_BET_TYPES.DOUBLE ? 2 : 1;

    if (aiAgentManualSelections.length >= limit) {
      aiAgentManualSelections.shift();
    }

    aiAgentManualSelections.push(id);
  }

  const panel = document.querySelector("#ai-agent-panel");

  if (panel && Array.isArray(window.aiAgentCandidates)) {
    panel.outerHTML = renderAiAgentPanel(
      selectAiAgentPicks(window.aiAgentCandidates)
    );
  }
}

window.toggleAiAgentMatch = toggleAiAgentMatch;
function setAiAgentMode(mode) {
  if (!Object.values(AI_AGENT_MODES).includes(mode)) {
    return;
  }

  aiAgentMode = mode;

  const panel = document.querySelector("#ai-agent-panel");

  if (panel && Array.isArray(window.aiAgentCandidates)) {
    panel.outerHTML = renderAiAgentPanel(
      selectAiAgentPicks(window.aiAgentCandidates)
    );
  }
}

window.setAiAgentMode = setAiAgentMode;
function setAiAgentBetType(type) {
  if (!Object.values(AI_AGENT_BET_TYPES).includes(type)) {
    return;
  }

  aiAgentBetType = type;

  const panel = document.querySelector(
    "#ai-agent-panel"
  );

  if (panel && Array.isArray(window.aiAgentCandidates)) {
    panel.outerHTML = renderAiAgentPanel(
  selectAiAgentPicks(window.aiAgentCandidates)
);
  }
}

window.setAiAgentBetType = setAiAgentBetType;
function renderAiAgentPanel(picks) {
    if (!Array.isArray(picks)) {
    return `
      <article class="match-card" id="ai-agent-panel">
        <div class="teams">🤖 AGENTE IA V6 PRO</div>

        <div class="market-box">
          <button type="button" onclick="setAiAgentMode('automatic')">
            🤖 AUTOMATICO
          </button>
          <button type="button" onclick="setAiAgentMode('manual')">
            ✋ MANUALE
          </button>
        </div>

        <div class="market-box">
          <button type="button" onclick="setAiAgentBetType('single')">
            🎯 SINGOLA
          </button>
          <button type="button" onclick="setAiAgentBetType('double')">
            🎯 DOPPIA
          </button>
        </div>

        <div class="market-box">
          Nessun pronostico selezionato con i filtri attuali.
        </div>
      </article>
    `;
    }

  return `
    <article class="match-card" id="ai-agent-panel">
      <div class="teams">🤖 AGENTE IA V6 PRO</div>
      <div class="market-box" style="margin-bottom:12px;">
  <button type="button" onclick="setAiAgentMode('automatic')">
    🤖 AUTOMATICO
  </button>
  <button type="button" onclick="setAiAgentMode('manual')">
    ✋ MANUALE
  </button>
</div>
      <div class="market-box" style="margin-bottom:12px;">
  <button type="button" onclick="setAiAgentBetType('single')">
    🎯 SINGOLA
  </button>
  <button type="button" onclick="setAiAgentBetType('double')">
    🎯 DOPPIA
  </button>
</div>
${aiAgentMode === AI_AGENT_MODES.MANUAL ? `
  <div class="market-box" style="margin-bottom:12px;">
    <strong>✋ Scegli le partite</strong>
    ${(window.aiAgentCandidates || [])
      .filter(item => item && item.match && item.prediction)
      .map(item => {
        const id = getAiAgentMatchId(item.match);
        const selected = aiAgentManualSelections.includes(id);
        return `
          <div style="margin-top:8px;">
            <button type="button"
              onclick="toggleAiAgentMatch('${id}')">
              ${selected ? "✅" : "⬜"}
              ${escapeHtml(item.match.home)} -
              ${escapeHtml(item.match.away)}
            </button>
          </div>
        `;
      }).join("")}
  </div>
` : ""}
      <div class="market-box">
        🎯 ${picks.length === 1 ? "SINGOLA" : "DOPPIA"}
      </div>
      ${picks.length === 2 ? `
  <div class="market-box">
    <strong>📊 ANALISI DOPPIA V6</strong>
    <div>
      🎯 Probabilità combinata:
      ${(
        picks.reduce(
          (total, item) =>
            total * (Number(item.prediction.value) / 100),
          1
        ) * 100
      ).toFixed(1)}%
    </div>
    <div>
      💰 Quota teorica:
      ${(
        1 / picks.reduce(
          (total, item) =>
            total * (Number(item.prediction.value) / 100),
          1
        )
      ).toFixed(2)}
    </div>
    <div>
      ⚠️ Rischio:
      ${picks.reduce(
        (total, item) =>
          total * (Number(item.prediction.value) / 100),
        1
      ) >= 0.60 ? "BASSO" :
        picks.reduce(
          (total, item) =>
            total * (Number(item.prediction.value) / 100),
          1
        ) >= 0.40 ? "MEDIO" : "ALTO"}
       </div> 
<div class="market-box">
  🏦 Quota totale bookmaker DOPPIA:
  <input
    type="number"
    class="v6-ai-double-odds"
    min="1.01"
    step="0.01"
    inputmode="decimal"
    placeholder="Es. 2.40"
  >
  <div class="v6-ai-double-result">
    Inserisci la quota totale della doppia.
  </div>
</div>

    <small>Stime del modello, ipotizzando eventi indipendenti.</small>
  </div>
` : ""}
      <div class="market-grid">
        ${picks.map(({ match, prediction, aiScore }) => `
          <div class="market-box">
            <span>
              ${escapeHtml(match.home)} -
              ${escapeHtml(match.away)}
              <br>
              ${escapeHtml(prediction.label)}
              <br>
              🤖 Punteggio agente: ${aiScore}/100
              <br>
              🎯 Confidence: ${prediction.confidence}%
              
<br>
⚽ xG previsti Casa / Trasferta:
${Number(match.xg?.home).toFixed(2)} /
${Number(match.xg?.away).toFixed(2)}
<br>
📊 Partite analizzate Casa / Trasferta:
${Number(match.expertData?.homePlayed) || 0} /
${Number(match.expertData?.awayPlayed) || 0}

            </span>
            <div class="market-value">
              ${clampPercent(prediction.value)}%
            </div>
            <div class="market-value">
  💰 Quota equa IA:
  ${(
    100 / Math.max(
      1,
      clampPercent(prediction.value)
    )
  ).toFixed(2)}
</div>
<div class="market-box">
  🏦 Quota bookmaker:
  <input
    type="number"
    class="v6-ai-odds"
    min="1.01"
    step="0.01"
    inputmode="decimal"
    placeholder="Es. 1.80"
    data-probability="${clampPercent(prediction.value)}"
  >
  <div class="v6-ai-value-result">
    Inserisci la quota per valutare la convenienza.
  </div>
</div>
          </div>
        `).join("")}
      </div>
    </article>
  `;
}

// ========================================
// V6 PRO - VALUE BET ENGINE 2.0
// ========================================

function calculateV6ValueAnalysis(
  probability, odds
) {

  if (
    !Number.isFinite(probability) ||
    probability <= 0 ||
    probability > 100 ||
    !Number.isFinite(odds) ||
    odds < 1.25
  ) return null;

  const p = probability / 100;

  return {

    probability,
    quotaClass:
      odds >= 1.50 && odds <= 2.30
        ? "FASCIA SINGOLA"
        : odds >= 1.25 && odds < 1.50
          ? "FASCIA MULTIPLA"
          : "RISCHIO SUPERIORE",
    requiredProbability: 100 / odds,

    fairOdds: 1 / p,

    difference: probability - 100 / odds,

    theoreticalReturn:
      (p * odds - 1) * 100
  };
}

function formatV6ValueAnalysis(data) {

  const sign =
    data.theoreticalReturn >= 0 ? "+" : "";

  return (

    "📊 ANALISI TEORICA" +
    " | " + data.quotaClass +
    " | Probabilità modello: " +
    data.probability.toFixed(1) + "%" +

    " | Probabilità richiesta: " +
    data.requiredProbability.toFixed(1) + "%" +

    " | Quota equa teorica: " +
    data.fairOdds.toFixed(2) +

    " | Rendimento simulato: " +
    sign +
    data.theoreticalReturn.toFixed(1) + "%" +

    " | Value Bet non confermata"
  );
}

document.addEventListener("input", event => {

  const input = event.target;

  if (!(input instanceof HTMLInputElement)) {
    return;
  }

  // ANALISI SINGOLA

  if (input.matches(".v6-ai-odds")) {

    const result = input
      .closest(".market-box")
      ?.querySelector(".v6-ai-value-result");

    if (!result) return;

    const data = calculateV6ValueAnalysis(

      Number(input.dataset.probability),
      Number(input.value)
    );

    result.textContent = data

      ? formatV6ValueAnalysis(data)

      : "Inserisci una quota valida.";

    result.style.color = "#38bdf8";
// V86 - FOOTBALL QUOTE EXPORT

if (input.dataset.v86Selection) {

  const key = "v6_studio_football_feed_v1";
  const id = input.dataset.v86Selection;

  try {
    const stored = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    const selections = Array.isArray(stored)
      ? stored.filter(item =>
          item.id !== id &&
          Date.parse(item.kickoff) > Date.now()
        )
      : [];

    const candidate =
      (window.v86FootballCandidates || [])
        .find(item => item.id === id);

    const odds = Number(input.value);

    if (
      candidate?.statisticalValidated === true &&
      Date.parse(candidate.kickoff) > Date.now() &&
      Number.isFinite(odds) &&
      odds >= 1.25 &&
      Number.isFinite(candidate.reference) &&
      candidate.reference > 0 &&
      candidate.reference <= 100 &&
      candidate.reference - 100 / odds >= 5
    ) {

      selections.unshift({
        ...candidate,

        odds,
        fairOdds: 100 / candidate.reference,

        edge:
          candidate.reference - 100 / odds,

        validated: true,
        quoteSource: "manual",
        quoteAt: new Date().toISOString()
      });

      localStorage.setItem(
        key,
        JSON.stringify(selections.slice(0, 100))
      );
// V92.7 - VALIDATED SIMULATION LEDGER

try {
  const entry = selections[0];
  const now = Date.now();

  if (
    entry?.validated === true &&
    entry.statisticalValidated === true &&
    entry.sampleSize >= 50 &&
    entry.frequency >= 75 &&
    entry.odds >= 1.25 &&
    entry.odds <= 2.30 &&
    entry.reference - 100 / entry.odds >= 5 &&
    Date.parse(entry.kickoff) > now
  ) {
    const ledgerKey = "v92_pro_simulation_ledger";

    const ledger = JSON.parse(
      localStorage.getItem(ledgerKey) || "[]"
    );

    if (!Array.isArray(ledger)) {
      throw new Error("Archivio non valido");
    }

    if (!ledger.some(x => x.id === entry.id)) {

      ledger.push({
        ...entry,
        approvalMode: "simulation",
        recordedAt: new Date(now).toISOString(),
        status: "pending",
        won: null,
        settledAt: null
      });

      localStorage.setItem(
        ledgerKey,
        JSON.stringify(ledger)
      );

      console.log("V92.7: Selezione registrata");
    }
  }

} catch (error) {
  console.warn("V92.7 Ledger:", error);
}
      
result.textContent +=
  " | FILTRO QUOTA SUPERATO (simulazione)" +
  " | Margine prudenziale: +" +
  (candidate.reference - 100 / odds).toFixed(1) +
  " punti";

result.style.color = "#22e6a3";
      

    } else {

      localStorage.setItem(
        key,
        JSON.stringify(selections)
      );

      
result.textContent +=
  " | FILTRO QUOTA NON SUPERATO";

result.style.color = "#f59e0b";

if (candidate && Number.isFinite(odds) && odds >= 1.25) {
  result.textContent +=
    " | Margine prudenziale: " +
    (candidate.reference - 100 / odds).toFixed(1) +
    " punti (minimo +5)";
}
      
    }

  } catch (error) {
    result.textContent +=
      " | Errore memoria Studio";

    console.warn("V86 Football Quote:", error);
  }
        }
    return;
  }

  // ANALISI DOPPIA

  if (input.matches(".v6-ai-double-odds")) {

    const panel = input.closest(
      "#ai-agent-panel"
    );

    const result = panel?.querySelector(
      ".v6-ai-double-result"
    );

    if (!panel || !result) return;

    const probabilities = [
      ...panel.querySelectorAll(".v6-ai-odds")
    ].map(el =>

      Number(el.dataset.probability) / 100
    );

    if (
      probabilities.length !== 2 ||
      probabilities.some(p =>
        !Number.isFinite(p) ||
        p <= 0 || p > 1
      )
    ) {

      result.textContent =
        "Probabilità non disponibili.";

      return;
    }

    const [p1, p2] = probabilities;

    const data = calculateV6ValueAnalysis(
      p1 * p2 * 100,
      Number(input.value)
    );

    if (!data) {

      result.textContent =
        "Inserisci una quota valida.";

      return;
    }

    const lower = Math.max(0, p1 + p2 - 1);
    const upper = Math.min(p1, p2);

    result.textContent =

      formatV6ValueAnalysis(data) +

      " | Ipotesi di indipendenza" +

      " | Limiti probabilità congiunta: " +

      (lower * 100).toFixed(1) + "% - " +

      (upper * 100).toFixed(1) + "%";

    result.style.color = "#fbbf24";
  }

});

    
// ==========================================
// BLOCCO 4A - Backend V4 e gestione date
// ==========================================

const BACKEND =
  "https://football-stats-v3.onrender.com";

const LEAGUE_NAMES = {
  SA: "Serie A",
  PL: "Premier League",
  PD: "La Liga",
  BL1: "Bundesliga",
  FL1: "Ligue 1",
  FL2: "Ligue 2",
  NL1: "Eredivisie",
  NL2: "Eerste Divisie",
  PD2: "Segunda División",
  TR1: "Süper Lig",
  PT1: "Primeira Liga",
SC1: "Premiership",
SERIE_B: "Serie B",
  
BSA: "Brasileirão Serie A",
BSB: "Brasileirão Serie B",
  
  CL: "UEFA Champions League",
  EL: "UEFA Europa League",
  
  CH: "Championship",
  NO1: "Eliteserien",
  SE1: "Allsvenskan",
  CZ1: "Czech Liga",
  DK1: "Superliga",
  BE1: "Jupiler Pro League"
  
};
const v6GoalHistoryCache = new Map();

function cleanV6GoalCache116() {
  try {
    const prefix = "V6_GOAL_CACHE_116_";
    const now = Date.now();

    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);

      if (!key || !key.startsWith(prefix)) {
        continue;
      }

      try {
        const saved = JSON.parse(
          localStorage.getItem(key) || "null"
        );

        if (
          !saved ||
          !Number.isFinite(saved.expiresAt) ||
          saved.expiresAt <= now
        ) {
          localStorage.removeItem(key);
        }

      } catch (e) {
        localStorage.removeItem(key);
      }
    }

  } catch (e) {
    console.warn("V6 Cache Cleanup:", e);
  }
}

cleanV6GoalCache116();


async function fetchV6GoalHistory(teamId) {
  const id = Number(teamId);
  if (!Number.isSafeInteger(id) || id <= 0) return [];

  const cached = v6GoalHistoryCache.get(id);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.request;
  }

  try {
    const cacheKey = "V6_GOAL_CACHE_116_" + id;

    const saved = JSON.parse(
      localStorage.getItem(cacheKey) || "null"
    );

    if (
      saved &&
      saved.expiresAt > Date.now() &&
      Array.isArray(saved.fixtures) &&
      saved.fixtures.length > 0
    ) {

      window.V6GoalDiagnostics =
        window.V6GoalDiagnostics || {};

      window.V6GoalDiagnostics[id] = {
        status: "CACHE OK",
        received: saved.fixtures.length,
        message: "Smart Cache 116 - Nessuna chiamata API",
        checkedAt: new Date().toISOString()
      };

      v6GoalHistoryCache.set(id, {
        expiresAt: saved.expiresAt,
        request: Promise.resolve(saved.fixtures)
      });

      return saved.fixtures;
    }

    if (saved) {
      localStorage.removeItem(cacheKey);
    }

  } catch (e) {
    console.warn("V6 Smart Cache lettura:", e);
  }

  
  const entry = { expiresAt: Infinity };

  entry.request = (async () => {
    const url = BACKEND +
      "/api/football?path=%2Ffixtures&team=" + id +
      "&last=24&status=FT";

    const response = await window.V6ApiGuardian.request(url, { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Storico gol HTTP " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data.response) ||
        Object.keys(data.errors || {}).length) {
      throw new Error("Storico gol non disponibile");
    }

    const seen = new Set();

    return data.response.filter(g => {
      const fid = Number(g?.fixture?.id);
      const time = Date.parse(g?.fixture?.date || "");
      const home = Number(g?.teams?.home?.id);
      const away = Number(g?.teams?.away?.id);

      if (!Number.isSafeInteger(fid) || fid <= 0 ||
          seen.has(fid) ||
          g?.fixture?.status?.short !== "FT" ||
          !Number.isFinite(time) || time >= Date.now() ||
          (home !== id && away !== id)) return false;

      seen.add(fid);
      return true;

    }).sort((a, b) =>
      Date.parse(b.fixture.date) -
      Date.parse(a.fixture.date)
    ).slice(0, 24);

  })();

  v6GoalHistoryCache.set(id, entry);

  
  window.V6GoalDiagnostics =
    window.V6GoalDiagnostics || {};

  try {
    const fixtures = await entry.request;

    window.V6GoalDiagnostics[id] = {
      status: fixtures.length ? "OK" : "EMPTY",
      received: fixtures.length,
      message: fixtures.length
        ? "Storico disponibile"
        : "Nessuna partita valida ricevuta",
      checkedAt: new Date().toISOString()
    };

    
if (fixtures.length) {

  entry.expiresAt =
    Date.now() + 24 * 60 * 60 * 1000;

  try {
    localStorage.setItem(
      "V6_GOAL_CACHE_116_" + id,
      JSON.stringify({
        expiresAt: entry.expiresAt,
        fixtures: fixtures
      })
    );
  } catch (e) {
    console.warn("V6 Smart Cache:", e);
  }

} else {
  v6GoalHistoryCache.delete(id);
}
    

    return fixtures;

  } catch (error) {
    window.V6GoalDiagnostics[id] = {
      status: "ERROR",
      received: 0,
      message: String(error?.message || error),
      checkedAt: new Date().toISOString()
    };

    v6GoalHistoryCache.delete(id);
    console.warn("Storico gol:", id, error);
    return [];
  }
  
}
function buildV6GoalSamples(teamId, fixtures, isHome) {
  const id = Number(teamId);
  if (!Number.isSafeInteger(id) || id <= 0 ||
      typeof isHome !== "boolean" ||
      !Array.isArray(fixtures)) return [];

  function readGoal(value) {
    return Number.isInteger(value) && value >= 0
      ? value : null;
  }

  const samples = [];
  const seen = new Set();

  for (const g of fixtures) {
    const fixtureId = Number(g?.fixture?.id);
    const time = Date.parse(g?.fixture?.date || "");
    const homeId = Number(g?.teams?.home?.id);
    const awayId = Number(g?.teams?.away?.id);

    if (!Number.isSafeInteger(fixtureId) ||
        fixtureId <= 0 || seen.has(fixtureId) ||
        g?.fixture?.status?.short !== "FT" ||
        !Number.isFinite(time) || time >= Date.now() ||
        (isHome ? homeId : awayId) !== id) continue;

    const homeFT = readGoal(g?.score?.fulltime?.home);
    const awayFT = readGoal(g?.score?.fulltime?.away);

    if (homeFT === null || awayFT === null) continue;

    const homeHT = readGoal(g?.score?.halftime?.home);
    const awayHT = readGoal(g?.score?.halftime?.away);

    const validHalves =
      homeHT !== null && awayHT !== null &&
      homeHT <= homeFT && awayHT <= awayFT;

    seen.add(fixtureId);

    samples.push({
      fixtureId,
      date: g.fixture.date,
      timestamp: time,
      leagueId: Number(g?.league?.id) || null,
      isHome,
      goalsFor: isHome ? homeFT : awayFT,
      goalsAgainst: isHome ? awayFT : homeFT,
      halvesFor: validHalves
        ? (isHome ? [homeHT, homeFT - homeHT]
                  : [awayHT, awayFT - awayHT])
        : null,
      halvesAgainst: validHalves
        ? (isHome ? [awayHT, awayFT - awayHT]
                  : [homeHT, homeFT - homeHT])
        : null
    });
  }

  return samples.sort((a, b) =>
    b.timestamp - a.timestamp
  ).slice(0, 10);
}
function summarizeV6GoalSamples(samples) {
  const rows = Array.isArray(samples) ? samples : [];

  function validGoal(n) {
    return Number.isInteger(n) && n >= 0;
  }

  function summarizePeriod(period) {
    const index = period === "1T" ? 0 : 1;

    const values = rows.map(s => ({
      scored: period === "FT"
        ? s.goalsFor : s.halvesFor?.[index],
      conceded: period === "FT"
        ? s.goalsAgainst : s.halvesAgainst?.[index]
    })).filter(v =>
      validGoal(v.scored) && validGoal(v.conceded)
    );

    const n = values.length;

    function average(getValue) {
      return n ? values.reduce(
        (sum, v) => sum + getValue(v), 0
      ) / n : null;
    }

    function frequency(test) {
      const hits = values.filter(test).length;

      return {
        hits,
        n,
        percent: n ? 100 * hits / n : null
      };
    }

    const over = {};
    const under = {};

    for (const line of [0.5, 1.5, 2.5, 3.5]) {
      over[line] = frequency(v =>
        v.scored + v.conceded > line
      );

      under[line] = frequency(v =>
        v.scored + v.conceded < line
      );
    }

    return {
      n,
      enoughData: n >= 8,
      averageScored: average(v => v.scored),
      averageConceded: average(v => v.conceded),
      averageTotal: average(v => v.scored + v.conceded),
      scored: frequency(v => v.scored > 0),
      conceded: frequency(v => v.conceded > 0),
      btts: frequency(v => v.scored > 0 && v.conceded > 0),
      noBtts: frequency(v => v.scored === 0 || v.conceded === 0),
      over,
      under
    };
  }

  return {
    FT: summarizePeriod("FT"),
    "1T": summarizePeriod("1T"),
    "2T": summarizePeriod("2T")
  };
}

async function buildV6MatchGoalProfile(game) {
  
  // V6 PRO - PROTEZIONE PRE-MATCH
  const kickoff = Date.parse(
    game?.fixture?.date || ""
  );

  const status = String(
    game?.fixture?.status?.short || ""
  ).toUpperCase();

  if (
    !Number.isFinite(kickoff) ||
    kickoff <= Date.now() ||
    !["NS", "TIMED", "SCHEDULED"].includes(status)
  ) return null;

  
  const homeId = Number(game?.teams?.home?.id);
  const awayId = Number(game?.teams?.away?.id);

  if (
    !Number.isSafeInteger(homeId) ||
    !Number.isSafeInteger(awayId) ||
    homeId <= 0 ||
    awayId <= 0 ||
    homeId === awayId
  ) return null;

  try {
    const [homeHistory, awayHistory] =
      await Promise.all([
        fetchV6GoalHistory(homeId),
        fetchV6GoalHistory(awayId)
      ]);

    const homeSamples = buildV6GoalSamples(
      homeId, homeHistory, true
    );

    const awaySamples = buildV6GoalSamples(
      awayId, awayHistory, false
    );

    const home = summarizeV6GoalSamples(
      homeSamples
    );

    const away = summarizeV6GoalSamples(
      awaySamples
    );

    const availablePeriods =
      ["FT", "1T", "2T"].filter(period =>
        home[period].enoughData &&
        away[period].enoughData
      );

    return {
      homeId,
      awayId,
      home,
      away,
      homeSamples,
      awaySamples,
      availablePeriods,
      enoughData: availablePeriods.length > 0
    };

  } catch (error) {
    console.warn("V6 Goal Profile:", error);
    return null;
  }
}


// V6 PRO - RILEVATORE ANOMALIE GOL
function detectV6GoalAnomalies(profile) {
  if (!profile?.enoughData) return [];

  // V6 PRO - ANTI-FALSE STORICO
  if (
    !Array.isArray(profile.homeSamples) ||
    !Array.isArray(profile.awaySamples)
  ) return [];

  const homeIds = new Set(
    profile.homeSamples.map(s => s.fixtureId)
  );

  const awayIds = new Set(
    profile.awaySamples.map(s => s.fixtureId)
  );

  const cleanHome = profile.homeSamples.filter(
    s => !awayIds.has(s.fixtureId)
  );

  const cleanAway = profile.awaySamples.filter(
    s => !homeIds.has(s.fixtureId)
  );

  if (
    cleanHome.length < 8 ||
    cleanAway.length < 8
  ) return [];

  profile = {
    ...profile,
    home: summarizeV6GoalSamples(cleanHome),
    away: summarizeV6GoalSamples(cleanAway)
  };

  
  const results = [];
  const minSamples = 8;
  const minFrequency = 80;

  function addCandidate(label, period, a, b) {
    if (!a || !b) return;

    if (
      a.n < minSamples ||
      b.n < minSamples ||
      !Number.isFinite(a.percent) ||
      !Number.isFinite(b.percent)
    ) return;

    const strength = Math.min(
      a.percent,
      b.percent
    );

    if (strength < minFrequency) return;

    results.push({
      market: label,
      period,
      strength,
      frequencyHome: a.percent,
      frequencyAway: b.percent,
      homeHits: a.hits,
      awayHits: b.hits,
      homeSamples: a.n,
      awaySamples: b.n,
      status: "CANDIDATE"
    });
  }

  for (const period of ["FT", "1T", "2T"]) {
    const h = profile.home?.[period];
    const a = profile.away?.[period];

    if (!h?.enoughData ||
        !a?.enoughData) continue;

    addCandidate(
      "Casa Over 0.5 gol",
      period, h.scored, a.conceded
    );

    addCandidate(
      "Trasferta Over 0.5 gol",
      period, h.conceded, a.scored
    );

    addCandidate(
      "Gol Gol",
      period, h.btts, a.btts
    );

    addCandidate(
      "No Gol",
      period, h.noBtts, a.noBtts
    );

    const lines = period === "FT"
      ? [1.5, 2.5, 3.5]
      : [0.5, 1.5, 2.5];

    for (const line of lines) {
      addCandidate(
        "Over " + line + " gol",
        period,
        h.over?.[line],
        a.over?.[line]
      );

      addCandidate(
        "Under " + line + " gol",
        period,
        h.under?.[line],
        a.under?.[line]
      );
    }
  }

  return results.sort(
    (a, b) => b.strength - a.strength
  );
}


// V6 PRO - STORICO CAMPIONATO
const v6LeagueGoalCache = new Map();

async function fetchV6LeagueGoalHistory(
  leagueId, season
) {
  const id = Number(leagueId);
  const year = Number(season);

  if (
    !Number.isSafeInteger(id) ||
    !Number.isSafeInteger(year) ||
    id <= 0 || year <= 0
  ) return [];

  const key = id + "-" + year;
  const cached = v6LeagueGoalCache.get(key);

  if (cached && Date.now() < cached.expiresAt) {
    return cached.request;
  }

  const entry = {
    expiresAt: Infinity
  };

  entry.request = (async () => {
    const url = BACKEND +
      "/api/football?path=%2Ffixtures" +
      "&league=" + id +
      "&season=" + year +
      "&last=80&status=FT";

    
// V130 - CACHE CAMPIONATI PERSISTENTE
let storage = null;
let data = null;

const fullUrl = url.replace("&last=80", "");
const ttl = 6 * 60 * 60 * 1000;

function usable(item) {
  return Number.isFinite(item?.savedAt) &&
    item.savedAt <= Date.now() &&
    Date.now() - item.savedAt < ttl &&
    Array.isArray(item.data?.response) &&
    item.data.response.length > 0 &&
    Object.keys(item.data.errors || {}).length === 0 &&
    Number(item.data.paging?.total || 1) === 1;
}

try {
  storage = await caches.open("v130-league-goals-v1");

  const learning = await caches.open("v6-learning-cache-v1");
  const full = await learning.match(fullUrl);
  const recent = await storage.match(url);

  for (const response of [full, recent]) {
    if (!response) continue;
    const item = await response.json().catch(() => null);
    if (usable(item)) {
      data = item.data;
      break;
    }
  }
} catch (e) {
  console.warn("V130 League Cache:", e);
}

if (!data) {
  const response = await window.V6ApiGuardian.request(url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("League HTTP " + response.status);
  }

  data = await response.json();

  if (
    !Array.isArray(data.response) ||
    Object.keys(data.errors || {}).length
  ) {
    throw new Error("Storico campionato non valido");
  }

  const item = { savedAt: Date.now(), data };

  if (storage && usable(item)) {
    try {
      await storage.put(url, new Response(JSON.stringify(item)));
    } catch (e) {
      console.warn("V130 League Cache Save:", e);
    }
  }
}
    

    const seen = new Set();

    return data.response.filter(g => {
      const fid = Number(g?.fixture?.id);
      const time = Date.parse(
        g?.fixture?.date || ""
      );

      if (
        !Number.isSafeInteger(fid) ||
        fid <= 0 ||
        seen.has(fid) ||
        g?.fixture?.status?.short !== "FT" ||
        Number(g?.league?.id) !== id ||
        Number(g?.league?.season) !== year ||
        !Number.isFinite(time) ||
        time >= Date.now()
      ) return false;

      seen.add(fid);
      return true;
        }).sort((a, b) =>
      Date.parse(b.fixture.date) -
      Date.parse(a.fixture.date)
    ).slice(0, 80);
  })();

  v6LeagueGoalCache.set(key, entry);

  try {
    const fixtures = await entry.request;

    entry.expiresAt = Date.now() + 600000;

    return fixtures;

  } catch (error) {
    v6LeagueGoalCache.delete(key);

    console.warn(
      "V6 League History:", error
    );

    return [];
  }
}


// V6 PRO - FREQUENZE REALI CAMPIONATO
function summarizeV6LeagueGoals(
  fixtures, homeId, awayId
) {
  const homeSamples = [];
  const awaySamples = [];
  const seen = new Set();

  function valid(n) {
    return Number.isInteger(n) && n >= 0;
  }

  for (const g of (
    Array.isArray(fixtures) ? fixtures : []
  )) {
    const fid = Number(g?.fixture?.id);
    const hId = Number(g?.teams?.home?.id);
    const aId = Number(g?.teams?.away?.id);

    if (
      !Number.isSafeInteger(fid) ||
      fid <= 0 ||
      seen.has(fid) ||
      hId === Number(homeId) ||
      hId === Number(awayId) ||
      aId === Number(homeId) ||
      aId === Number(awayId)
    ) continue;

    const hFT = g?.score?.fulltime?.home;
    const aFT = g?.score?.fulltime?.away;

    if (!valid(hFT) || !valid(aFT)) continue;

    const hHT = g?.score?.halftime?.home;
    const aHT = g?.score?.halftime?.away;

    const validHalves =
      valid(hHT) && valid(aHT) &&
      hHT <= hFT && aHT <= aFT;

    seen.add(fid);

    const hPeriods = validHalves
      ? [hHT, hFT - hHT] : null;

    const aPeriods = validHalves
      ? [aHT, aFT - aHT] : null;

    homeSamples.push({
      fixtureId: fid,
      goalsFor: hFT,
      goalsAgainst: aFT,
      halvesFor: hPeriods,
      halvesAgainst: aPeriods
    });

    awaySamples.push({
      fixtureId: fid,
      goalsFor: aFT,
      goalsAgainst: hFT,
      halvesFor: aPeriods,
      halvesAgainst: hPeriods
    });
  }

  const home = summarizeV6GoalSamples(
    homeSamples
  );

  const away = summarizeV6GoalSamples(
    awaySamples
  );

  const availablePeriods =
    ["FT", "1T", "2T"].filter(period =>
      home[period].n >= 40 &&
      away[period].n >= 40
    );

  return {
    home,
    away,
    availablePeriods,
    enoughData: availablePeriods.length > 0
  };
}


// ==========================================
// V6 - DATI GIOCATORI / POSSIBILI MARCATORI
// ==========================================

const scorerRecentFixturesCache = new Map();
const scorerFixturePlayersCache = new Map();
const scorerH2HCache = new Map();
const scorerSeasonPlayersCache = new Map();

// Giocatori + statistiche della stagione
async function fetchScorerSeasonPlayers(teamId, season) {
  const id = Number(teamId);
  const year = Number(season);

  if (
    !Number.isFinite(id) ||
    id <= 0 ||
    !Number.isFinite(year) ||
    year <= 0
  ) {
    return [];
  }

  const cacheKey = `${id}-${year}`;

  if (scorerSeasonPlayersCache.has(cacheKey)) {
    return scorerSeasonPlayersCache.get(cacheKey);
  }

  try {
    const url =
      `${BACKEND}/api/football?path=/players` +
      `&team=${id}&season=${year}`;

    const response = await window.V6ApiGuardian.request(url, {
      cache: "no-store"
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    const players =
      Array.isArray(data?.response)
        ? data.response
        : [];

    scorerSeasonPlayersCache.set(
      cacheKey,
      players
    );

    return players;

  } catch (error) {
    console.warn(
      "Errore giocatori stagione:",
      id,
      year,
      error
    );

    return [];
  }
}
// Ultime partite concluse di una squadra
// V6 PRO - CACHE ULTIME PARTITE 60 MINUTI
async function fetchScorerRecentFixtures(teamId, last = 5) {
  const id = Number(teamId);
  const limit = Math.max(1, Math.min(10, Number(last) || 5));

  if (!Number.isInteger(id) || id <= 0) {
    return [];
  }

  const cacheKey = `${id}-${limit}`;

  if (scorerRecentFixturesCache.has(cacheKey)) {
    return scorerRecentFixturesCache.get(cacheKey);
  }

  const storageKey = `v6_pro_recent_${cacheKey}`;

  try {
    const cached = JSON.parse(
      sessionStorage.getItem(storageKey) || "null"
    );

    if (
      cached &&
      Date.now() - cached.savedAt < 3600000 &&
      Array.isArray(cached.fixtures) &&
      cached.fixtures.length > 0
    ) {
      scorerRecentFixturesCache.set(
        cacheKey,
        cached.fixtures
      );

      return cached.fixtures;
    }
  } catch (error) {
    console.warn("Cache ultime partite non disponibile", error);
  }

  try {
    const url =
      `${BACKEND}/api/football?path=/fixtures` +
      `&team=${id}&last=${limit}&status=FT`;

    const response = await window.V6ApiGuardian.request(url, {
      cache: "no-store"
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (
      data.errors &&
      Object.keys(data.errors).length > 0
    ) {
      console.warn("Errore API ultime partite", data.errors);
      return [];
    }

    const fixtures = Array.isArray(data.response)
      ? data.response
      : [];

    if (fixtures.length > 0) {
      scorerRecentFixturesCache.set(cacheKey, fixtures);

      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            savedAt: Date.now(),
            fixtures
          })
        );
      } catch (error) {
        console.warn("Cache ultime partite piena", error);
      }
    }

    return fixtures;

  } catch (error) {
    console.warn(
      "Errore ultime partite marcatore:",
      id,
      error
    );

    return [];
  }
}

// Statistiche giocatori di una singola partita
// V6 PRO - CACHE STATISTICHE MARCATORI 24 ORE
async function fetchScorerFixturePlayers(fixtureId) {
  const id = Number(fixtureId);

  if (!Number.isInteger(id) || id <= 0) {
    return [];
  }

  if (scorerFixturePlayersCache.has(id)) {
    return scorerFixturePlayersCache.get(id);
  }

  const cacheKey = `v6_pro_players_${id}`;

  try {
    const cached = JSON.parse(
      sessionStorage.getItem(cacheKey) || "null"
    );

    if (
      cached &&
      Date.now() - cached.savedAt < 86400000 &&
      Array.isArray(cached.players) &&
      cached.players.length > 0
    ) {
      scorerFixturePlayersCache.set(
        id,
        cached.players
      );

      return cached.players;
    }
  } catch (error) {
    console.warn("Cache marcatori non disponibile", error);
  }

  try {
    const url =
      `${BACKEND}/api/football?path=/fixtures/players` +
      `&fixture=${id}`;

    const response = await window.V6ApiGuardian.request(url, {
      cache: "no-store"
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (
      data.errors &&
      Object.keys(data.errors).length > 0
    ) {
      console.warn("Errore API marcatori", data.errors);
      return [];
    }

    const players = Array.isArray(data.response)
      ? data.response
      : [];

    if (players.length > 0) {
      scorerFixturePlayersCache.set(id, players);

      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({
            savedAt: Date.now(),
            players
          })
        );
      } catch (error) {
        console.warn("Cache marcatori piena", error);
      }
    }

    return players;

  } catch (error) {
    console.warn(
      "Errore dati giocatori:",
      id,
      error
    );

    return [];
  }
}

// Ultimi scontri diretti fra le due squadre
// V6 PRO - CACHE SCONTRI DIRETTI 6 ORE
async function fetchScorerHeadToHead(
  homeTeamId,
  awayTeamId,
  last = 5
) {
  const homeId = Number(homeTeamId);
  const awayId = Number(awayTeamId);

  if (
    !Number.isInteger(homeId) ||
    !Number.isInteger(awayId) ||
    homeId <= 0 ||
    awayId <= 0
  ) {
    return [];
  }

  const cacheKey =
    `${homeId}-${awayId}-${last}`;

  if (scorerH2HCache.has(cacheKey)) {
    return scorerH2HCache.get(cacheKey);
  }

  const storageKey = `v6_pro_h2h_${cacheKey}`;

  try {
    const cached = JSON.parse(
      sessionStorage.getItem(storageKey) || "null"
    );

    if (
      cached &&
      Date.now() - cached.savedAt < 21600000 &&
      Array.isArray(cached.fixtures) &&
      cached.fixtures.length > 0
    ) {
      scorerH2HCache.set(
        cacheKey,
        cached.fixtures
      );

      return cached.fixtures;
    }
  } catch (error) {
    console.warn("Cache H2H non disponibile", error);
  }

  try {
    const url =
      `${BACKEND}/api/football?path=/fixtures/headtohead` +
      `&h2h=${homeId}-${awayId}` +
      `&last=${last}`;

    const response = await window.V6ApiGuardian.request(url, {
      cache: "no-store"
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (
      data.errors &&
      Object.keys(data.errors).length > 0
    ) {
      console.warn("Errore API H2H", data.errors);
      return [];
    }

    const fixtures = Array.isArray(data.response)
      ? data.response
      : [];

    if (fixtures.length > 0) {
      scorerH2HCache.set(cacheKey, fixtures);

      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            savedAt: Date.now(),
            fixtures
          })
        );
      } catch (error) {
        console.warn("Cache H2H piena", error);
      }
    }

    return fixtures;

  } catch (error) {
    console.warn(
      "Errore H2H marcatori:",
      homeId,
      awayId,
      error
    );

    return [];
  }
    }
// ==========================================
// V6 - MOTORE POSSIBILE MARCATORE
// ==========================================

// Estrae i dati offensivi dei giocatori
// da una singola partita
function extractScorerPlayerStats(playerData, teamId) {
  const teams = Array.isArray(playerData)
    ? playerData
    : [];

  const teamBlock = teams.find(
    (item) =>
      Number(item?.team?.id) === Number(teamId)
  );

  const players = Array.isArray(teamBlock?.players)
    ? teamBlock.players
    : [];

  return players
    .map((entry) => {
      const stats =
        Array.isArray(entry?.statistics)
          ? entry.statistics[0] || {}
          : {};

      const playerId =
        Number(entry?.player?.id);

      if (!Number.isFinite(playerId)) {
        return null;
      }

      return {
        id: playerId,

        name:
          entry?.player?.name ||
          "Giocatore",

        position:
          String(
            stats?.games?.position || ""
          ).toUpperCase(),

        minutes:
          safeNumber(
            stats?.games?.minutes
          ),

        rating:
          safeNumber(
            stats?.games?.rating
          ),

        goals:
          safeNumber(
            stats?.goals?.total
          ),

        shots:
          safeNumber(
            stats?.shots?.total
          ),

        shotsOn:
          safeNumber(
            stats?.shots?.on
          )
      };
    })
    .filter(Boolean);
}


// ==========================================
// COSTRUISCE I CANDIDATI MARCATORE
// ==========================================

async function buildScorerCandidates(
  teamId,
  recentFixtures,
  h2hFixtures,
  teamExpectedGoals,
  season
) {
  const id = Number(teamId);
  const teamXg = Number(teamExpectedGoals);
  const seasonYear = Number(season);

  if (
    !Number.isFinite(id) ||
    !Number.isFinite(teamXg) ||
    teamXg <= 0
  ) {
    return [];
  }

  const recent = Array.isArray(recentFixtures)
    ? recentFixtures.slice(0, 5)
    : [];
console.log("🔎 DEBUG RECENT MARCATORI", {
  teamId: id,
  recentFixturesRicevute: recentFixtures,
  recentUsate: recent,
  numeroPartite: recent.length
});


  const playerMap = new Map();

  // ======================================
  // ANALISI ULTIME 5 PARTITE
  // ======================================

  const recentResults = await Promise.all(
    recent.map(async (fixture) => {
      const fixtureId = Number(
        fixture?.fixture?.id ??
        fixture?.id
      );

      if (!Number.isFinite(fixtureId)) {
        return [];
      }

      const playerData =
        await fetchScorerFixturePlayers(
          fixtureId
        );

      return extractScorerPlayerStats(
        playerData,
        id
      );
    })
  );

  recentResults
    .flat()
    .forEach((player) => {
      if (!player?.id) return;

      if (!playerMap.has(player.id)) {
        playerMap.set(player.id, {
          id: player.id,
          name: player.name,
          position: player.position,
          appearances: 0,
          minutes: 0,
          goals: 0,
          shots: 0,
          shotsOn: 0,
          ratingTotal: 0,
          ratingCount: 0,
          h2hGoals: 0
        });
      }

      const current =
        playerMap.get(player.id);

      if (player.minutes > 0) {
        current.appearances += 1;
      }

      current.minutes +=
        safeNumber(player.minutes);

      current.goals +=
        safeNumber(player.goals);

      current.shots +=
        safeNumber(player.shots);

      current.shotsOn +=
        safeNumber(player.shotsOn);

      if (player.rating > 0) {
        current.ratingTotal +=
          player.rating;

        current.ratingCount += 1;
      }

      if (
        !current.position &&
        player.position
      ) {
        current.position =
          player.position;
      }
    });
  // ======================================
// FALLBACK DATI STAGIONALI GIOCATORI
// ======================================

const usableRecentPlayers =
  Array.from(playerMap.values()).filter((player) => {
    const position =
      String(player.position || "").toUpperCase();

    const isGoalkeeper =
      position === "G" ||
      position.includes("GK") ||
      position.includes("GOALKEEP");

    return (
      !isGoalkeeper &&
      player.appearances >= 1 &&
      player.minutes >= 45
    );
  });

if (
  usableRecentPlayers.length < 2 &&
  Number.isFinite(seasonYear) &&
  typeof fetchScorerSeasonPlayers === "function"
) {
  const seasonPlayers =
    await fetchScorerSeasonPlayers(
      id,
      seasonYear
    );

  seasonPlayers.forEach((entry) => {
    const playerId =
      Number(entry?.player?.id);

    if (
      !Number.isFinite(playerId) ||
      playerMap.has(playerId)
    ) {
      return;
    }

    const statsList =
      Array.isArray(entry?.statistics)
        ? entry.statistics
        : [];

    const stats =
      statsList.find(
        (item) =>
          Number(item?.team?.id) === id
      ) ||
      statsList[0] ||
      {};

    const appearances =
      safeNumber(
        stats?.games?.appearences ??
        stats?.games?.appearances
      );

    const minutes =
      safeNumber(stats?.games?.minutes);

    const rating =
      safeNumber(stats?.games?.rating);

    playerMap.set(playerId, {
      id: playerId,

      name:
        entry?.player?.name ||
        "Giocatore",

      position:
        String(
          stats?.games?.position || ""
        ).toUpperCase(),

      appearances,
      minutes,

      goals:
        safeNumber(stats?.goals?.total),

      shots:
        safeNumber(stats?.shots?.total),

      shotsOn:
        safeNumber(stats?.shots?.on),

      ratingTotal:
        rating > 0 ? rating : 0,

      ratingCount:
        rating > 0 ? 1 : 0,

      h2hGoals: 0
    });
  });
}


  // ======================================
  // ANALISI SCONTRI DIRETTI
  // ======================================

  const h2h = Array.isArray(h2hFixtures)
    ? h2hFixtures.slice(0, 5)
    : [];

  const h2hResults = await Promise.all(
    h2h.map(async (fixture) => {
      const fixtureId = Number(
        fixture?.fixture?.id ??
        fixture?.id
      );

      if (!Number.isFinite(fixtureId)) {
        return [];
      }

      const playerData =
        await fetchScorerFixturePlayers(
          fixtureId
        );

      return extractScorerPlayerStats(
        playerData,
        id
      );
    })
  );

  h2hResults
    .flat()
    .forEach((player) => {
      const current =
        playerMap.get(player.id);

      if (!current) return;

      current.h2hGoals +=
        safeNumber(player.goals);
    });


  // ======================================
  // FILTRO GIOCATORI UTILIZZABILI
  // ======================================

  const candidates =
    Array.from(playerMap.values())
      .filter((player) => {
        const position =
          String(player.position || "");

        const isGoalkeeper =
          position === "G" ||
          position.includes("GK") ||
          position.includes("GOALKEEP");

        return (
  !isGoalkeeper &&
  player.appearances >= 1 &&
  player.minutes >= 45
);
      })
      .map((player) => {
        const avgMinutes =
          player.appearances > 0
            ? player.minutes /
              player.appearances
            : 0;

        const avgRating =
          player.ratingCount > 0
            ? player.ratingTotal /
              player.ratingCount
            : 0;

        let positionFactor = 0.90;

        if (
          player.position.includes("F") ||
          player.position.includes("ATT")
        ) {
          positionFactor = 1.18;

        } else if (
          player.position.includes("M") ||
          player.position.includes("MID")
        ) {
          positionFactor = 1.00;

        } else if (
          player.position.includes("D") ||
          player.position.includes("DEF")
        ) {
          positionFactor = 0.58;
        }

        // Peso offensivo del giocatore
        const rawWeight =
          (
            1 +
            player.goals * 2.20 +
            player.shotsOn * 0.70 +
            player.shots * 0.18 +
            Math.min(
              1.2,
              avgMinutes / 90
            ) * 0.45 +
            Math.max(
              0,
              avgRating - 6
            ) * 0.25 +
            player.h2hGoals * 0.70
          ) *
          positionFactor;

        return {
          ...player,
          avgMinutes:
            Math.round(avgMinutes),

          avgRating:
            Number(
              avgRating.toFixed(2)
            ),

          rawWeight
        };
      });


  if (!candidates.length) {
    return [];
  }


  // ======================================
  // DISTRIBUZIONE xG SQUADRA AI GIOCATORI
  // ======================================

  const totalWeight =
    candidates.reduce(
      (sum, player) =>
        sum + player.rawWeight,
      0
    );

  if (totalWeight <= 0) {
    return [];
  }


  return candidates
    .map((player) => {

      const playerShare =
        player.rawWeight /
        totalWeight;

      let playerExpectedGoals =
        teamXg * playerShare;

      // Bonus prudente H2H
      const h2hBonus =
        Math.min(
          1.25,
          1 +
          player.h2hGoals * 0.08
        );

      playerExpectedGoals *=
        h2hBonus;

      // Poisson:
      // probabilità almeno 1 gol
      const probability =
        (
          1 -
          Math.exp(
            -playerExpectedGoals
          )
        ) * 100;

      return {
        id: player.id,
        name: player.name,
        position: player.position,

        probability:
          clampPercent(probability),

        playerXg:
          Number(
            playerExpectedGoals.toFixed(2)
          ),

        recentGoals:
          player.goals,

        shots:
          player.shots,

        shotsOn:
          player.shotsOn,

        appearances:
          player.appearances,

        avgMinutes:
          player.avgMinutes,

        avgRating:
          player.avgRating,

        h2hGoals:
          player.h2hGoals
      };
    })

    // Evita percentuali troppo deboli
    .filter(
      (player) =>
        player.probability >= 15
    )

    .sort(
      (a, b) =>
        b.probability -
        a.probability
    )

    // Massimo 2 possibili marcatori
    .slice(0, 2);
                               }
// Data YYYY-MM-DD senza problemi di fuso orario
function formatApiDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Crea le date da oggi fino al numero di giorni scelto
function getSearchDates() {
  const dates = [];
  const today = new Date();

  for (let i = 0; i < selectedDays; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    dates.push(formatApiDate(date));
  }

  return dates;
}

// Nomi dei campionati selezionato 
function getSelectedLeagueNames() {
  return getSelectedLeagues()
    .map((code) => LEAGUE_NAMES[code])
    .filter(Boolean);
}

// Scarica le partite di una singola data
// V6 PRO - CACHE PARTITE 10 MINUTI

async function fetchFixturesByDate(date) {

  const prefix = "v6_pro_fixtures_";
  const cacheKey = prefix + date;
  const TTL = 15 * 60 * 1000;

  try {

    for (let i = localStorage.length - 1; i >= 0; i--) {

      const key = localStorage.key(i);

      if (!key || !key.startsWith(prefix)) continue;

      try {

        const item = JSON.parse(
          localStorage.getItem(key)
        );

        if (
          !item ||
          !Number.isFinite(item.savedAt) ||
          Date.now() - item.savedAt >= TTL
        ) {
          localStorage.removeItem(key);
        }

      } catch {
        localStorage.removeItem(key);
      }
    }

    const cached = JSON.parse(
      localStorage.getItem(cacheKey) || "null"
    );

    if (
      cached &&
      Date.now() - cached.savedAt < TTL &&
      Array.isArray(cached.fixtures) &&
      cached.fixtures.length > 0
    ) {

      console.info("SMART CACHE HIT:", date);

      return cached.fixtures;
    }

  } catch (error) {
    console.warn("Smart Cache:", error);
  }

  const url =
    `${BACKEND}/api/football?path=/fixtures&date=${date}`;

  const response = await window.V6ApiGuardian.request(url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(
      `Errore API ${response.status} per ${date}`
    );
  }

  const data = await response.json();

  if (
    data.errors &&
    Object.keys(data.errors).length > 0
  ) {
    throw new Error(
      "API-Football: " +
      JSON.stringify(data.errors).slice(0, 200)
    );
  }

  if (!Array.isArray(data.response)) {
    throw new Error("Risposta API non valida");
  }

  const fixtures = data.response;

  if (fixtures.length > 0) {

    try {

      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          savedAt: Date.now(),
          fixtures
        })
      );

      console.info("SMART CACHE SAVED:", date);

    } catch (error) {
      console.warn("Smart Cache piena:", error);
    }
  }

  return fixtures;
}

  
// Scarica tutte le partite della finestra selezionata

async function fetchAllFixtures() {

  const dates = getSearchDates();

  const responses = await Promise.allSettled(

    dates.map(date =>
      fetchFixturesByDate(date)
    )

  );

  const games = [];
  const failed = [];

  responses.forEach((result, index) => {

    if (result.status === "fulfilled") {

      games.push(...result.value);

    } else {

      failed.push(dates[index]);

      console.warn(
        "Errore caricamento:",
        dates[index],
        result.reason
      );
    }

  });

    if (failed.length === dates.length) {
    const details = responses
      .map((r, i) => {
        if (r.status !== "rejected") return "";
        return dates[i] + ": " +
          String(r.reason?.message ||
            "Errore di connessione");
      })
      .filter(Boolean)
      .join(" | ");

    throw new Error(
      "DIAGNOSTICA API: " + details
    );
    }

  if (failed.length > 0) {

    alert(
      "Scansione parziale.\n" +
      "Date non disponibili: " +
      failed.join(", ")
    );
  }

  return games;
}


// Filtra solo i campionati scelti

function filterSelectedLeagues(games) {
  const selected = getSelectedLeagues();

  return games.filter((game) => {
    const league = game.league || {};
    const name = String(
      league.name || game.competition?.name || ""
    ).toLowerCase();

    const country = String(
      league.country || game.competition?.area?.name || ""
    ).toLowerCase();

    return selected.some((code) => {
      
      // V6 PRO - Filtri nuovi campionati europei
      const newCountry = {
        NO1: "norway",
        SE1: "sweden",
        CZ1: "czech",
        DK1: "denmark",
        BE1: "belgium"
      }[code];

      if (newCountry) {
        return country.includes(newCountry) &&
          name === LEAGUE_NAMES[code].toLowerCase();
      }

      
      if (code === "BSA") {
        return country === "brazil" &&
          name.includes("serie a");
      }

      if (code === "BSB") {
        return country === "brazil" &&
          name.includes("serie b");
      }

      const expected = LEAGUE_NAMES[code];
      if (!expected) return false;

      // Evita di confondere Brasile e Italia.
      if (code === "SA" || code === "SERIE_B") {
        return country === "italy" &&
          name === expected.toLowerCase();
      }

      return name === expected.toLowerCase();
    });
  });
}

// ==========================================
// BLOCCO 4B - Normalizzazione dati partite
// ==========================================

function normalizeFixture(game) {
  return {
    raw: game,

    home:
      game.homeTeam?.name ||
      game.teams?.home?.name ||
      game.home ||
      "Casa",

    away:
      game.awayTeam?.name ||
      game.teams?.away?.name ||
      game.away ||
      "Ospite",

    league:
      game.competition?.name ||
      game.league?.name ||
      game.league ||
      "Campionato",

    date:
      game.utcDate ||
      game.fixture?.date ||
      game.date ||
      "",

    status:
      game.status ||
      game.fixture?.status?.short ||
      ""
  };
}

function normalizeFixtures(games) {
  if (!Array.isArray(games)) {
    return [];
  }

  return games.map(normalizeFixture);
}
// ==========================================
// BLOCCO 4C - Motore matematico Poisson
// ==========================================

// Fattoriale
function factorial(n) {
  if (n <= 1) return 1;

  let result = 1;

  for (let i = 2; i <= n; i++) {
    result *= i;
  }

  return result;
}

// Probabilità di segnare esattamente N gol
function poissonProbability(goals, lambda) {
  return (
    Math.exp(-lambda) *
    Math.pow(lambda, goals) /
    factorial(goals)
  );
}

// Calcolo completo delle probabilità
function calculatePoissonProbabilities(
  homeExpectedGoals,
  awayExpectedGoals
) {
  const homeLambda = Math.max(
    0.05,
    Math.min(6, safeNumber(homeExpectedGoals))
  );

  const awayLambda = Math.max(
    0.05,
    Math.min(6, safeNumber(awayExpectedGoals))
  );

  const totalLambda = homeLambda + awayLambda;

  // GG / BTTS
  const bttsProbability =
    1 -
    Math.exp(-homeLambda) -
    Math.exp(-awayLambda) +
    Math.exp(-totalLambda);

  // Under 1.5
  const under15Probability =
    Math.exp(-totalLambda) *
    (1 + totalLambda);

  // Under 2.5
  const under25Probability =
    Math.exp(-totalLambda) *
    (
      1 +
      totalLambda +
      Math.pow(totalLambda, 2) / 2
    );

  const over15Probability =
    1 - under15Probability;

  const over25Probability =
    1 - under25Probability;

  // 1X2
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;

  const MAX_GOALS = 10;

  for (let homeGoals = 0; homeGoals <= MAX_GOALS; homeGoals++) {
    const homeProbability =
      poissonProbability(homeGoals, homeLambda);

    for (let awayGoals = 0; awayGoals <= MAX_GOALS; awayGoals++) {
      const awayProbability =
        poissonProbability(awayGoals, awayLambda);

      const probability =
        homeProbability * awayProbability;

      if (homeGoals > awayGoals) {
        homeWin += probability;
      } else if (homeGoals === awayGoals) {
        draw += probability;
      } else {
        awayWin += probability;
      }
    }
  }

  const resultTotal =
    homeWin + draw + awayWin;

  if (resultTotal > 0) {
    homeWin /= resultTotal;
    draw /= resultTotal;
    awayWin /= resultTotal;
  }

  return {
    homeExpectedGoals: homeLambda,
    awayExpectedGoals: awayLambda,

    btts: clampPercent(
      bttsProbability * 100
    ),

    over15: clampPercent(
      over15Probability * 100
    ),

    over25: clampPercent(
      over25Probability * 100
    ),

    under25: clampPercent(
      under25Probability * 100
    ),

    homeWin: clampPercent(
      homeWin * 100
    ),

    draw: clampPercent(
      draw * 100
    ),

    awayWin: clampPercent(
      awayWin * 100
    )
  };
}
// ==========================================
// BLOCCO 4D - Classifica e forma squadre
// ==========================================

const standingsCache = {};
const standingsPending = {};
// Scarica la classifica del campionato
async function fetchStandings(leagueId, season) {
  const emptyStandings = {
    total: [],
    home: [],
    away: []
  };

  if (!leagueId || !season) {
    return emptyStandings;
  }

  const key = `${leagueId}-${season}`;

  if (standingsCache[key]) {
    return standingsCache[key];
  }

  if (standingsPending[key]) {
    return standingsPending[key];
  }

  standingsPending[key] = (async () => {
    try {
      const url =
        `${BACKEND}/api/football?path=/standings` +
        `&league=${leagueId}&season=${season}`;

      const response = await window.V6ApiGuardian.request(url, {
        cache: "no-store"
      });

      if (!response.ok) {
        console.warn(
          "Standings API errore:",
          leagueId,
          season,
          response.status
        );
        return emptyStandings;
      }

      const data = await response.json();

let total = [];
let home = [];
let away = [];

// Formato già usato dalla V6
const oldStandings =
  Array.isArray(data.standings)
    ? data.standings
    : [];

if (oldStandings.length) {
  const convertOldRows = (rows) =>
    rows.map((row) => ({
      team: row.team,
      rank: Number(row.rank ?? row.position ?? 0),
      points: Number(row.points ?? 0),
      goalDifference: Number(
        row.goalDifference ?? row.goalsDiff ?? 0
      ),
      description: row.description || "",
      playedGames: Number(
        row.playedGames ?? row.all?.played ?? 0
      ),
      goalsFor: Number(
        row.goalsFor ?? row.all?.goals?.for ?? 0
      ),
      goalsAgainst: Number(
        row.goalsAgainst ?? row.all?.goals?.against ?? 0
      ),
      form: row.form || ""
    }));

  
const totalRows =
  oldStandings.find(s => s.type === "TOTAL")?.table ||
  oldStandings[0]?.table ||
  [];

const homeRows =
  oldStandings.find(s => s.type === "HOME")?.table ||
  totalRows;

const awayRows =
  oldStandings.find(s => s.type === "AWAY")?.table ||
  totalRows;
  

  total = convertOldRows(totalRows);
  home = convertOldRows(homeRows);
  away = convertOldRows(awayRows);
}

// Formato API-Football
if (!total.length) {
  const apiGroups =
    data?.response?.[0]?.league?.standings;

  const apiRows =
    Array.isArray(apiGroups)
      ? apiGroups.flat()
      : [];

  const convertRows = (mode) =>
    apiRows.map((row) => {
      const stats =
        row?.[mode] ||
        row?.all ||
        {};

  return {
  team: row?.team,
  rank: safeNumber(row?.rank),
  points: safeNumber(row?.points),
  goalDifference: safeNumber(row?.goalsDiff),
  description: row?.description || "",
  playedGames: safeNumber(stats?.played),
  goalsFor: safeNumber(stats?.goals?.for),
  goalsAgainst: safeNumber(stats?.goals?.against),
  form: row?.form || ""
};
    });

  total = convertRows("all");
  home = convertRows("home");
  away = convertRows("away");
}

const standings = {
  total,
  home,
  away
};

      if (total.length) {
        standingsCache[key] = standings;
      }

      return standings;

    } catch (error) {
      console.error("Errore fetchStandings:", error);
      return emptyStandings;

    } finally {
      delete standingsPending[key];
    }
  })();

  return standingsPending[key];
  }


// Converte la forma recente in valore 0-1
function calculateFormScore(form) {
  const results = String(form || "")
    .replace(/,/g, "")
    .slice(-5);

  if (!results) {
    return 0.5;
  }

  let points = 0;

  for (const result of results) {
    if (result === "W") {
      points += 3;
    } else if (result === "D") {
      points += 1;
    }
  }

  return points / (results.length * 3);
}

// V6 EXPERT - PRESSIONE DI CLASSIFICA
function calculateMotivationScore(teamRow, table) {
  if (!teamRow || !Array.isArray(table) || table.length < 4) {
    return {
      score: null,
      reason: "Classifica non disponibile"
    };
  }

  const sorted = [...table]
    .filter(t => Number(t.rank) > 0)
    .sort((a, b) => a.rank - b.rank);

  const rank = Number(teamRow.rank);
  const points = Number(teamRow.points);

  if (!rank || !Number.isFinite(points) || sorted.length < 4) {
    return {
      score: null,
      reason: "Dati insufficienti"
    };
  }

  const totalTeams = sorted.length;
  const relegationPlaces = totalTeams >= 18 ? 3 : 2;
  const dangerRank = totalTeams - relegationPlaces + 1;

  const dangerTeam = sorted.find(t => t.rank === dangerRank);
  const fourthTeam = sorted.find(t => t.rank === 4);

  const relegationGap = dangerTeam
    ? Math.abs(points - Number(dangerTeam.points))
    : 99;

  const europeGap = fourthTeam
    ? Math.abs(points - Number(fourthTeam.points))
    : 99;

  if (rank >= dangerRank || relegationGap <= 3) {
    return {
      score: 90,
      reason: "Forte pressione per la salvezza"
    };
  }

  if (rank <= 4 || europeGap <= 3) {
    return {
      score: 80,
      reason: "Lotta per le prime posizioni"
    };
  }

  if (relegationGap <= 6 || europeGap <= 6) {
    return {
      score: 65,
      reason: "Obiettivi di classifica ancora vicini"
    };
  }

  return {
    score: 40,
    reason: "Pressione di classifica moderata"
  };
}
// V6 EXPERT - RISCHIO SORPRESA
function calculateUpsetRisk(
  homeMotivation,
  awayMotivation,
  homeWinProbability,
  awayWinProbability,
  homePoints = null,
  awayPoints = null
) {
  const home = Number(homeMotivation?.score);
  const away = Number(awayMotivation?.score);

  if (
    homeMotivation?.score == null ||
    awayMotivation?.score == null
  ) {
    return {
      score: null,
      level: "DATI INSUFFICIENTI",
      reason: "Motivazioni non disponibili"
    };
  }

  const homeWin = Number(homeWinProbability);
  const awayWin = Number(awayWinProbability);

  if (
    !Number.isFinite(homeWin) ||
    !Number.isFinite(awayWin)
  ) {
    return {
      score: null,
      level: "DATI INSUFFICIENTI",
      reason: "Probabilita non disponibili"
    };
  }

  const favoriteIsHome = homeWin >= awayWin;
  const favoriteMotivation = favoriteIsHome ? home : away;
  const underdogMotivation = favoriteIsHome ? away : home;

  const motivationGap =
    underdogMotivation - favoriteMotivation;

const validPoints =
  homePoints != null &&
  awayPoints != null &&
  Number.isFinite(Number(homePoints)) &&
  Number.isFinite(Number(awayPoints));

const pointsGap = validPoints
  ? favoriteIsHome
    ? Number(homePoints) - Number(awayPoints)
    : Number(awayPoints) - Number(homePoints)
  : 0;
    
  const favoriteProbability =
    Math.max(homeWin, awayWin);

  const risk = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        35 +
        motivationGap * 0.5 +
        
(70 - favoriteProbability) * 0.4 -
(validPoints ? Math.max(-20, Math.min(20, pointsGap * 0.3)) : 0)
        
      )
    )
  );

  return {
    score: risk,
    level:
      risk >= 70 ? "ALTO" :
      risk >= 45 ? "MEDIO" : "BASSO",
    reason:
      motivationGap > 0
        ? "La sfavorita presenta maggiore pressione di classifica"
        : "Nessuno svantaggio motivazionale rilevato per la favorita"
  };
}
// Media corretta con smoothing
function smoothGoalRate(
  value,
  played,
  leagueAverage,
  priorGames = 5
) {
  return (
    safeNumber(value) +
    leagueAverage * priorGames
  ) / (
    safeNumber(played) + priorGames
  );
                           }
// ==========================================
// BLOCCO 4E - Calcolo xG Casa / Ospite
// ==========================================

// Normalizza il nome di una squadra
function normalizeTeamName(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}


// Trova una squadra nella classifica
function findStandingTeam(standings, team) {
  if (!Array.isArray(standings) || !team) {
    return null;
  }

  const teamId = safeNumber(team.id);
  const teamName = normalizeTeamName(team.name);

  return standings.find((row) => {
    const rowId = safeNumber(row.team?.id);
    const rowName = normalizeTeamName(row.team?.name);

    if (teamId && rowId === teamId) {
      return true;
    }

    return teamName && rowName === teamName;
  }) || null;
}


// Media gol del campionato
function calculateLeagueGoalAverage(standings) {
  let totalGoals = 0;
  let totalPlayed = 0;

  for (const row of standings) {
    totalGoals += safeNumber(
      row.goalsFor
    );

    totalPlayed += safeNumber(
      row.playedGames
    );
  }

  if (!totalPlayed) {
    return 1.35;
  }

  const average =
    totalGoals / totalPlayed;

  return Math.max(
    0.8,
    Math.min(2.2, average)
  );
}


// Calcola gli Expected Goals
async function calculateExpectedGoals(game) {

  const leagueId =
    game.league?.id;

  const season =
    game.league?.season;

  const homeTeam =
    game.teams?.home;

  const awayTeam =
    game.teams?.away;

  if (
    !leagueId ||
    !season ||
    !homeTeam ||
    !awayTeam
  ) {
    return null;
  }

  const standingsData =
  await fetchStandings(
    leagueId,
    season
  );

const totalStandings =
  standingsData?.total || [];

const homeStandings =
  standingsData?.home || totalStandings;

const awayStandings =
  standingsData?.away || totalStandings;

if (!totalStandings.length) {
  return null;
}

const homeRow =
  findStandingTeam(
    homeStandings,
    homeTeam
  ) ||
  findStandingTeam(
    totalStandings,
    homeTeam
  );

const awayRow =
  findStandingTeam(
    awayStandings,
    awayTeam
  ) ||
  findStandingTeam(
    totalStandings,
    awayTeam
  );

if (!homeRow || !awayRow) {
  return null;
}

const homeTotalRow =
  findStandingTeam(
    totalStandings,
    homeTeam
  ) || homeRow;

const awayTotalRow =
  findStandingTeam(
    totalStandings,
    awayTeam
  ) || awayRow;

const leagueAverage =
  calculateLeagueGoalAverage(
    totalStandings
  );


  // CASA
  const homePlayed =
    safeNumber(
      homeRow.playedGames
    );

  const homeGF =
    safeNumber(
      homeRow.goalsFor
    );

  const homeGA =
    safeNumber(
      homeRow.goalsAgainst
    );


  // OSPITE
  const awayPlayed =
    safeNumber(
      awayRow.playedGames
    );

  const awayGF =
    safeNumber(
      awayRow.goalsFor
    );

  const awayGA =
    safeNumber(
      awayRow.goalsAgainst
    );


  // Medie con smoothing
  const homeAttack =
    smoothGoalRate(
      homeGF,
      homePlayed,
      leagueAverage
    );

  const homeDefense =
    smoothGoalRate(
      homeGA,
      homePlayed,
      leagueAverage
    );

  const awayAttack =
    smoothGoalRate(
      awayGF,
      awayPlayed,
      leagueAverage
    );

  const awayDefense =
    smoothGoalRate(
      awayGA,
      awayPlayed,
      leagueAverage
    );


  // Forma ultime 5
  const homeForm =
    calculateFormScore(
      homeTotalRow.form
    );

  const awayForm =
    calculateFormScore(
      awayTotalRow.form
    );


  const homeFormFactor =
    0.90 + homeForm * 0.20;

  const awayFormFactor =
    0.90 + awayForm * 0.20;


  // xG stimati
  let homeExpectedGoals =
    leagueAverage *
    (homeAttack / leagueAverage) *
    (awayDefense / leagueAverage) *
    1.00 *
    homeFormFactor;

  let awayExpectedGoals =
    leagueAverage *
    (awayAttack / leagueAverage) *
    (homeDefense / leagueAverage) *
    1.00 *
    awayFormFactor;


  // Limiti di sicurezza
  homeExpectedGoals =
    Math.max(
      0.15,
      Math.min(4.5, homeExpectedGoals)
    );

  awayExpectedGoals =
    Math.max(
      0.15,
      Math.min(4.5, awayExpectedGoals)
    );

return {
  homeExpectedGoals,
  awayExpectedGoals,
  homeForm,
  awayForm,
  leagueAverage,
  homePlayed,
  awayPlayed,

homePoints: homeTotalRow?.points ?? null,
awayPoints: awayTotalRow?.points ?? null,
  
  homeMotivation: calculateMotivationScore(
    homeTotalRow,
    totalStandings
  ),

  awayMotivation: calculateMotivationScore(
    awayTotalRow,
    totalStandings
  )
};
}

// ==========================================
// V6 PRO - VERIFICA ESITI ALL'APERTURA
// ==========================================

window.addEventListener("load", () => {
  updateV6ProHistoryResults()
    .then(() => {
      const panel = document.getElementById(
        "v6-pro-reliability-panel"
      );

      if (panel) {
        panel.outerHTML =
          renderV6ProReliabilityPanel();
      }
    })
    .catch(error => {
      console.warn(
        "V6 Pro - Verifica iniziale:",
        error
      );
    });
});

// ========================================
// V6 PRO - SMART RESTORE 2.0
// ========================================

const V6_RESTORE_KEY =
  "v6_pro_last_scan_v1";

function saveV6LastScan(matches) {

  try {

    const rows = matches.map(m => ({

      home: String(m.home || ""),
      away: String(m.away || ""),
      league: String(m.league || ""),

      date: m.raw?.fixture?.date || m.date,

      xgHome: m.expertData
        ? m.xg?.home ?? null : null,

      xgAway: m.expertData
        ? m.xg?.away ?? null : null

    }));

    localStorage.setItem(
      V6_RESTORE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        matches: rows
      })
    );

  } catch (error) {
    console.warn("Smart Restore Save:", error);
  }
}

function restoreV6LastScan() {

  try {

    const data = JSON.parse(
      localStorage.getItem(V6_RESTORE_KEY)
      || "null"
    );

    if (
      !data ||
      !Number.isFinite(data.savedAt) ||
      !Array.isArray(data.matches)
    ) return;

    const age = Date.now() - data.savedAt;

    if (age < 0 || age > 3600000) return;

    if (searchBtn.disabled) return;

    const matches = data.matches.filter(m =>
      Date.parse(m.date) > Date.now()
    );

    if (!matches.length) return;

    resultsInfo.textContent =
      "💾 ULTIMA SCANSIONE SALVATA • " +
      new Date(data.savedAt)
        .toLocaleTimeString("it-IT");

    matchesCount.textContent =
      matches.length + " partite";

    
    resultsContainer.innerHTML = `

      <article class="match-card">

        <h3 style="color:#38bdf8;">
          ⚡ SMART RESTORE ATTIVO
        </h3>

        <p>Ultima scansione recuperata.</p>

        <p>
          Avvia una nuova scansione
          per visualizzare i segnali aggiornati.
        </p>

      </article>

    `;
    

    console.info("V6 SMART RESTORE: OK");

  } catch (error) {
    console.warn("Smart Restore:", error);
  }
}

window.addEventListener(
  "load", restoreV6LastScan
);

// ========================================
// V6 PRO - AUTO SMART HISTORY 6.0
// ========================================

function renderV6SmartHistory() {

  try {

    const history = [
      ...loadV6ProHistory(),
      ...loadV6GoalAnomalyHistory()
    ].filter(x => x && typeof x === "object");

    const pending = history.filter(
      x => x.status === "pending"
    );

    const settled = history.filter(
      x => x.status === "settled" &&
      typeof x.won === "boolean"
    );

    const wins = settled.filter(
      x => x.won === true
    ).length;

    const accuracy = settled.length > 0
      ? (wins / settled.length * 100)
          .toFixed(1) + "%"
      : "N/D";

    function setText(id, value) {

      const el = document.getElementById(id);

      if (el) el.textContent = value;
    }

    setText(
      "v6HistoryTotal", history.length
    );

    setText(
      "v6HistoryPending", pending.length
    );

    setText(
      "v6HistorySettled", settled.length
    );

    setText(
      "v6HistoryAccuracy", accuracy
    );

    const due = pending.filter(item => {

      const kickoff = Date.parse(item.date);
      const id = Number(item.fixtureId);

      return Number.isFinite(kickoff) &&
        Number.isSafeInteger(id) &&
        id > 0 &&
        Date.now() >= kickoff + 10800000;

    });

    const dueFixtures = new Set(
      due.map(item => Number(item.fixtureId))
    );

    setText(
      "v6HistoryDue",
      due.length
    );

    setText(
      "v6HistoryDueFixtures",
      dueFixtures.size
    );
      
    setText(
      "v6HistoryStatus",
      v6ProHistoryCheckRunning
        ? "⏳ VERIFICA ESITI IN CORSO"
        : "🟢 AUTO SMART HISTORY 6.0 ATTIVA"
    );

    const api = window.V6ApiGuardian?.getStats();

    if (api) {

      setText(
        "v6ApiStatus",

        "🛡️ API GUARDIAN: " +
        api.status +

        " | Richieste: " + api.requests +

        " | Duplicate evitate: " +
        api.duplicates +

      
" | Errori: " + api.errors +
" | " +
[
  "Calendario",
  "Storico squadre",
  "Storico campionati",
  "Classifiche",
  "Statistiche",
  "Risultati",
  "H2H",
  "Giocatori",
  "Altre"
].map(type =>
  type + ": " + (api.byType?.[type] || 0)
).join(" • ")
        
      );

    } else {

      setText(
        "v6ApiStatus",
        "🔴 API GUARDIAN NON DISPONIBILE"
      );
    }

  } catch (error) {

    console.warn(
      "V6 Smart History:", error
    );
  }
}

window.addEventListener("load", () => {

  renderV6SmartHistory();

  setInterval(
    renderV6SmartHistory,
    5000
  );

  // AUTO SMART HISTORY - CONTROLLO PERIODICO

  setInterval(() => {

    if (document.hidden || searchBtn.disabled) {
      return;
    }

    updateV6ProHistoryResults()
      .then(() => {
        renderV6SmartHistory();
        renderV6Backtesting();
      })
      .catch(error => {
        console.warn("Auto History:", error);
      });

  }, 15 * 60 * 1000);
  
});

// ========================================
// V6 PRO - BACKTESTING ENGINE 2.0
// ========================================

function buildV6BacktestingReport() {

  const groups = new Map();
  const seen = new Set();

  const sources = [
    {
      type: "COMBO",
      rows: loadV6ProHistory()
    },
    {
      type: "ANOMALIA",
      rows: loadV6GoalAnomalyHistory()
    }
  ];

  for (const source of sources) {

    for (const item of source.rows) {

      if (
        !item ||
        item.status !== "settled" ||
        typeof item.won !== "boolean"
      ) continue;

      const created = Date.parse(item.createdAt);
      const kickoff = Date.parse(item.date);
      const fixtureId = Number(item.fixtureId);

      if (
        !Number.isFinite(created) ||
        !Number.isFinite(kickoff) ||
        created >= kickoff ||
        !Number.isSafeInteger(fixtureId) ||
        fixtureId <= 0 ||
        !item.market
      ) continue;

      const period = item.period || "FT";

      const key =
        source.type + " | " +
        item.market + " | " + period;

      const unique = fixtureId + "|" + key;

      if (seen.has(unique)) continue;

      seen.add(unique);

      if (!groups.has(key)) {

        groups.set(key, {
          market: key,
          type: source.type,
          total: 0,
          wins: 0,
          expectedSum: 0,
          expectedCount: 0,
          brierSum: 0
        });
      }

      const g = groups.get(key);

      g.total++;

      if (item.won) g.wins++;

      const expected = source.type === "COMBO"
        ? item.probability
        : item.leagueFrequency;

      if (
        Number.isFinite(expected) &&
        expected >= 0 &&
        expected <= 100
      ) {

        g.expectedSum += expected;
        g.expectedCount++;

        if (source.type === "COMBO") {

          const p = expected / 100;
          const outcome = item.won ? 1 : 0;

          g.brierSum += (p - outcome) ** 2;
        }
      }
    }
  }

  return [...groups.values()].map(g => {

    const actual = g.wins / g.total * 100;

  
    const p = g.wins / g.total;
    const n = g.total;
    const z = 1.96;

    const denominator =
      1 + z * z / n;

    const center =
      (p + z * z / (2 * n)) /
      denominator;

    const margin =
      z * Math.sqrt(
        p * (1 - p) / n +
        z * z / (4 * n * n)
      ) / denominator;

    const lower95 =
      Math.max(0, center - margin) * 100;

    const upper95 =
      Math.min(1, center + margin) * 100;

    return {

      ...g,

      actual,
      lower95,
      upper95,

      expected: g.expectedCount
        ? g.expectedSum / g.expectedCount
        : null,

      brier:
        g.type === "COMBO" && g.expectedCount
          ? g.brierSum / g.expectedCount
          : null,

      status: g.total < 30
        ? "CAMPIONE INSUFFICIENTE"
        : "CAMPIONE DA MONITORARE"
    };

  }).sort((a, b) => b.total - a.total);
  
}

function renderV6Backtesting() {

  const anchor = document
    .getElementById("v6HistoryStatus")
    ?.closest("section");

  if (!anchor) return;

  let panel = document.getElementById(
    "v6BacktestingPanel"
  );

  if (!panel) {

    panel = document.createElement("section");

    panel.id = "v6BacktestingPanel";
    panel.className = "panel";

    panel.style.cssText =
      "background:#0b1524;" +
      "border:1px solid #38bdf8;" +
      "color:#ffffff;";

    anchor.after(panel);
  }

  const report = buildV6BacktestingReport();

  panel.innerHTML = `

    <h2 style="color:#38bdf8;">
      📊 BACKTESTING ENGINE 2.0
    </h2>

    <p>Mercati verificati: ${report.length}</p>

    ${report.length === 0

      ? `<p>⏳ Raccolta dati in corso...</p>`

      : report.map(r => `

        <div class="market-box"
          style="margin:10px 0;">

          <strong>
            ${escapeHtml(r.market)}
          </strong>

          <p>
            Esiti positivi:
            ${r.wins}/${r.total}
          </p>

          <p>
            Successo osservato:
            ${r.actual.toFixed(1)}%
          </p>

<p style="color:#fbbf24;">

  Intervallo statistico 95%:

  ${r.lower95.toFixed(1)}% -
  ${r.upper95.toFixed(1)}%

</p>

          <p>
            ${r.type === "COMBO"
              ? "Previsione media"
              : "Media campionato"}:

            ${r.expected === null
              ? "N/D"
              : r.expected.toFixed(1) + "%"}
          </p>

          ${r.brier === null ? "" : `
            <p>
              Brier Score:
              ${r.brier.toFixed(3)}
            </p>
          `}

          <small>${r.status}</small>

        </div>

      `).join("")
    }

    <small style="color:#94a3b8;">
      Analisi storica a scopo di simulazione.
      Nessuna garanzia sui risultati futuri.
    </small>

  `;
}

window.addEventListener("load", () => {

  renderV6Backtesting();

  setInterval(
    renderV6Backtesting,
    15000
  );

});

// ========================================
// V6 FOOTBALL PRO - AGENTE IA 2.0
// ========================================

// V129 SMART PREDICTIVE VALIDATION
function validateV129Market(match, market) {
  const leagueId = match.raw?.league?.id;
  const season = match.raw?.league?.season;

  if (leagueId == null || season == null) {
    return { passed: false, total: 0 };
  }

  const seen = new Set();

  const rows = loadV6ProHistory().filter(item => {
    const p = Number(item.probability);
    const created = Date.parse(item.createdAt);
    const kickoff = Date.parse(item.date);
    const settled = Date.parse(item.settledAt);

    if (
      item.validationVersion !== 129 ||
      item.leagueId !== leagueId ||
      item.season !== season ||
      item.market !== market ||
      item.status !== "settled" ||
      typeof item.won !== "boolean" ||
      !Number.isFinite(p) ||
      p < 75 || p > 100 ||
      !Number.isFinite(created) ||
      !Number.isFinite(kickoff) ||
      !Number.isFinite(settled) ||
      created >= kickoff ||
      settled <= kickoff ||
      settled > Date.now() ||
      !Number.isSafeInteger(item.fixtureId) ||
      item.fixtureId <= 0 ||
      seen.has(item.fixtureId)
    ) return false;

    seen.add(item.fixtureId);
    return true;
  });

  const total = rows.length;
  const wins = rows.filter(x => x.won).length;
  const rate = total ? wins / total : 0;

  const expected = total
    ? rows.reduce((sum, x) =>
        sum + Number(x.probability), 0
      ) / total / 100
    : 0;

  const z = 1.96;

  const lower = total
    ? (
        rate + z*z/(2*total) -
        z*Math.sqrt(
          rate*(1-rate)/total +
          z*z/(4*total*total)
        )
      ) / (1 + z*z/total)
    : 0;

  return {
    total,
    wins,
    rate,
    expected,
    lower,
    passed:
      total >= 50 &&
      lower >= 0.75 &&
      rate >= expected
  };
}

// V130 HALF TIME PREDICTION
function calculateV130HalfGoal(match, side, period) {

  const profile = match?.goalProfile;

  if (
    !["1T", "2T"].includes(period) ||
    !["Casa", "Trasferta"].includes(side) ||
    !Array.isArray(profile?.homeSamples) ||
    !Array.isArray(profile?.awaySamples)
  ) return NaN;

  const homeIds = new Set(
    profile.homeSamples.map(s => s.fixtureId)
  );

  const awayIds = new Set(
    profile.awaySamples.map(s => s.fixtureId)
  );

  const home = summarizeV6GoalSamples(
    profile.homeSamples.filter(
      s => !awayIds.has(s.fixtureId)
    )
  )[period];

  const away = summarizeV6GoalSamples(
    profile.awaySamples.filter(
      s => !homeIds.has(s.fixtureId)
    )
  )[period];

  if (home.n < 8 || away.n < 8) return NaN;

  const attack = side === "Casa"
    ? home.averageScored
    : away.averageScored;

  const defence = side === "Casa"
    ? away.averageConceded
    : home.averageConceded;

  if (
    !Number.isFinite(attack) ||
    !Number.isFinite(defence) ||
    attack < 0 || defence < 0
  ) return NaN;

  const lambda = (attack + defence) / 2;

  return 100 * (1 - Math.exp(-lambda));
}


function renderV6SimulationAgent(matches) {
  const report = buildV6BacktestingReport();

  
  const diagnostics = new Map();

  const rows = matches.map(match => {

    const p = match.probabilities || {};

    const combos = calculateV6ComboProbabilities(
      match.xg?.home,
      match.xg?.away
    ) || {};

    const options = [

...["1T", "2T"].flatMap(period =>
  ["Casa", "Trasferta"].map(side => ({
    market: `${side} Over 0.5 gol ${period}`,
    label: `${side} Over 0.5 gol ${period}`,
    value: calculateV130HalfGoal(
      match, side, period
    )
  }))
),

      
{
  market: "Casa Over 0.5 gol",
  label: "Casa Over 0.5 gol",
  value:
    Number.isFinite(match.xg?.home) &&
    match.xg.home > 0
      ? 100 * (1 - Math.exp(-match.xg.home))
      : NaN
},

{
  market: "Trasferta Over 0.5 gol",
  label: "Trasferta Over 0.5 gol",
  value:
    Number.isFinite(match.xg?.away) &&
    match.xg.away > 0
      ? 100 * (1 - Math.exp(-match.xg.away))
      : NaN
},

      
      {
        market: "Gol Gol",
        label: "GG / BTTS",
        value: Number(p.btts)
      },

{
  market: "No Gol",
  label: "No Gol",
  value: p.btts != null &&
    Number.isFinite(Number(p.btts))
      ? 100 - Number(p.btts)
      : NaN
},

      
{
  market: "Over 1.5 gol",
  label: "Over 1.5",
  value: p.over15 != null
    ? Number(p.over15)
    : NaN
},

    
      {
        market: "Over 2.5 gol",
        label: "Over 2.5",
        value: Number(p.over25)
      },

{
  market: "Under 2.5 gol",
  label: "Under 2.5",
  value: Number(p.under25)
},

      
      ...[
        "1X + Over 1.5",
        "X2 + Over 1.5",
        "1X + Over 2.5",
        "X2 + Over 2.5",
        "GG + Over 2.5"
      ].map(market => ({
        market,
        label: market,
        value: Number(combos[market]),
        combo: true
      }))

    ];
// V129 AUTO COMBO SIMULATION
recordV6ProPrematchCandidates([{
  match,
    validationVersion: 129,
  aiMarketOptions: options
    .filter(option =>
  option.combo === true ||
  [
    
"Casa Over 0.5 gol 1T",
"Trasferta Over 0.5 gol 1T",
"Casa Over 0.5 gol 2T",
"Trasferta Over 0.5 gol 2T",
    
    "Over 1.5 gol",
  "Gol Gol",
"Casa Over 0.5 gol",
"Trasferta Over 0.5 gol",
"No Gol",
  "Over 2.5 gol",
  "Under 2.5 gol"
].includes(option.market)
)
    .map(option => ({
      label: option.market,
      value: option.value,
      confidence:
        calculateConfidenceScore(match, option)
    }))
}]);
    const evaluated = options.map(option => {

      const confidence =
        calculateConfidenceScore(match, option);

      const historical = report.find(r =>
        r.market ===
        (option.combo ? "COMBO" : "ANOMALIA") +
        " | " + option.market + " | FT"
      );
// V121 SMART LEARNING LINK

const learningLeague =
  match.raw?.league?.id;

const learningSeason =
  match.raw?.league?.season;


const learningMarket =
  option.market === "Over 2.5 gol"
    ? "Over 2.5"
    : option.market === "Under 2.5 gol"
    ? "Under 2.5"
    : option.market;
      

let learningProfile = null;

try {
  const saved = JSON.parse(
  readV6SmartProfile(
      "v6_learning_profile_v7_" +
      learningLeague + "_" +
      learningSeason
    ) || "null"
  );

  learningProfile =
    saved?.profiles?.find(p =>
      p.market === learningMarket &&
      p.validationVersion === 121
    ) || null;

} catch {
  learningProfile = null;
}

const learningPassed =
  learningProfile?.historicalValidation === true &&
  learningProfile.train >= 100 &&
  learningProfile.test >= 50;
      let anti;

      if (!option.combo) {

        anti = evaluateV6AntiFalse(
          option, confidence, match
        );

      } else {

        const profile = match.goalProfile;

        const home = profile?.homeSamples || [];
        const away = profile?.awaySamples || [];

        const homeIds = new Set(
          home.map(s => s.fixtureId)
        );

        const awayIds = new Set(
          away.map(s => s.fixtureId)
        );

        const h = home.filter(
          s => !awayIds.has(s.fixtureId)
        );

        const a = away.filter(
          s => !homeIds.has(s.fixtureId)
        );

        const homeRate = h.length
          ? h.filter(s =>
              evaluateV6ProComboResult(
                option.market,
                s.goalsFor,
                s.goalsAgainst
              ) === true
            ).length / h.length * 100
          : 0;

        const awayRate = a.length
          ? a.filter(s =>
              evaluateV6ProComboResult(
                option.market,
                s.goalsAgainst,
                s.goalsFor
              ) === true
            ).length / a.length * 100
          : 0;

        const fixture = match.raw?.fixture;

        const eligible =

          Date.parse(fixture?.date) > Date.now() &&

          ["NS", "TIMED", "SCHEDULED"]
            .includes(fixture?.status?.short) &&

          h.length >= 8 &&
          a.length >= 8 &&

          homeRate >= 75 &&
awayRate >= 75 &&

          option.value >= 75 &&
          option.value <= 100 &&
          confidence >= 75 &&

          historical?.total >= 30 &&

          historical.expectedCount ===
            historical.total &&

          historical.actual >=
            historical.expected;

        anti = {
  comboStats: {
    homeRate,
    awayRate,
    homeCount: h.length,
    awayCount: a.length
  },

          status: eligible
            ? "almost-top"
            : "not-top",

          score: Math.min(
            clampPercent(option.value),
            confidence
          ),

          label: eligible
  ? "Campioni Combo coerenti"
  : "🔴 NO BET • " + (
      !(Date.parse(fixture?.date) > Date.now())
        ? "Partita non pre-match"
      : !["NS", "TIMED", "SCHEDULED"]
          .includes(fixture?.status?.short)
        ? "Stato non valido"
      : h.length < 8 || a.length < 8
        ? "Campione insufficiente"
      : homeRate < 75 || awayRate < 75
        ? "Frequenze insufficienti"
      : !(option.value >= 75 &&
          option.value <= 100)
        ? "Probabilita fuori soglia"
      : !(confidence >= 75)
        ? "Confidence insufficiente"
      : !(historical?.total >= 30)
        ? "Storico in raccolta"
      : historical.expectedCount !==
          historical.total
        ? "Storico incompleto"
      : "Storico non confermato"
    )
        };
      }
// V121 SMART LEARNING GATE

if (anti.status === "almost-top" &&
    !learningPassed) {

  anti = {
    ...anti,
    status: "not-top",
    label: !learningProfile
      ? "NO BET - Profilo V121 mancante"
      : "NO BET - Validazione 70/30 non superata"
  };
}
      // V129 SMART PREDICTIVE GATE

// V130 - SINGLE & COMBO VALIDATION
const predictive = validateV129Market(
  match,
  option.market
);
      

if (
  anti.status === "almost-top" &&
  !predictive.passed
) {
  anti = {
    ...anti,
    status: "not-top",
    label: "Validazione predittiva: " +
      predictive.total + "/50 esiti"
  };
}
      const key =
        option.market + " - " + anti.label;

      diagnostics.set(
        key,
        (diagnostics.get(key) || 0) + 1
      );

      return {

        match,
        market: option.market,
        probability: option.value,
        confidence,
        historical,
        predictive,
        anti,

        eligible:
          anti.status === "almost-top"

      };

    });

  
evaluated.sort((a, b) => {

  if (a.eligible !== b.eligible) {
    return Number(b.eligible) -
           Number(a.eligible);
  }

  if (a.eligible && b.eligible) {
    return (
      b.predictive.lower - a.predictive.lower ||
      b.predictive.total - a.predictive.total ||
      b.probability - a.probability
    );
  }

  return b.anti.score - a.anti.score;
});
    

    return evaluated.find(r => v133ProAllowedMarket(r.market));

  });

  

const tested = rows
  .filter(r =>
    r.eligible &&
    r.predictive?.passed === true
  )
  .sort((a, b) =>
    b.predictive.lower - a.predictive.lower ||
    b.predictive.total - a.predictive.total ||
    b.probability - a.probability
  );
  
// V86 - FOOTBALL STUDIO CONNECTION

window.v86FootballCandidates = tested.flatMap(r => {

  const fixture = r.match.raw?.fixture;

  const fixtureId = Number(fixture?.id);

  const validation = validateV129Market(
    r.match, r.market
  );

  if (
    !validation.passed ||
    !Number.isSafeInteger(fixtureId) ||
    fixtureId <= 0 ||
    !(Date.parse(fixture?.date) > Date.now()) ||
    !["NS", "TIMED", "SCHEDULED"]
      .includes(fixture?.status?.short) ||
    !Number.isFinite(r.probability) ||
    r.probability < 75 ||
    r.probability > 100 ||
    !Number.isFinite(r.confidence) ||
    r.confidence < 75
  ) {
    return [];
  }

  return [{
    id: [
      "football",
      fixtureId,
      r.market
    ].join("|"),

    fixtureId,
    sport: "football",

    home: r.match.home,
    away: r.match.away,
    league: r.match.league || "",
    kickoff: fixture.date,

    market: r.market,
    marketKey: r.market,

    modelProbability: r.probability,
    confidence: r.confidence,

    frequency: validation.rate * 100,
    sampleSize: validation.total,

    reference: Math.min(
      r.probability,
      validation.lower * 100
    ),

    statisticalValidated: true,

    source: "V6 PRO EXPERT",
    generatedAt: new Date().toISOString()
  }];
});

console.log(
  "V86 Football Candidates:",
  window.v86FootballCandidates.length
);
// V128 PRO HYBRID EXPERT
const watchlist = rows
  .filter(r =>
    !r.eligible &&
    Date.parse(r.match.raw?.fixture?.date) > Date.now() &&
    Date.parse(r.match.raw?.fixture?.date) <=
      Date.now() + 4 * 86400000 &&
    ["NS", "TIMED", "SCHEDULED"]
      .includes(r.match.raw?.fixture?.status?.short) &&
    (r.match.goalAnomalies || []).some(a =>
      a.status === "BASELINE_PASS"
    )
  )
  .sort((a, b) => b.anti.score - a.anti.score)
  .slice(0, 6);
  // V128 INDEPENDENT ANOMALIES
const hybridAnomalies = matches
  .filter(m =>
    Date.parse(m.raw?.fixture?.date) > Date.now() &&
    Date.parse(m.raw?.fixture?.date) <=
      Date.now() + 4 * 86400000 &&
    ["NS", "TIMED", "SCHEDULED"]
      .includes(m.raw?.fixture?.status?.short)
  )
  .flatMap(m =>
    (m.goalAnomalies || [])
      .filter(a =>
        a.status === "BASELINE_PASS" &&
        
a.homeSamples >= 8 &&
a.awaySamples >= 8 &&
a.leagueSamples >= 40 &&
Number.isFinite(a.frequencyHome) &&
Number.isFinite(a.frequencyAway) &&
Number.isFinite(a.leagueFrequency) &&
a.frequencyHome >= 80 &&
a.frequencyAway >= 80 &&
a.frequencyHome <= 100 &&
a.frequencyAway <= 100 &&
a.leagueFrequency >= 0 &&
a.leagueFrequency <= 100 &&
Number.isFinite(a.difference) &&
a.difference >= 15
              
      )
      .map(a => ({ match: m, anomaly: a }))
  )
  .sort((a, b) =>
    b.anomaly.difference - a.anomaly.difference
  );
  // V128 HYBRID EQUILIBRATA
const hybridBalanced = watchlist
  .filter(r =>
    Number.isFinite(r.probability) &&
    r.probability >= 75 &&
    r.probability <= 100 &&
    Number.isFinite(r.confidence) &&
    r.confidence >= 75
  )
  .sort((a, b) =>
    b.anti.score - a.anti.score
  );

// V90 - PRO STUDY FEED
try {
  const approved = new Set(tested.map(r =>
    String(r.match.raw?.fixture?.id)));
  const study = new Map();

  for (const {match: m, anomaly: a} of hybridAnomalies) {
    const f = m.raw?.fixture;
    const id = Number(f?.id);

    if (!Number.isSafeInteger(id) || id <= 0 ||
        approved.has(String(id)) ||
        !(Date.parse(f.date) > Date.now())) continue;

    if (!study.has(id)) {
      study.set(id, {
        fixtureId: id,
        sport: "football",
        status: "study",
        home: m.home,
        away: m.away,
        league: m.league || "",
        date: f.date,
        markets: []
      });
    }

    study.get(id).markets.push({
      category: "goals",
      label: a.market,
      period: a.period,
      evidence: "historical",
      homeFrequency: a.frequencyHome,
      awayFrequency: a.frequencyAway,
      leagueFrequency: a.leagueFrequency,
      homeSamples: a.homeSamples,
      awaySamples: a.awaySamples,
      leagueSamples: a.leagueSamples,
      difference: a.difference,
      reason: "Scostamento storico dal campionato; validazione predittiva non confermata."
    });
  }

  localStorage.setItem("v90_study_pro", JSON.stringify({
    version: "V90-STUDY",
    source: "pro",
    generatedAt: new Date().toISOString(),
    matches: [...study.values()]
  }));
} catch (error) {
  console.warn("V90 PRO Studio:", error);
}

  
  return `

    <article class="match-card"
      style="background:#0b1524;
      border:1px solid #38bdf8;
      color:#ffffff;">

      <h2 style="color:#38bdf8;">
      🧠 V131 PREDICTIVE EXPERT
      </h2>

<div class="market-box"
  style="border:1px solid #38bdf8;padding:12px;">

  <strong>Segnali validati: ${tested.length}</strong>

  <p>Ordinati per solidita statistica.</p>

  <p>${tested.length
    ? "Quota effettiva da verificare. Solo simulazione."
    : "Nessun segnale validato. Non forzare selezioni."}</p>

  <a href="#v131ValidatedSignals"
     style="color:#38bdf8;">
    Vai ai segnali validati
  </a>

</div>

<div class="market-box"
  style="border:1px solid #38bdf8;padding:12px;">

  <h3 style="color:#38bdf8;">
    📅 RIEPILOGO GIORNALIERO
  </h3>

  ${getSearchDates().map(day => {
    const daily = matches.filter(m => {
      const dt = new Date(m.raw?.fixture?.date || "");
      return Number.isFinite(dt.getTime()) &&
        formatApiDate(dt) === day;
    });

    const upcoming = daily.filter(m =>
      ["NS", "TIMED", "SCHEDULED"].includes(
        m.raw?.fixture?.status?.short
      ) &&
      Date.parse(m.raw?.fixture?.date) > Date.now()
    );

    return `
      <div style="padding:10px 0;border-bottom:1px solid #334155;">
        <strong>${escapeHtml(day.split("-").reverse().join("/"))}</strong>
        <p>Partite rilevate: ${daily.length}</p>
        <p>Partite ancora da iniziare: ${upcoming.length}</p>
      </div>
    `;
  }).join("")}

  <small>
    Conteggi delle partite ricevute nei campionati selezionati.
    Zero non esclude un problema di copertura API.
  </small>

</div>

      
<details class="market-box"
  style="border:1px solid #64748b;margin:12px 0;">
  <summary style="color:#94a3b8;font-weight:bold;padding:10px;">
    🔬 Anomalie storiche - solo studio
  </summary>
  

  <p>Anomalie rilevate: ${hybridAnomalies.length}</p>

  ${hybridAnomalies.length === 0
    ? "<p>Nessuna anomalia statistica disponibile.</p>"
    : hybridAnomalies.map(({match: m, anomaly: a}) => `
      <div class="market-box"
        style="border:1px solid #22e6a3;
        padding:12px;margin:10px 0;">

        <strong>
          ${escapeHtml(m.home)} -
          ${escapeHtml(m.away)}
        </strong>

        <h4 style="color:#22e6a3;">
          ${escapeHtml(a.market)} -
          ${escapeHtml(a.period)}
        </h4>

        
<strong style="color:#22e6a3;">
  ✓ ANOMALIA STATISTICA CONFERMATA
</strong>

${[
  ["Casa", a.frequencyHome, a.homeHits, a.homeSamples],
  ["Trasferta", a.frequencyAway, a.awayHits, a.awaySamples],
  ["Campionato", a.leagueFrequency, null, a.leagueSamples]
].map(([label, pct, hits, n]) => `
  <div style="margin-top:10px;">
    <div style="display:flex;justify-content:space-between;">
      <span>
        ${label} • ${hits == null ? n + " partite" : hits + "/" + n}
      </span>
      <strong>${pct.toFixed(1)}%</strong>
    </div>

    <div style="height:8px;background:#334155;border-radius:6px;overflow:hidden;">
      <div style="height:100%;width:${pct}%;background:${hits == null ? "#64748b" : "#22e6a3"};"></div>
    </div>
  </div>
`).join("")}

<p>
  Scostamento: +${a.difference.toFixed(1)} punti %
</p>

<small>
  Frequenze storiche, non probabilita di vincita.
  Validazione predittiva separata.
</small>


      </div>
    `).join("")}

</details>

<details class="market-box"
  style="border:1px solid #64748b;margin:12px 0;">
  <summary style="color:#94a3b8;font-weight:bold;padding:10px;">
    🔬 Diagnostica segnali non validati
  </summary>
  <p>Solo studio statistico - Stake reale: 0 €</p>
  

  ${hybridBalanced.length === 0
    ? "<p>Nessun candidato equilibrato disponibile.</p>"
    : hybridBalanced.map(r => `
      <div class="market-box"
        style="margin:10px 0;padding:12px;">

        <strong>
          ${escapeHtml(r.match.home)} -
          ${escapeHtml(r.match.away)}
        </strong>

        <p>🟡 DA VALUTARE</p>
        <p>Mercato: ${escapeHtml(r.market)}</p>
        <p>Probabilita IA: ${r.probability.toFixed(1)}%</p>
        <p>Quota teorica: ${(100 / r.probability).toFixed(2)}</p>
        <p>Confidence: ${r.confidence}%</p>
${r.anti.comboStats ? `
<div class="market-box"
  style="border:1px solid #38bdf8;padding:10px;">
  <strong style="color:#38bdf8;">
    🔬 DIAGNOSTICA COMBO 4.0
  </strong>

  <p>Frequenza casa:
    ${r.anti.comboStats.homeRate.toFixed(1)}%
  </p>

  <p>Frequenza trasferta:
    ${r.anti.comboStats.awayRate.toFixed(1)}%
  </p>

  <p>Campione casa:
    ${r.anti.comboStats.homeCount}
  </p>

  <p>Campione trasferta:
    ${r.anti.comboStats.awayCount}
  </p>

  <p>Soglia richiesta: 75%</p>
</div>
` : ""}
<details style="margin:10px 0;">
  <summary style="color:#38bdf8;">
    🔬 DETTAGLIO ANOMALIE STATISTICHE
  </summary>

  <p>Campione casa:
    ${r.match.goalProfile?.homeSamples?.length ?? 0}
  </p>

  <p>Campione trasferta:
    ${r.match.goalProfile?.awaySamples?.length ?? 0}
  </p>

<div class="market-box"
  style="border:1px solid #38bdf8;padding:10px;">

  <strong style="color:#38bdf8;">
    🛠️ DIAGNOSTICA STORICO API
  </strong>

  ${["home", "away"].map(side => {
    const id = Number(
      r.match.raw?.teams?.[side]?.id
    );

    const d = window.V6GoalDiagnostics?.[id];

    return `
      <p><strong>
        ${side === "home" ? "CASA" : "TRASFERTA"}
      </strong></p>

      <p>Stato: ${escapeHtml(d?.status || "NON ESEGUITO")}</p>

      <p>Partite ricevute: ${d?.received ?? "N/D"}</p>

      <p>${escapeHtml(d?.message || "Diagnostica non disponibile")}</p>
    `;
  }).join("")}

</div>

  ${(r.match.goalAnomalies || []).length === 0
    ? "<p>Nessuna anomalia gol confermata.</p>"
    : r.match.goalAnomalies.map(a => `
      <div class="market-box"
        style="margin:8px 0;padding:10px;">

        <strong style="color:#22e6a3;">
          ${escapeHtml(a.market)}
          - ${escapeHtml(a.period)}
        </strong>

        <p>Frequenza casa: ${a.frequencyHome.toFixed(1)}%</p>
        <p>Frequenza trasferta: ${a.frequencyAway.toFixed(1)}%</p>
        <p>Media campionato: ${a.leagueFrequency.toFixed(1)}%</p>
        <p>Anomalia: +${a.difference.toFixed(1)} punti %</p>
        <p>Campione campionato: ${a.leagueSamples}</p>

      </div>
    `).join("")}

</details>

        <p>${escapeHtml(r.anti.label)}</p>

        <small>Solo studio - Non validato</small>

      </div>
    `).join("")}

</details>

${renderV6LearningPanel(matches)}
${renderV6LearningMemory()}
${renderV6FullBackup()}
<details class="market-box"
  style="border:1px solid #38bdf8;
  margin:12px 0;">

  <summary style="color:#38bdf8;
    font-weight:bold;padding:10px;">

    🔬 ANTI-FALSE DIAGNOSTIC 3.0

  </summary>

  <p>Mercati controllati:
    ${[...diagnostics.values()].reduce((a,b) => a+b, 0)}</p>

  ${[...diagnostics.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([reason, count]) => `

      <div class="market-box"
        style="margin:8px 0;">

        <span>${escapeHtml(reason)}</span>

        <strong style="color:#38bdf8;">
          ${count}
        </strong>

      </div>

    `).join("")}

  <small>
    Primo motivo di esclusione
    per ciascun mercato analizzato.
  </small>

</details>

      <div class="bankroll-grid">

        <div>
          <span>Partite analizzate</span>
          <strong>${rows.length}</strong>
        </div>

        <div>
          <span>Segnali da studiare</span>
          <strong>${tested.length}</strong>
        </div>

        <div>
          <span>NO BET</span>
          <strong>
            ${rows.length - tested.length}
          </strong>
        </div>

        <div>
          <span>Stake reale</span>
          <strong>0,00 €</strong>
        </div>

<div>
  <span>Capitale virtuale disponibile</span>

  <strong data-v6-virtual-balance
    style="color:#22e6a3;">

    ${window.V6ProBankroll
      ? window.V6ProBankroll
          .getStats().balance
          .toFixed(2) + " €"
      : "N/D"}

  </strong>
</div>

<div>
  <span>Profitto / Perdita virtuale</span>

  <strong data-v6-virtual-profit>

    ${window.V6ProBankroll
      ? window.V6ProBankroll
          .getStats().profit
          .toFixed(2) + " €"
      : "N/D"}

  </strong>
</div>

      </div>

      
<div class="bankroll-grid"
  style="margin:15px 0;">

  <div style="border:1px solid #22c55e;">

    <strong style="color:#22e6a3;">
      🎯 SINGOLA
    </strong>

    <p>${tested.length > 0
      ? "🟢 Analisi disponibile"
      : "Nessun segnale idoneo"}
    </p>

    <small>Confronto quote manuali</small>

  </div>

  <div style="border:1px solid #38bdf8;">

    <strong style="color:#38bdf8;">
      🔗 MULTIPLA
    </strong>

    <p>${tested.length >= 2
      ? "Confronto disponibile"
      : "Segnali insufficienti"}
    </p>

    <small>Simulazione statistica</small>

  </div>

</div>


<h3 id="v131ValidatedSignals" style="color:#22e6a3;">

  🟢 SEGNALI PREDITTIVI VALIDATI
</h3>

${tested.length === 0

  ? `<p>Nessun segnale supera
       tutti i controlli.</p>`

  : tested.map(r => `

    <details class="market-box"
      style="margin:10px 0;
      border:1px solid #22c55e;">

      <summary style="padding:10px;
        font-weight:bold;
        color:#22e6a3;">

        🟢 ${escapeHtml(r.match.home)}
        vs
        ${escapeHtml(r.match.away)}

        <p style="color:white;">
          ${escapeHtml(r.market)}
        </p>

      
<small>
  Modello: ${r.probability.toFixed(1)}% |
  Wilson: ${(r.predictive.lower * 100).toFixed(1)}% |
  Esiti: ${r.predictive.wins}/${r.predictive.total}
</small>


      </summary>

      
<div style="padding:12px;background:#172337;border-radius:10px;">

  <p>Probabilita stimata dal modello:
    <strong>${r.probability.toFixed(1)}%</strong>
  </p>

  <p>Esiti pre-match verificati:
    ${r.predictive.wins}/${r.predictive.total}
  </p>

  <p>Frequenza osservata:
    ${(r.predictive.rate * 100).toFixed(1)}%
  </p>

  <p>Limite inferiore Wilson 95%:
    ${(r.predictive.lower * 100).toFixed(1)}%
  </p>

  <p>Rischio stimato dal modello:
    ${(100 - r.probability).toFixed(1)}%
  </p>

  <small>
    Validazione storica superata.
    Nessuna garanzia sull'esito futuro.
  </small>

</div>


      <div class="market-box">

        <strong>QUOTA BOOKMAKER</strong>

        <input
          type="number"
          class="v6-ai-odds"
          min="1.01"
          step="0.01"
          inputmode="decimal"
          placeholder="Inserisci quota"
          data-probability="${r.probability}"
          data-v86-selection="${escapeHtml(["football", Number(r.match.raw?.fixture?.id), r.market].join("|"))}"
          style="width:100%;
          padding:12px;
          margin:10px 0;
          background:#080d16;
          color:white;
          border:1px solid #38bdf8;
          border-radius:8px;
          font-size:18px;"
        >

        <div class="v6-ai-value-result">
          
Inserisci la quota effettiva.
Riferimento prudenziale:
${Math.min(r.probability, r.predictive.lower * 100).toFixed(1)}%.
Margine minimo richiesto: 5 punti percentuali.

        </div>

      </div>

      <small>
        ${escapeHtml(r.anti.label)}
      </small>

    </details>

  `).join("")
}


<details class="market-box"
  style="border:1px solid #38bdf8;
  margin-top:15px;">

  <summary style="color:#38bdf8;
    font-weight:bold;padding:10px;">

    🧠 COMBO INTELLIGENCE 3.0

  </summary>

  ${[
    "1X + Over 1.5",
    "X2 + Over 1.5",
    "1X + Over 2.5",
    "X2 + Over 2.5",
    "GG + Over 2.5"

  ].map(market => {

    const h = report.find(r =>
      r.market ===
      "COMBO | " + market + " | FT"
    );

    return `

      <div class="market-box"
        style="margin:10px 0;">

        <strong style="color:#38bdf8;">
          ${escapeHtml(market)}
        </strong>

        <p>Esiti verificati:
          ${h?.total || 0}</p>

        <p>Successo osservato:
          ${h
            ? h.actual.toFixed(1) + "%"
            : "N/D"}
        </p>

        <p>Previsione media:
          ${h && h.expected !== null
            ? h.expected.toFixed(1) + "%"
            : "N/D"}
        </p>

        <p style="color:#fbbf24;">

          ${!h || h.total < 30

            ? "⏳ RACCOLTA DATI"

            : "📊 CAMPIONE DA MONITORARE"}

        </p>

      </div>

    `;

  }).join("")}

  <small>
    Storico delle Combo sulla stessa partita.
    Nessuna conferma automatica di giocata.
  </small>

</details>

      ${renderV6MultipleSimulator(tested)}

    </article>

  `;
}

// ========================================
// V6 PRO - SIMULATORE MULTIPLA 2.0
// ========================================

function renderV6MultipleSimulator(rows) {

  const valid = rows.filter(r =>
    
r.eligible === true &&
r.predictive?.passed === true &&
    
    Number.isFinite(r.probability) &&
    r.probability > 0 &&
    r.probability <= 100 &&
    Number.isSafeInteger(
      Number(r.match.raw?.fixture?.id)
    ) &&
    Number(r.match.raw?.fixture?.id) > 0
  );

  const options = valid.map(r => `

    <option
      value="${Number(r.match.raw.fixture.id)}"
      data-p="${r.probability}"
      
data-home="${Number(r.match.raw?.teams?.home?.id) || ""}"
data-away="${Number(r.match.raw?.teams?.away?.id) || ""}"

      data-kickoff="${Date.parse(
        r.match.raw.fixture.date
      )}">

      ${escapeHtml(r.match.home)} -
      ${escapeHtml(r.match.away)}
      | ${escapeHtml(r.market)}

    </option>

  `).join("");

  return `

    <div class="market-box"
      id="v6MultipleSimulator"
      style="margin-top:15px;
      border:1px solid #38bdf8;">

      <h3 style="color:#38bdf8;">
        🔗 SIMULATORE MULTIPLA 2.0
      </h3>

      <p>Confronto statistico virtuale</p>

      ${new Set(valid.map(r =>
        Number(r.match.raw.fixture.id)
      )).size < 2

        ? `<p>NO BET - Segnali insufficienti
             per il confronto.</p>`

        : `

        <select id="v6MultiFirst"
          style="width:100%;padding:12px;
          margin:8px 0;">

          <option value="">
            Seleziona primo evento
          </option>

          ${options}

        </select>

        <select id="v6MultiSecond"
          style="width:100%;padding:12px;
          margin:8px 0;">

          <option value="">
            Seleziona secondo evento
          </option>

          ${options}

        </select>

<p>QUOTA TOTALE MULTIPLA</p>

<input
  id="v6MultiOdds"
  type="number"
  min="1.01"
  step="0.01"
  inputmode="decimal"
  placeholder="Inserisci quota totale"
  style="width:100%;
  padding:12px;
  background:#080d16;
  border:1px solid #38bdf8;
  border-radius:8px;
  color:white;
  font-size:18px;"
>

        <div id="v6MultipleResult"
          style="color:#38bdf8;
          padding:12px;">

          Seleziona due eventi differenti.

        </div>

      `}

      <small>
        Calcolo ipotetico.
        Nessuna giocata automatica.
      </small>

    </div>

  `;
}


function updateV6MultipleAnalysis(event) {

  if (![
    "v6MultiFirst",
    "v6MultiSecond",
    "v6MultiOdds"
  ].includes(event.target.id)) return;

  const first =
    document.getElementById("v6MultiFirst");

  const second =
    document.getElementById("v6MultiSecond");

  const result =
    document.getElementById("v6MultipleResult");

  const odds = Number(
    document.getElementById("v6MultiOdds")?.value
  );

  if (!first || !second || !result) return;

  if (!first.value || !second.value) {

    result.textContent =
      "Seleziona due eventi.";

    return;
  }

  if (first.value === second.value) {

    result.textContent =
      "Seleziona due partite differenti.";

    return;
  }

  const a = first.selectedOptions[0];
  const b = second.selectedOptions[0];

// V131 ANTI-CORRELATION
const teamsA = [
  a.dataset.home,
  a.dataset.away
].filter(Boolean);

const teamsB = [
  b.dataset.home,
  b.dataset.away
].filter(Boolean);

if (
  teamsA.length !== 2 ||
  teamsB.length !== 2 ||
  teamsA.some(id => teamsB.includes(id))
) {
  result.textContent =
    "Confronto escluso: squadre correlate o dati insufficienti.";

  result.style.color = "#f59e0b";
  return;
}

result.style.color = "#38bdf8";

  
  const times = [
    Number(a.dataset.kickoff),
    Number(b.dataset.kickoff)
  ];

  if (times.some(t =>
    !Number.isFinite(t) || t <= Date.now()
  )) {

    result.textContent =
      "Scansione da aggiornare.";

    return;
  }

  const p1 = Number(a.dataset.p) / 100;
  const p2 = Number(b.dataset.p) / 100;

  if ([p1, p2].some(p =>
    !Number.isFinite(p) || p <= 0 || p > 1
  )) {

    result.textContent =
      "Probabilita non disponibili.";

    return;
  }

  const joint = p1 * p2;

  const lower = Math.max(0, p1 + p2 - 1);
  const upper = Math.min(p1, p2);

  const analysis = calculateV6ValueAnalysis(
    joint * 100, odds
  );

  result.innerHTML = `

    <strong>📊 MULTIPLA SIMULATA</strong>

    <p>Probabilita teorica:
      ${(joint * 100).toFixed(1)}%</p>

    <p>Limiti matematici:
      ${(lower * 100).toFixed(1)}% -
      ${(upper * 100).toFixed(1)}%</p>

    <p>Quota equa teorica:
      ${(1 / joint).toFixed(2)}</p>

    ${analysis

      ? `<p>${escapeHtml(
          formatV6ValueAnalysis(analysis)
        )}</p>`

      : `<p>Inserisci la quota totale.</p>`
    }

    <small>
      Indipendenza non verificata.
      Stake reale: 0,00 €.
    </small>

  `;
}

document.addEventListener(
  "change", updateV6MultipleAnalysis
);

document.addEventListener(
  "input", updateV6MultipleAnalysis
);

// SMART LEARNING 4.0 - BACKTEST STORICO

function renderV6LearningPanel(matches) {
  const leagues = new Map();

  for (const m of matches) {
    const l = m.raw?.league;
    if (!l?.id || !l?.season) continue;
    leagues.set(
      l.id + "|" + l.season,
      l.name + " - " + l.season
    );
  }
// V121 SMART COVERAGE

const coverage = [...leagues].map(([id, name]) => {

  const [league, season] = id.split("|");

  let profiles = [];

  try {
    const saved = JSON.parse(
      readV6SmartProfile(
        "v6_learning_profile_v7_" +
        league + "_" + season
      ) || "null"
    );

    profiles = Array.isArray(saved?.profiles)
      ? saved.profiles.filter(
          p => p.validationVersion === 121
        )
      : [];

  } catch {}

  const fixtures = matches.filter(m =>
    String(m.raw?.league?.id) === league &&
    String(m.raw?.league?.season) === season
  ).length;

  return {
    id,
    name,
    fixtures,
    checked: profiles.length,
    passed: profiles.filter(
      p => p.historicalValidation === true
    ).length
  };
});

coverage.sort((a, b) =>
  Number(a.checked > 0) -
  Number(b.checked > 0) ||
  b.fixtures - a.fixtures
);

const priority = coverage.find(
  c => c.checked === 0
);
  window.v6RefreshCoverage = () => {

  const current = document.getElementById(
    "v6SmartCoveragePanel"
  );

  if (!current) return;

  const temp = document.createElement("div");

  temp.innerHTML = renderV6LearningPanel(matches);

  const updated = temp.querySelector(
    "#v6SmartCoveragePanel"
  );

  if (updated) {
    current.replaceWith(updated);
  }
};
  return `
    <details id="v6SmartLearningPanel" class="market-box">
      <summary style="color:#38bdf8;
        font-weight:bold;padding:10px;">
      🧠 SMART LEARNING 7.0
      </summary>

      <p>Backtesting storico sperimentale</p>

      <select data-learning-league
        style="width:100%;padding:12px;">
        ${[...leagues].map(([id,name]) =>
          `<option value="${escapeHtml(id)}">
            ${escapeHtml(name)}
          </option>`
        ).join("")}
      </select>
<div id="v6SmartCoveragePanel" class="market-box"
  style="margin-top:12px;
  border:1px solid #38bdf8;">

  <h3 style="color:#38bdf8;">
    🎯 SMART COVERAGE V121
  </h3>

  <p>Campionati con profili V121:
    ${coverage.filter(c =>
      c.checked > 0
    ).length}/${coverage.length}
  </p>

  ${coverage.map(c => `
    <p>
      
${c.checked === 16 ? "🟢" : "🟠"}
${escapeHtml(c.name)}<br>
Mercati verificati: ${c.checked}/16<br>
Validati: ${c.passed}/16<br>

      Partite: ${c.fixtures}
    </p>
  `).join("")}

  ${priority ? `
    <p>🎯 Priorita:
      ${escapeHtml(priority.name)}
    </p>

    <button type="button"
      style="width:100%;padding:12px;"
      data-priority="${escapeHtml(priority.id)}"
      onclick="if(!v6RecoveryState.running)this.closest('details').querySelector('[data-learning-league]').value=this.dataset.priority">
      🎯 SELEZIONA PRIORITARIO
    </button>
  ` : `
    <p>Controllare eventuali mercati mancanti.</p>
  `}

</div>
      <button type="button"
        style="width:100%;margin-top:12px;
        padding:12px;"
        onclick="runV6SmartLearning(this)">
        🔬 ANALIZZA STORICO CAMPIONATO
      </button>
<button type="button"
  style="width:100%;margin-top:12px;
  padding:14px;background:#166534;
  color:white;font-weight:bold;"
  onclick="runV6AutoRecovery(this)">
  ⚡ RECUPERA TUTTI I CAMPIONATI
</button>

<button type="button"
  style="width:100%;margin-top:8px;
  padding:12px;background:#991b1b;
  color:white;font-weight:bold;"
  onclick="stopV6AutoRecovery()">
  ⏹ INTERROMPI RECUPERO
</button>

<div data-recovery-status
  style="white-space:pre-line;
  margin-top:12px;color:#38bdf8;">
  Auto Smart Recovery 9.0 pronto.
</div>
      <div data-learning-output
        style="white-space:pre-line;
        margin-top:12px;">
        Seleziona un campionato.
      </div>
    </details>
  `;
}

// V122 AUTO SMART RECOVERY

const v6RecoveryState = {
  running: false,
  stop: false,
  requests: 0,
  maxRequests: 40
};

async function v6RecoveryRequest(url, automatic) {

  if (automatic) {

    if (v6RecoveryState.stop) {
      throw new Error("RECUPERO INTERROTTO");
    }

    if (v6RecoveryState.requests >=
        v6RecoveryState.maxRequests) {
      throw new Error("STOP BUDGET SESSIONE");
    }

    v6RecoveryState.requests++;
  }

  return window.V6ApiGuardian.request(url);
}
  async function runV6SmartLearning(btn, automatic = false) {
  const panel = btn.closest("details");
      const memoryStatus = await v6SmartMemoryReady;

  if (memoryStatus.error) {
    alert(
      "Errore memoria IndexedDB: " +
      memoryStatus.error
    );
    return;
  }
  const out = panel.querySelector(
    "[data-learning-output]"
  );
if (v6RecoveryState.running && !automatic) {
  return;
}
  const [league, season] = panel
    .querySelector("[data-learning-league]")
    .value.split("|").map(Number);

  if (!league || !season) {
    out.textContent = "Campionato non disponibile";
    return;
  }

  btn.disabled = true;
  const leagueName = panel
  .querySelector("[data-learning-league]")
  .selectedOptions[0].textContent.trim();

out.textContent =
  "Caricamento storico: " + leagueName;

    try {
    const allGames = new Map();
    const counts = [];
    let apiCalls = 0;

    // V126 - EXTENDED HISTORICAL RECOVERY

const recoveryYears = [season, season - 1];

if (season >= 2026) {
  recoveryYears.push(season - 2);
}

for (const year of recoveryYears) {

      const url = BACKEND +
        "/api/football?path=%2Ffixtures" +
        "&league=" + league +
        "&season=" + year +
        "&status=FT";

      let storage = null;
      let data = null;

      try {
        storage = await caches.open(
          "v6-learning-cache-v1"
        );

        const saved = await storage.match(url);

        if (saved) {
          const item = await saved.json();

          const ttl = year === season
            ? 21600000
            : 2592000000;

      if (
  Number.isFinite(item.savedAt) &&
  item.savedAt <= Date.now() &&
  Date.now() - item.savedAt < ttl &&
  Array.isArray(item.data?.response) &&
  item.data.response.length > 0 &&
  Object.keys(item.data.errors || {}).length === 0 &&
  Number(item.data.paging?.total || 1) === 1
) {
            data = item.data;
          }
        }
      } catch (e) {
        console.warn("Smart Cache:", e);
      }

      if (!data) {
        out.textContent =
          "Caricamento stagione " + year;

      let response;

for (let attempt = 0; attempt < 3; attempt++) {

  try {
    response =
  await v6RecoveryRequest(url, automatic);

const probe = await response.clone()
  .json().catch(() => null);

const apiError = JSON.stringify(
  probe?.errors || {}
);

if (/per.day|daily|day limit|requests per day/i
    .test(apiError)) {
  throw new Error(
    "STOP GIORNALIERO: " + apiError
  );
}

if (response.status === 429 ||
    /rateLimit|too many requests|per-minute/i
      .test(apiError)) {
  throw new Error(
    "rateLimit: " + apiError
  );
}

break;

  } catch (error) {

    const message = String(error.message || error);

    const rateLimited =
      /rateLimit|too many requests|per-minute|429/i
        .test(message);

    if (message.includes("STOP GIORNALIERO") ||
    !rateLimited || attempt === 2) {
      throw error;
    }

    const seconds = message.match(
      /riprova tra\s+(\d+)\s+second/i
    );

    const wait = Math.max(
      65,
      seconds ? Number(seconds[1]) + 5 : 65
    );

    for (let left = wait; left > 0; left--) {

      out.textContent =
        "API Guardian: pausa di sicurezza\n" +
        "Ripresa automatica tra " +
        left + " secondi";

      await new Promise(resolve =>
        setTimeout(resolve, 1000)
      );
    }
  }
}

        apiCalls++;

        if (!response.ok)
          throw new Error("HTTP " + response.status);

        data = await response.json();

        if (
          !Array.isArray(data.response) ||
          Object.keys(data.errors || {}).length
        ) {
          throw new Error(
            "API: " + JSON.stringify(data.errors || {})
          );
        }

        if (Number(data.paging?.total || 1) > 1)
          throw new Error("Storico paginato");

        if (storage && data.response.length > 0) {
          try {
            await storage.put(url, new Response(
              JSON.stringify({
                savedAt: Date.now(),
                data
              })
            ));
          } catch (e) {
            console.warn("Cache Save:", e);
          }
        }
      }

      let count = 0;

      for (const g of data.response) {
        if (
          g.fixture?.status?.short !== "FT" ||
          Number(g.league?.id) !== league ||
          Number(g.league?.season) !== year ||
          !Number.isSafeInteger(g.fixture?.id) ||
          !g.teams?.home?.id ||
          !g.teams?.away?.id ||
          !Number.isInteger(g.goals?.home) ||
          !Number.isInteger(g.goals?.away) ||
          g.goals.home < 0 ||
          g.goals.away < 0 ||
          !Number.isFinite(
            Date.parse(g.fixture.date)
          ) ||
          Date.parse(g.fixture.date) +
            10800000 > Date.now() ||
          allGames.has(g.fixture.id)
        ) continue;

        allGames.set(g.fixture.id, g);
        count++;
      }

      counts.push(year + ": " + count);
    }

    const games = [...allGames.values()]
      .sort((a,b) =>
        Date.parse(a.fixture.date) -
        Date.parse(b.fixture.date)
      );

        const markets = {
          
...Object.fromEntries(
  ["1T", "2T"].flatMap(period =>
    ["Casa", "Trasferta"].map(side => [
      `${side} Over 0.5 gol ${period}`,
      g => evaluateV6GoalAnomaly({
        market: `${side} Over 0.5 gol`,
        period
      }, g)?.won ?? null
    ])
  )
),
          
          "Casa Over 0.5 gol": g =>
  g.goals.home >= 1,

"Trasferta Over 0.5 gol": g =>
  g.goals.away >= 1,
      "Gol Gol": g =>
        g.goals.home > 0 &&
        g.goals.away > 0,
"Over 1.5 gol": g =>
  g.goals.home + g.goals.away >= 2,
      "Over 2.5": g =>
        g.goals.home + g.goals.away >= 3,
          "No Gol": g =>
  g.goals.home === 0 ||
  g.goals.away === 0,
"Under 2.5": g =>
  g.goals.home + g.goals.away <= 2,
      "1X + Over 1.5": g =>
        g.goals.home >= g.goals.away &&
        g.goals.home + g.goals.away >= 2,

      "X2 + Over 1.5": g =>
        g.goals.away >= g.goals.home &&
        g.goals.home + g.goals.away >= 2,

      "1X + Over 2.5": g =>
        g.goals.home >= g.goals.away &&
        g.goals.home + g.goals.away >= 3,

      "X2 + Over 2.5": g =>
        g.goals.away >= g.goals.home &&
        g.goals.home + g.goals.away >= 3,

      "GG + Over 2.5": g =>
        g.goals.home > 0 &&
        g.goals.away > 0 &&
        g.goals.home + g.goals.away >= 3
    };

        const profiles = [];

    let report =
      "SMART LEARNING 7.0\n" +
      counts.join("\n") +
      "\nTotale storico: " + games.length +
      "\nRichieste API: " + apiCalls +
      "\n";
const teamIds = new Set();
const teamNames = new Map();
const seasonTeams = new Map();

let numericIds = 0;
let stringIds = 0;

for (const g of games) {

  const year = String(g.league.season);

  if (!seasonTeams.has(year)) {
    seasonTeams.set(year, new Set());
  }

  for (const team of [
    g.teams.home,
    g.teams.away
  ]) {

    const id = String(team.id);

    teamIds.add(id);
    seasonTeams.get(year).add(id);

    if (typeof team.id === "number")
      numericIds++;

    if (typeof team.id === "string")
      stringIds++;

    const name = String(team.name || "")
      .trim().toLowerCase();

    if (!name) continue;

    if (!teamNames.has(name)) {
      teamNames.set(name, new Set());
    }

    teamNames.get(name).add(id);
  }
}

const duplicateNames =
  [...teamNames.values()]
    .filter(ids => ids.size > 1).length;

const sharedTeams = [...teamIds].filter(id =>
  [...seasonTeams.values()]
    .every(ids => ids.has(id))
).length;

report +=
  "\nTEAM ID DIAGNOSTIC" +
  "\nSquadre uniche: " + teamIds.size +
  "\nID numerici: " + numericIds +
  "\nID testuali: " + stringIds +
  "\nNomi con ID differenti: " +
  duplicateNames +
  "\nSquadre comuni alle stagioni: " +
  sharedTeams + "\n";

for (const [year, ids] of seasonTeams) {
  report += "\nSquadre " + year +
    ": " + ids.size;
}

report += "\n";

const monthlyGames = new Map();

for (const g of games) {

  const month = new Date(g.fixture.date)
    .toISOString().slice(0, 7);

  monthlyGames.set(
    month,
    (monthlyGames.get(month) || 0) + 1
  );
}

report += "\nHISTORICAL DISTRIBUTION";

if (games.length > 0) {

  report +=
    "\nPrima partita: " +
    games[0].fixture.date.slice(0, 10) +
    "\nUltima partita: " +
    games[games.length - 1]
      .fixture.date.slice(0, 10);
}

report +=
  "\nMesi con partite: " +
  monthlyGames.size;

for (const [month, total] of
  [...monthlyGames.entries()].sort()) {

  report += "\n" + month +
    ": " + total + " partite";
}

report += "\n";
    for (const [market, event] of
      Object.entries(markets)) {

const marketGames = / (1T|2T)$/.test(market)
  ? games.filter(g =>
      typeof event(g) === "boolean"
    )
  : games;
      
      const samples = [];
const diagnostic = {
  home: 0,
  away: 0,
  league: 0
};
      const rate = rows =>
        rows.filter(event).length / rows.length;

      for (const g of marketGames) {

        const kickoff =
          Date.parse(g.fixture.date);

        const past = marketGames.filter(x =>
          Date.parse(x.fixture.date) +
            10800000 <= kickoff
        );

        const home = past.filter(x =>
          x.teams.home.id === g.teams.home.id
        ).slice(-8);

        const away = past.filter(x =>
          x.teams.away.id === g.teams.away.id
        ).slice(-8);

    if (home.length < 8)
  diagnostic.home++;

if (away.length < 8)
  diagnostic.away++;

if (past.length < 40)
  diagnostic.league++;

if (
  home.length < 8 ||
  away.length < 8 ||
  past.length < 40
) continue;

        const a =
          (rate(home) + rate(away)) / 2;

        const ref = rate(past);

        samples.push({
          kickoff,
          actual: event(g) ? 1 : 0,
          A: a,
          B: a * 0.5 + ref * 0.5,
          REF: ref
        });
      }

      const split =
        Math.floor(samples.length * 0.70);

      const test = samples.slice(split);

      const train = samples.slice(0, split)
        .filter(x =>
          x.kickoff + 10800000 <=
          test[0]?.kickoff
        );

      report += "\n" + market +
        "\nPartite verificabili: " +
        samples.length +
"\nEscluse: " +
(games.length - samples.length) +
"\nCasa con meno di 8 precedenti: " +
diagnostic.home +
"\nTrasferta con meno di 8 precedenti: " +
diagnostic.away +
"\nStorico campionato inferiore a 40: " +
diagnostic.league +
"\nCampione training: " + train.length +
"\nCampione test: " + test.length;

      if (train.length < 100 ||
    test.length < 50) {

        report +=
          "\nCampione insufficiente\n";

        continue;
      }

      const score = (rows, model) =>
        rows.reduce((sum, x) =>
          sum + (x[model] - x.actual) ** 2,
          0
        ) / rows.length;

      const models = ["REF", "B", "A"];

      models.sort((a,b) =>
        score(train, a) - score(train, b)
      );

      const selected = models[0];

      const result =
        score(test, selected);

      const reference =
        score(test, "REF");

      const trainGain =
  score(train, "REF") -
  score(train, selected);

const testGain =
  reference - result;

const relativeGain =
  reference > 0
    ? testGain / reference
    : 0;

const improved =
  selected !== "REF" &&
  trainGain >= 0.01 &&
  testGain >= 0.01 &&
  relativeGain >= 0.05;

      profiles.push({
  market,
  selected,
  train: train.length,
  test: test.length,
  brier: result,
  reference,
  improved,
  validationVersion: 121,
  trainingRatio: 0.70,
  trainGain,
  testGain,
  relativeGain,
  historicalValidation: improved,
  predictiveValidated: false,
  validatedAt: new Date().toISOString()
});

      report +=
        "\nApprendimento: " + train.length +
        "\nVerifica: " + test.length +
        "\nModello selezionato: " + selected +
        "\nBrier verifica: " +
          result.toFixed(3) +
        "\nBrier riferimento: " +
          reference.toFixed(3) +
        "\n" + (improved
          ? "MIGLIORAMENTO SPERIMENTALE"
          : "NESSUN VANTAGGIO CONFERMATO") +
        "\n";
    }

    try {
      await writeV6SmartProfile(
        "v6_learning_profile_v7_" +
          league + "_" + season,

        JSON.stringify({
          version: 7,
          marketSchema: 130,
          league,
          season,
          savedAt: new Date().toISOString(),
          historicalGames: games.length,
          profiles
        })
      );

      report +=
"\nMEMORIA SMART LEARNING: OK" +
"\nDatabase: IndexedDB V125" +
"\nVerifica salvataggio: OK" +
  "\nProfili salvati: " + profiles.length +
  "\nCampionato ID: " + league +
  "\nStagione: " + season;
const memoryPanel =
  document.getElementById("v6LearningMemoryPanel");

if (memoryPanel) {
  const wasOpen = memoryPanel.open;
  memoryPanel.outerHTML = renderV6LearningMemory();

  const updatedPanel =
    document.getElementById("v6LearningMemoryPanel");

  if (updatedPanel) {
    updatedPanel.open = wasOpen;
  }
          }
    if (typeof window.v6RefreshCoverage === "function") {
  window.v6RefreshCoverage();
    }
    } catch (error) {
    report +=
  "\nERRORE MEMORIA SMART LEARNING: " +
  error.name + " - " + error.message;
    }

    out.textContent = report;

  } catch (error) {
    out.textContent = "Errore Smart Learning: " +
      error.message;
  } finally {
    btn.disabled = false;
  }
}
// V122 - AUTO SMART RECOVERY 9.0

function v6RecoveryHasProfile(id) {

  try {

    const key = "v6_learning_profile_v7_" +
      id.replace("|", "_");

    const saved = JSON.parse(
      readV6SmartProfile(key) || "null"
    );

    
return saved?.marketSchema === 130 &&
  Array.isArray(saved?.profiles) &&
  saved.profiles.some(
    p => p.validationVersion === 121
  );
    

  } catch {
    return false;
  }
}

async function runV6AutoRecovery(btn) {
  const memoryStatus = await v6SmartMemoryReady;

  if (memoryStatus.error) {
    alert(
      "Errore memoria IndexedDB: " +
      memoryStatus.error
    );
    return;
  }
  if (v6RecoveryState.running) return;

  const panel = btn.closest("details");

  const select = panel.querySelector(
    "[data-learning-league]"
  );

  const manual = panel.querySelector(
    'button[onclick="runV6SmartLearning(this)"]'
  );

  const status = panel.querySelector(
    "[data-recovery-status]"
  );

  const out = panel.querySelector(
    "[data-learning-output]"
  );

  if (!select || !manual || !status || !out)
    return;

  if (manual.disabled) return;

  const missing = Array.from(select.options)
    .filter(o => o.value &&
      !v6RecoveryHasProfile(o.value))
    .map(o => ({
      id: o.value,
      name: o.textContent.trim()
    }));

  v6RecoveryState.running = true;
  v6RecoveryState.stop = false;
  v6RecoveryState.requests = 0;

  btn.disabled = true;
  select.disabled = true;
  manual.disabled = true;

  let completed = 0;
  let skipped = 0;
  let reason = "";

  try {

    for (const item of missing) {

      if (v6RecoveryState.stop ||
          !panel.isConnected) {
        reason = "RECUPERO INTERROTTO";
        break;
      }

      if (v6RecoveryState.requests >=
          v6RecoveryState.maxRequests) {
        reason = "BUDGET SESSIONE RAGGIUNTO";
        break;
      }

      select.value = item.id;

      status.textContent =
        "Recupero " +
        (completed + skipped + 1) +
        "/" + missing.length +
        "\n" + item.name;

      await runV6SmartLearning(manual, true);

      manual.disabled = true;

      if (v6RecoveryHasProfile(item.id)) {
        completed++;
      } else {
        skipped++;
      }

      if (/STOP GIORNALIERO|STOP BUDGET|rateLimit|429|protezione attiva|RECUPERO INTERROTTO/i
          .test(out.textContent)) {
        reason = out.textContent;
        break;
      }

      await new Promise(resolve =>
        setTimeout(resolve, 3000)
      );
    }

  } catch (error) {

    reason = String(error.message || error);

  } finally {

    v6RecoveryState.running = false;

    btn.disabled = false;
    select.disabled = false;
    manual.disabled = false;

    status.textContent =
      "SESSIONE TERMINATA" +
      "\nCampionati recuperati: " + completed +
      "\nNon completati: " + skipped +
      "\nTentativi API: " +
      v6RecoveryState.requests +
      (reason ? "\n" + reason : "") +
      "\nStorico conservato.";
  }
}

function stopV6AutoRecovery() {
  v6RecoveryState.stop = true;
}

// V6 PRO - SMART LEARNING MEMORY 8.0

function renderV6LearningMemory() {

  const records = [];

  try {
    const memoryKeys = new Set([
  ...Object.keys(localStorage),
  ...v6SmartProfileCache.keys()
]);

for (const key of memoryKeys) {

      if (!key?.startsWith(
        "v6_learning_profile_v7_"
      )) continue;

      try {
        const data = JSON.parse(
          readV6SmartProfile(key)
        );

        if (data.version === 7 &&
            Array.isArray(data.profiles)) {
          records.push(data);
        }
      } catch {}
    }
  } catch {}

  const names = {
    135: "Serie A",
    39: "Premier League",
    140: "La Liga",
    78: "Bundesliga",
    61: "Ligue 1"
  };

  return `
    <details id="v6LearningMemoryPanel" class="market-box"
      style="border:1px solid #38bdf8;
      margin:12px 0;">

      <summary style="color:#38bdf8;
        font-weight:bold;padding:10px;">
        🧠 SMART LEARNING MEMORY 8.0
      </summary>

      <p>Campionati salvati: ${records.length}</p>

      ${records.map(r => `
        <div class="market-box">

          <h3 style="color:#38bdf8;">
            ${escapeHtml(
              names[r.league] ||
              "Campionato " + r.league
            )} - ${escapeHtml(r.season)}
          </h3>

          <p>Storico: ${escapeHtml(
            r.historicalGames
          )} partite</p>

          ${r.profiles.map(p => `
            <div class="market-box">

              <strong>
                ${escapeHtml(p.market)}
              </strong>

              <p>Modello: ${escapeHtml(
                p.selected
              )}</p>

              <p>Verifiche: ${escapeHtml(
                p.test
              )}</p>

              <p style="color:${
  p.validationVersion !== 121
    ? "#eab308"
    : p.historicalValidation === true
      ? "#22c55e"
      : "#ef4444"
};">
  ${p.validationVersion !== 121
    ? "🟠 PROFILO DA AGGIORNARE"
    : p.historicalValidation === true
      ? "🟢 VALIDAZIONE STORICA 70/30 OK"
      : "🔴 VALIDAZIONE NON SUPERATA"}
</p>

<p>Vantaggio Brier: ${
  Number.isFinite(p.relativeGain)
    ? (p.relativeGain * 100).toFixed(1) + "%"
    : "N/D"
}</p>

<small>
  Validazione futura: ${
    p.predictiveValidated === true
      ? "OK"
      : "IN OSSERVAZIONE"
  }
</small>

            </div>
          `).join("")}

        </div>
      `).join("")}

      <small>
        Profili sperimentali.
        Nessuna modifica automatica
        delle probabilita.
      </small>

    </details>
  `;
}
// V6 PRO - BACKUP INTEGRALE 2.0

function renderV6FullBackup() {
  return `
    <details class="market-box"
      style="border:1px solid #22c55e;
      margin:12px 0;">

      <summary style="color:#22c55e;
        font-weight:bold;padding:10px;">
        💾 BACKUP INTEGRALE 2.0
      </summary>

      <p>Protezione storico V6 Pro</p>

      <button type="button"
        style="width:100%;padding:14px;"
        onclick="exportV6FullBackup(this)">
        💾 SCARICA BACKUP COMPLETO
      </button>
      <h3 style="color:#38bdf8;">
        📂 RIPRISTINA BACKUP COMPLETO
      </h3>

      <input type="file"
        accept=".json,application/json"
        style="width:100%;margin:12px 0;"
        onchange="restoreV6FullBackup(this)">
      <p data-v6-backup-status
        style="white-space:pre-line;">
        Nessun backup effettuato.
      </p>

    </details>
  `;
}

async function exportV6FullBackup(btn) {

  const out = btn.closest("details")
    .querySelector("[data-v6-backup-status]");

  btn.disabled = true;

  try {

    const keys = new Set([
      "v6_pro_prediction_history_v1",
      "v6_pro_goal_anomalies_history_v1",
      "v6_pro_bankroll_v1",
      "v6_pro_last_scan_v1",
      "v6_studio_pro_feed_v1"
    ]);

    const local = {};
    const archives = [];

    for (let i = 0;
      i < localStorage.length; i++) {

      const key = localStorage.key(i);

      if (
        keys.has(key) ||
        /^v6_learning_profile_v7_\d+_\d+$/
          .test(key || "")
      ) {
        local[key] = JSON.parse(
          localStorage.getItem(key)
        );
      }
    }
// V125 - BACKUP INDEXEDDB

const memoryStatus = await v6SmartMemoryReady;

if (memoryStatus.error) {
  throw new Error(
    "Memoria IndexedDB non disponibile: " +
    memoryStatus.error
  );
}

for (const [key, raw] of v6SmartProfileCache) {

  if (
    /^v6_learning_profile_v7_\d+_\d+$/
      .test(key)
  ) {
    local[key] = JSON.parse(raw);
  }
}
    out.textContent =
      "Preparazione archivio storico...";

    if (await caches.has(
      "v6-learning-cache-v1"
    )) {

      const cache = await caches.open(
        "v6-learning-cache-v1"
      );

      for (const req of await cache.keys()) {

        const url = new URL(req.url);

        const league = Number(
          url.searchParams.get("league")
        );

        const season = Number(
          url.searchParams.get("season")
        );

        if (
          url.origin !== new URL(BACKEND).origin ||
          url.pathname !== "/api/football" ||
          url.searchParams.get("path") !==
            "/fixtures" ||
          url.searchParams.get("status") !== "FT" ||
          !Number.isSafeInteger(league) ||
          league <= 0 ||
          !Number.isSafeInteger(season) ||
          season < 1900
        ) continue;

        const response = await cache.match(req);

        if (!response) continue;

        const item = await response.json();

        if (!Array.isArray(
          item.data?.response
        )) continue;

        archives.push({
          league,
          season,
          item
        });
      }
    }

    const backup = {
      format: "V6-PRO-FULL-BACKUP",
      version: 2,
      exportedAt: new Date().toISOString(),
      local,
      archives
    };

    const blob = new Blob(
      [JSON.stringify(backup)],
      { type: "application/json" }
    );

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;

    link.download =
      "V6-PRO-BACKUP-COMPLETO-" +
      new Date().toISOString()
        .replace(/[:.]/g, "-") +
      ".json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() =>
      window.URL.revokeObjectURL(url), 30000
    );

    out.textContent =
      "✅ Backup generato\n" +
      "Sezioni salvate: " +
      Object.keys(local).length +
      "\nArchivi stagionali: " +
      archives.length +
      "\nDimensione: " +
      (blob.size / 1024).toFixed(1) +
      " KB\nControlla la cartella Download.";

  } catch (error) {

    out.textContent =
      "Errore backup: " + error.message;

  } finally {

    btn.disabled = false;
  }
}
// V6 PRO - RIPRISTINO PROTETTO 3.0

async function restoreV6FullBackup(input) {

  const file = input.files?.[0];
  if (!file) return;

  const out = input.closest("details")
    .querySelector("[data-v6-backup-status]");

  input.disabled = true;

  let added = 0;
  let sections = 0;
  let archives = 0;

  try {
const memoryStatus = await v6SmartMemoryReady;

if (memoryStatus.error) {
  throw new Error(
    "Memoria IndexedDB non disponibile: " +
    memoryStatus.error
  );
}
    if (file.size > 50 * 1024 * 1024)
      throw new Error("File troppo grande");

    const backup = JSON.parse(await file.text());

    if (
      backup.format !== "V6-PRO-FULL-BACKUP" ||
      backup.version !== 2 ||
      !backup.local ||
      typeof backup.local !== "object" ||
      !Array.isArray(backup.archives)
    ) {
      throw new Error("Backup non compatibile");
    }

    const histories = [
      "v6_pro_prediction_history_v1",
      "v6_pro_goal_anomalies_history_v1"
    ];

    const allowed = new Set([
      ...histories,
      "v6_pro_bankroll_v1",
      "v6_pro_last_scan_v1",
      "v6_studio_pro_feed_v1"
    ]);

    const entries = Object.entries(backup.local)
      .filter(([key]) =>
        allowed.has(key) ||
        /^v6_learning_profile_v7_\d+_\d+$/
          .test(key)
      );

    for (const [key, value] of entries) {

      if (histories.includes(key)) {

        if (!Array.isArray(value) ||
            !value.every(x =>
              x &&
              typeof x.id === "string" &&
              Number.isSafeInteger(x.fixtureId) &&
              x.fixtureId > 0 &&
              typeof x.market === "string" &&
              Number.isFinite(Date.parse(x.date)) &&
              ["pending", "settled"].includes(x.status) &&
              (x.status !== "settled" ||
                typeof x.won === "boolean")
            )) {
          throw new Error("Storico non valido");
        }

      } else if (
        key.startsWith("v6_learning_profile_v7_")
      ) {

        if (
          value?.version !== 7 ||
          !Array.isArray(value.profiles) ||
          key !== "v6_learning_profile_v7_" +
            value.league + "_" + value.season
        ) {
          throw new Error("Profilo non valido");
        }

      } else if (
        !value || typeof value !== "object"
      ) {
        throw new Error("Sezione non valida");
      }
    }

    if (!confirm(
      "Backup compatibile.\n" +
      "Sezioni: " + entries.length +
      "\nArchivi: " + backup.archives.length +
      "\n\nRecuperare soltanto i dati mancanti?"
    )) {

      out.textContent =
        "Verifica OK. Ripristino annullato.";

      return;
    }

    for (const [key, value] of entries) {
// V125 - RESTORE INDEXEDDB

if (
  /^v6_learning_profile_v7_\d+_\d+$/
    .test(key)
) {

  if (readV6SmartProfile(key) === null) {

    await writeV6SmartProfile(
      key,
      JSON.stringify(value)
    );

    sections++;
  }

  continue;
}
      const saved = localStorage.getItem(key);

      if (histories.includes(key)) {

        const current = JSON.parse(
          saved || "[]"
        );

        if (!Array.isArray(current))
          throw new Error("Storico locale non valido");

        const ids = new Set(
          current.map(x => x.id)
        );

        for (const item of value) {

          if (ids.has(item.id)) continue;

          current.push(item);
          ids.add(item.id);
          added++;
        }

        localStorage.setItem(
          key, JSON.stringify(current)
        );

      } else if (saved === null) {

        localStorage.setItem(
          key, JSON.stringify(value)
        );

        sections++;
      }
    }

    const cache = await caches.open(
      "v6-learning-cache-v1"
    );

    for (const a of backup.archives) {

      if (
        !Number.isSafeInteger(a.league) ||
        a.league <= 0 ||
        !Number.isSafeInteger(a.season) ||
        a.season < 1900 ||
        !Number.isFinite(a.item?.savedAt) ||
        !Array.isArray(a.item?.data?.response) ||
        Object.keys(a.item.data.errors || {}).length
      ) continue;

      const url = BACKEND +
        "/api/football?path=%2Ffixtures" +
        "&league=" + a.league +
        "&season=" + a.season +
        "&status=FT";

      if (await cache.match(url)) continue;

      await cache.put(url, new Response(
        JSON.stringify(a.item),
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      ));

      archives++;
    }

    out.textContent =
      "✅ RIPRISTINO COMPLETATO\n" +
      "Record recuperati: " + added +
      "\nSezioni recuperate: " + sections +
      "\nArchivi recuperati: " + archives +
      "\nDati esistenti conservati." +
      "\nRiapri la V6 Pro.";

  } catch (error) {

    out.textContent =
      "Ripristino interrotto: " +
      error.message +
      "\nRecord aggiunti: " + added +
      "\nSezioni aggiunte: " + sections +
      "\nArchivi aggiunti: " + archives;

  } finally {

    input.disabled = false;
    input.value = "";
  }
}
// V86 - FOOTBALL STUDIO EXPORT

const v86FootballExportBtn =
  document.createElement("button");

v86FootballExportBtn.type = "button";

v86FootballExportBtn.textContent =
  "📺 ESPORTA CALCIO V6 STUDIO";

v86FootballExportBtn.style.cssText =
  "width:100%;padding:14px;" +
  "margin:12px 0;background:#0369a1;" +
  "color:white;border:0;" +
  "border-radius:10px;font-weight:bold;";

document.getElementById("v133Settings").appendChild(v86FootballExportBtn);

v86FootballExportBtn.onclick = () => {

  try {
    const stored = JSON.parse(
      localStorage.getItem(
        "v6_studio_football_feed_v1"
      ) || "[]"
    );

    const now = Date.now();

    const current =
      window.v86FootballCandidates || [];

    const selections = Array.isArray(stored)
      ? stored.filter(item =>
          item.validated === true &&
          current.some(candidate =>
            candidate.id === item.id &&
            candidate.statisticalValidated === true &&
            candidate.reference === item.reference
          ) &&
          Number.isFinite(item.odds) &&
          item.odds >= 1.25 &&
          item.frequency >= 75 &&
          item.sampleSize >= 50 &&
          item.reference - 100 / item.odds >= 5 &&
          Date.parse(item.kickoff) > now &&
          now - Date.parse(item.quoteAt) >= 0 &&
          now - Date.parse(item.quoteAt) <
            30 * 60 * 1000
        )
      : [];

    const payload = {
      version: "V86",
      source: "V6 PRO EXPERT",
      generatedAt: new Date().toISOString(),
      selections
    };

    const blob = new Blob(
      [JSON.stringify(payload, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "V86-STUDIO-CALCIO.json";

    link.click();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    alert(
      "V86 Studio - Selezioni esportate: " +
      selections.length
    );

  } catch (error) {
    alert("Errore export: " + error.message);
  }
};
