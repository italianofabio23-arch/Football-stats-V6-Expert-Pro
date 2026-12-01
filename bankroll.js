
"use strict";

// V6 FOOTBALL PRO 2.0
// BANKROLL CONTROL - SIMULAZIONE

(() => {

  const KEY = "v6_pro_bankroll_v1";
  const $ = id => document.getElementById(id);

  const money = n =>
    n.toLocaleString("it-IT", {
      style: "currency",
      currency: "EUR"
    });

  const round = n => Math.round(n * 100) / 100;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));

      if (
        data &&
        Number.isFinite(data.initial) &&
        data.initial >= 0 &&
        Array.isArray(data.history) &&
        data.history.every(b =>
          Number.isFinite(b.stake) &&
          b.stake > 0 &&
          Number.isFinite(b.returned) &&
          b.returned >= 0
        )
      ) {
        return data;
      }
    } catch (e) {
      console.warn("Bankroll:", e);
    }

    return {
      initial: 0,
      history: []
    };
  }

  let state = load();

  function stats() {

    const staked = state.history.reduce(
      (sum, b) => sum + b.stake, 0
    );

    const returned = state.history.reduce(
      (sum, b) => sum + b.returned, 0
    );

    const profit = round(returned - staked);

    return {
      staked,
      profit,
      balance: round(state.initial + profit),
      roi: staked > 0
        ? profit / staked * 100
        : 0
    };
  }

  function save() {
    try {
      localStorage.setItem(
        KEY, JSON.stringify(state)
      );
      render();
    } catch (e) {
      alert("Salvataggio non riuscito.");
      state = load();
      render();
    }
  }

  function drawChart() {

    const canvas = $("bankrollChart");
    if (!canvas) return;

    canvas.width = canvas.clientWidth || 320;
    canvas.height = 120;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#243b53";

    for (let y = 20; y < h; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    let balance = state.initial;
    const values = [balance];

    state.history.forEach(b => {
      balance += b.returned - b.stake;
      values.push(balance);
    });

    const min = Math.min(...values, state.initial);
    const max = Math.max(...values, min + 1);

    ctx.strokeStyle = "#22e6a3";
    ctx.lineWidth = 3;
    ctx.beginPath();

    if (values.length === 1) {

      ctx.moveTo(8, h / 2);
      ctx.lineTo(w - 8, h / 2);

    } else {

      values.forEach((v, i) => {

        const x = 8 + i * (w - 16) /
          (values.length - 1);

        const y = h - 12 -
          (v - min) / (max - min) * (h - 24);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);

      });
    }

    ctx.stroke();
  }

  function render() {

    const s = stats();

    if (!$("currentBalance")) return;

    $("currentBalance").textContent =
      money(s.balance);

    $("initialBudget").textContent =
      money(state.initial);

    $("netProfit").textContent =
      money(s.profit);

    $("currentStake").textContent =
      money(s.staked);

    $("bankrollROI").textContent =
      s.roi.toFixed(2) + "%";

    $("netProfit").style.color =
      s.profit >= 0 ? "#22e6a3" : "#ff5757";

    
document.querySelectorAll(
  "[data-v6-virtual-balance]"
).forEach(el => {
  el.textContent = money(s.balance);
});

document.querySelectorAll(
  "[data-v6-virtual-profit]"
).forEach(el => {
  el.textContent = money(s.profit);
});

drawChart();
    
  }

  function askMoney(message, initial = "") {

    const input = prompt(message, initial);

    if (input === null || !input.trim()) {
      return null;
    }

    const value = Number(
      input.trim().replace(",", ".")
    );

    return Number.isFinite(value) &&
      value >= 0
      ? round(value)
      : null;
  }

  function configure() {

    if (state.history.length > 0) {
      alert(
        "Budget iniziale bloccato: " +
        "lo storico delle simulazioni va preservato."
      );
      return;
    }

    const value = askMoney(
      "Inserisci il budget virtuale in euro:",
      String(state.initial)
    );

    if (value === null) return;

    state.initial = value;
    save();
  }

  function manage() {

    const s = stats();

    if (s.balance <= 0) {
      alert("Nessun capitale virtuale disponibile.");
      return;
    }

    const stake = askMoney(
      "Importo virtuale della simulazione:"
    );

    if (
      stake === null ||
      stake <= 0 ||
      stake > s.balance
    ) {
      alert("Importo non valido.");
      return;
    }

    const returned = askMoney(
      "Ritorno virtuale lordo ottenuto." +
      "\nInserisci 0 se la simulazione è persa."
    );

    if (returned === null) return;

    state.history.push({
      stake,
      returned,
      date: new Date().toISOString()
    });

    save();
  }

  function init() {

    $("budgetSettings")?.addEventListener(
      "click", configure
    );

    $("openBankroll")?.addEventListener(
      "click", manage
    );

    render();

    window.addEventListener(
      "resize", drawChart
    );

    console.info("V6 PRO BANKROLL CONTROL: OK");
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", init
    );
  } else {
    init();
  }

// V6 PRO - BANKROLL INTERFACE

window.V6ProBankroll = Object.freeze({

  getStats: () => ({
    ...stats(),
    initial: state.initial
  })

});
  
})();
