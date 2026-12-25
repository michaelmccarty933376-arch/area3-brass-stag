/* ==========================================================================
   A.R.E.A. III — ORDER OF THE BRASS STAG
   Core Application Engine (State, Rotation, Sigil Lock, SVG Seals & Audio)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.AREA3_DATA;
  const STORAGE_KEY = "area3_brass_stag_state_v1";

  const DEFAULT_STATE = () => ({
    stealthMode: false,
    mobileMode: false,
    xp: 0,
    sanity: 100,
    drainFreezeUntil: 0,
    watchSecondsRemaining: 12.5 * 3600,
    selectedStation: "I92",
    mapDragUnlocked: false,
    stationCoords: DATA.stations.reduce((acc, s) => {
      acc[s.code] = { x: s.x, y: s.y };
      return acc;
    }, {}),
    lines: DATA.stations.reduce((acc, s) => {
      acc[s.code] = {
        tons: 0,
        speed: s.speedTarget,
        dtMins: 0,
        status: s.isConverting ? "clear" : "hub",
        activePin: null
      };
      return acc;
    }, {}),
    ledger: [],
    checklists: DATA.paperChecklists.map((label, i) => ({
      id: i,
      label,
      done: false
    })),
    notes: { general: "", maintenance: "", safety: "" },
    stats: {
      ravensSent: 0,
      shiftRavens: 0,
      splicesLogged: 0,
      banishedCount: 0,
      recoveryCount: 0,
      checklistStreak: 0,
      streak80t: 0
    },
    earnedHonors: {},
    archive: [],
    sigilPattern: [0, 4, 8]
  });

  let state = loadState();
  let audioCtx = null;
  let activeSoundNodes = [];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(DEFAULT_STATE(), parsed);
      // Sync checklist labels to exact 12 definitions in data.js while keeping done state
      merged.checklists = DATA.paperChecklists.map((label, i) => ({
        id: i,
        label,
        done: Boolean(parsed.checklists && parsed.checklists[i] && parsed.checklists[i].done)
      }));
      return merged;
    } catch (e) {
      return DEFAULT_STATE();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore quota errors */
    }
    if (window.AREA3_HUD && typeof window.AREA3_HUD.sync === "function") {
      window.AREA3_HUD.sync(state);
    }
  }

  function toast(msg) {
    const c = document.getElementById("toast-container");
    if (!c) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${r}`;
  }

  function getRotationInfo(date = new Date()) {
    const anchor = new Date(DATA.rotationAnchorISO + "T00:00:00");
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffDays = Math.floor((today - anchor) / 86400000);
    const idx = ((diffDays % 8) + 8) % 8;
    return DATA.rotationCycle[idx];
  }

  function getRankForXP(xp) {
    let current = DATA.ranks[0];
    let next = DATA.ranks[1] || current;
    for (let i = 0; i < DATA.ranks.length; i++) {
      if (xp >= DATA.ranks[i].xp) {
        current = DATA.ranks[i];
        next = DATA.ranks[i + 1] || DATA.ranks[i];
      }
    }
    return { current, next };
  }

  function getSanityStage(sanity) {
    if (sanity >= 80) return { stage: "Stage I", cls: "badge-emerald" };
    if (sanity >= 60) return { stage: "Stage II", cls: "badge-emerald" };
    if (sanity >= 40) return { stage: "Stage III", cls: "badge-amber" };
    if (sanity >= 20) return { stage: "Stage IV", cls: "badge-amber" };
    return { stage: "Stage V", cls: "badge-crimson" };
  }

  function getTotals() {
    let totalTons = 0;
    let totalDT = 0;
    let speedSum = 0;
    let speedCount = 0;
    DATA.stations.forEach((s) => {
      if (!s.isConverting) return;
      const line = state.lines[s.code];
      totalTons += Number(line.tons || 0);
      totalDT += Number(line.dtMins || 0);
      if (line.speed > 0) {
        speedSum += Number(line.speed);
        speedCount++;
      }
    });
    return {
      totalTons,
      totalDT,
      avgSpeed: speedCount ? Math.round(speedSum / speedCount) : 0
    };
  }

  function earnHonor(id, reason) {
    if (state.earnedHonors[id]) return;
    state.earnedHonors[id] = {
      date: new Date().toISOString().slice(0, 10),
      reason
    };
    const h = DATA.battleHonors.find((x) => x.id === id);
    if (h) toast(`Purity Seal Earned: ${h.name} (${h.motto})`);
  }

  function checkAutoHonors() {
    const { totalTons, totalDT } = getTotals();
    if (totalTons >= 91) earnHonor("laurel-91", `${totalTons.toFixed(2)}t Watch`);
    if (totalTons >= 80) earnHonor("seal-80t", `${totalTons.toFixed(2)}t Watch`);
    if (state.stats.streak80t >= 3) earnHonor("unbroken-streak", "3x >=80t Streak");
    if (totalTons >= 80 && state.stats.splicesLogged === 0) earnHonor("unbroken-web", "0 Splices @ >=80t");
    if (state.stats.checklistStreak >= 4) earnHonor("aegis-defects", "4-Shift Checklist Streak");
    if (state.stats.shiftRavens >= 3) earnHonor("triune-resurgence", "3+ Ravens in Watch");
    if (totalTons >= 75 && totalDT <= 30) earnHonor("iron-antler-bastion", `${totalDT}m DT @ ${totalTons.toFixed(1)}t`);
    if (state.stats.banishedCount >= 12 && totalTons >= 75) earnHonor("scourge-tindalos", "12+ Banished @ >=75t");
    const palletizerCount = state.ledger.filter((e) => /palletizer|hold/i.test(e.reason)).length;
    if (palletizerCount >= 8 && totalTons >= 70) earnHonor("chthonian-hoist", "8+ Palletizer/Hold @ >=70t");
    const bemaLogs = state.ledger.filter((e) => e.line === "BEMA");
    const bemaMins = bemaLogs.reduce((sum, e) => sum + Number(e.mins || 0), 0);
    if ((bemaLogs.length >= 6 || bemaMins >= 120) && totalTons >= 75) earnHonor("sovereign-bema", "BEMA Hub Mastery");
    if (state.stats.banishedCount >= 6) earnHonor("reliquary-purger", "6+ Artifacts Banished");
    const bladeJamCount = state.ledger.filter((e) => /blade|jam/i.test(e.reason)).length;
    if (bladeJamCount >= 5) earnHonor("crimson-nip", "5+ Blade/Jam Interventions");
    if (state.stats.ravensSent >= 10) earnHonor("emerald-clock", "10+ Total Ravens");
    if (state.stats.recoveryCount >= 3) earnHonor("sanity-anchor", "3+ Recovery Rites");
    if (state.xp >= 150000) earnHonor("lord-commander-seal", "Rank 26 @ 150,000 XP");
  }

  function sendTheRaven() {
    const { totalTons } = getTotals();
    state.stats.ravensSent++;
    state.stats.shiftRavens++;
    let xpGain = 15;
    if (totalTons >= 80) xpGain += 25;
    if (totalTons >= 80) xpGain *= 2;
    state.xp += xpGain;
    if (totalTons >= 91) {
      const { next } = getRankForXP(state.xp);
      if (state.xp < next.xp) state.xp = next.xp;
    }
    checkAutoHonors();
    saveState();
    renderAll();
    toast(`Raven Dispatched! +${xpGain} XP (${totalTons.toFixed(2)} / 91.00t)`);
  }

  function buildPassdownText() {
    const rot = getRotationInfo();
    const { totalTons, totalDT } = getTotals();
    const convLogged = state.ledger.filter((e) => e.line !== "BEMA").reduce((s, e) => s + Number(e.mins || 0), 0);
    const today = new Date().toISOString().slice(0, 10);
    const linesOut = DATA.stations
      .filter((s) => s.isConverting)
      .map((s) => `• ${s.code}: ${Number(state.lines[s.code].tons).toFixed(2)} / ${s.target.toFixed(2)} t (${state.lines[s.code].dtMins}m DT)`)
      .join("\n");

    return [
      `Date: ${today}`,
      `Area 3 Production Summary (Shift ${rot.code})`,
      linesOut,
      `Breakdowns (${convLogged} mins logged | ${totalDT} total DT mins)`,
      `Total Tonnage: ${totalTons.toFixed(2)} / 91.00 target`
    ].join("\n");
  }

  function logIncident(lineCode, reason, mins) {
    const m = Math.max(1, Number(mins || 1));
    const entry = {
      id: Date.now(),
      time: new Date().toTimeString().slice(0, 5),
      line: lineCode,
      reason: reason || "Line Fault",
      mins: m
    };
    state.ledger.unshift(entry);
    if (lineCode !== "BEMA") {
      state.lines[lineCode].dtMins += m;
      state.lines[lineCode].status = "crimson";
      state.lines[lineCode].activePin = entry.reason;
    }
    if (/splice/i.test(entry.reason)) state.stats.splicesLogged++;
    if (Date.now() > (state.drainFreezeUntil || 0)) {
      state.sanity = Math.max(0, state.sanity - 4);
    }
    checkAutoHonors();
    saveState();
    renderAll();
    toast(`Logged ${m}m on ${lineCode}: ${entry.reason}`);
  }

  function banishStationPin(code) {
    const st = state.lines[code];
    if (!st) return;
    if (st.activePin) {
      st.activePin = null;
      st.status = code === "BEMA" ? "hub" : "clear";
      state.stats.banishedCount++;
      state.xp += 10;
      toast(`Banished active pin on ${code} (+10 XP)`);
    } else {
      state.xp += 5;
      toast(`Gate ${code} warded (+5 XP)`);
    }
    checkAutoHonors();
    saveState();
    renderAll();
  }

  function wardAllClearGates() {
    let warded = 0;
    DATA.stations.forEach((s) => {
      if (!state.lines[s.code].activePin) {
        warded++;
        state.lines[s.code].status = s.isConverting ? "clear" : "hub";
      }
    });
    state.xp += warded * 2;
    checkAutoHonors();
    saveState();
    renderAll();
    toast(`All ${warded} clear gates warded (+${warded * 2} XP)`);
  }

  function floorCleansingRitual() {
    DATA.stations.forEach((s) => {
      state.lines[s.code].activePin = null;
      state.lines[s.code].status = s.isConverting ? "clear" : "hub";
    });
    state.stats.banishedCount += 1;
    state.sanity = Math.min(100, state.sanity + 5);
    state.xp += 20;
    checkAutoHonors();
    saveState();
    renderAll();
    toast("Floor-Wide Cleansing Ritual complete (+20 XP, +5% Sanity)");
  }

  function copyText(text, label) {
    navigator.clipboard?.writeText(text).then(
      () => toast(`${label} copied to clipboard.`),
      () => toast(`Copy failed — select text manually.`)
    );
  }

  function buildTSV() {
    const rot = getRotationInfo();
    const header = ["Line", "Shift", "Target", "Achieved", "OEE%", "DT Mins", "Avg Speed", "Product Code", "Description", "Breakdowns"].join("\t");
    const rows = DATA.stations.filter((s) => s.isConverting).map((s) => {
      const l = state.lines[s.code];
      const oee = s.target ? Math.min(100, Math.round((l.tons / s.target) * 100)) : 0;
      const bds = state.ledger.filter((e) => e.line === s.code).map((e) => `${e.reason}(${e.mins}m)`).join("; ");
      return [s.code, rot.code, s.target.toFixed(2), Number(l.tons).toFixed(2), `${oee}%`, l.dtMins, l.speed, s.productCode, s.description, bds].join("\t");
    });
    return [header, ...rows].join("\n");
  }

  function downloadCSV() {
    const csv = buildTSV().replace(/\t/g, ",");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `42G9_CONV_REPORT_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    earnHonor("excel-scribe", "Exported 42G9 CSV");
    saveState();
  }

  function buildCrestSVG(stage) {
    const isLordCommander = stage >= 5;
    const strokeW = 1.8 + stage * 0.35;
    const aura = isLordCommander
      ? `<circle cx="60" cy="60" r="52" fill="none" stroke="#991B1B" stroke-width="2" stroke-dasharray="6 3"/>`
      : "";
    const gauntletSerpent = isLordCommander
      ? `
        <path d="M44 76 L50 62 L58 62 L62 74 Z" fill="#8C6239" stroke="#FEF3C7" stroke-width="1.2"/>
        <path d="M36 66 C48 56 72 72 82 58" fill="none" stroke="#10B981" stroke-width="2.4" stroke-linecap="round"/>
      `
      : "";
    return `
      <svg viewBox="0 0 120 120" width="118" height="118" aria-label="Order of the Brass Stag Crest">
        ${aura}
        <path d="M60 98 L46 68 L36 52 L60 62 L84 52 L74 68 Z" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" stroke-width="${strokeW}"/>
        <path d="M40 54 L18 30 L28 12 M18 30 L8 24 M23 20 L38 18" fill="none" stroke="#D4AF37" stroke-width="${strokeW}"/>
        <path d="M80 54 L102 30 L92 12 M102 30 L112 24 M97 20 L82 18" fill="none" stroke="#D4AF37" stroke-width="${strokeW}"/>
        <circle cx="60" cy="26" r="${4 + stage}" fill="${isLordCommander ? "#991B1B" : "#10B981"}" stroke="#D4AF37" stroke-width="1.6"/>
        ${gauntletSerpent}
      </svg>
    `.trim();
  }

  /* ======================================================================
     RENDERING
     ====================================================================== */
  function renderHeader() {
    const rot = getRotationInfo();
    const { totalTons } = getTotals();
    const { current } = getRankForXP(state.xp);
    const elRot = document.getElementById("header-rotation-status");
    if (elRot) elRot.textContent = rot.label;
    document.getElementById("hdr-tonnage").textContent = `${totalTons.toFixed(2)} / 91.00`;
    document.getElementById("hdr-watch-timer").textContent = formatHMS(state.watchSecondsRemaining);
    document.getElementById("hdr-sanity").textContent = `${state.sanity}%`;
    document.getElementById("hdr-rank").textContent = `R${current.rank}`;
  }

  function renderFloorMap() {
    const map = document.getElementById("floor-map");
    if (!map) return;
    map.innerHTML = "";
    DATA.stations.forEach((s) => {
      const l = state.lines[s.code];
      const coord = state.stationCoords[s.code] || { x: s.x, y: s.y };
      const node = document.createElement("div");
      const stCls = l.status === "crimson" ? "state-crimson" : l.status === "amber" ? "state-amber" : l.status === "hub" ? "state-hub" : "";
      node.className = `beacon-node ${stCls} ${state.selectedStation === s.code ? "selected" : ""} ${state.mapDragUnlocked ? "draggable" : ""}`;
      node.style.left = `${coord.x}%`;
      node.style.top = `${coord.y}%`;
      node.innerHTML = `
        <div class="beacon-code">${s.code}</div>
        <div class="beacon-sub">${s.isConverting ? `${Number(l.tons).toFixed(2)} / ${s.target}t` : "Wrapper Hub"}</div>
        ${l.activePin ? `<div class="beacon-entity">⚠ ${l.activePin}</div>` : ""}
      `;
      node.addEventListener("click", () => {
        state.selectedStation = s.code;
        saveState();
        renderFloorMap();
        renderMirror();
      });
      if (state.mapDragUnlocked) {
        node.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          const rect = map.getBoundingClientRect();
          const onMove = (me) => {
            const x = Math.max(8, Math.min(92, ((me.clientX - rect.left) / rect.width) * 100));
            const y = Math.max(10, Math.min(90, ((me.clientY - rect.top) / rect.height) * 100));
            state.stationCoords[s.code] = { x, y };
            node.style.left = `${x}%`;
            node.style.top = `${y}%`;
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            saveState();
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        });
      }
      map.appendChild(node);
    });
  }

  function renderMirror() {
    const codeEl = document.getElementById("mirror-station-code");
    if (!codeEl) return;
    const st = state.lines[state.selectedStation];
    codeEl.textContent = state.selectedStation;
    document.getElementById("mirror-station-state").textContent = st.activePin ? `PIN: ${st.activePin}` : "CLEAR GATE";
    const pips = document.getElementById("mirror-pips");
    pips.innerHTML = DATA.stations.map((s) => {
      const l = state.lines[s.code];
      const cls = l.status === "crimson" ? "crimson" : l.status === "amber" ? "amber" : l.status === "hub" ? "hub" : "";
      return `<div class="mirror-pip ${cls}" title="${s.code}"></div>`;
    }).join("");
  }

  function renderScoreboard() {
    const tbody = document.getElementById("war-scoreboard-body");
    if (!tbody) return;
    tbody.innerHTML = DATA.stations.filter((s) => s.isConverting).map((s) => {
      const l = state.lines[s.code];
      const pct = s.target ? Math.round((l.tons / s.target) * 100) : 0;
      const bCls = l.status === "crimson" ? "badge-crimson" : l.status === "amber" ? "badge-amber" : "badge-emerald";
      return `
        <tr>
          <td><strong>${s.code}</strong></td>
          <td><span class="badge ${bCls}">${l.status.toUpperCase()}</span></td>
          <td>${s.target.toFixed(2)}</td>
          <td><input type="number" step="0.25" min="0" value="${Number(l.tons).toFixed(2)}" data-tons-line="${s.code}" class="input-sm input-num" /></td>
          <td>${pct}%</td>
          <td>${l.speed}</td>
          <td>${l.dtMins}</td>
          <td>
            <button type="button" class="btn btn-xs btn-emerald" data-bump-line="${s.code}" data-bump="1">+1t</button>
            <button type="button" class="btn btn-xs btn-ghost" data-banish-line="${s.code}">Ward</button>
          </td>
        </tr>
      `;
    }).join("");

    const { totalTons, totalDT, avgSpeed } = getTotals();
    document.getElementById("sb-total-actual").textContent = totalTons.toFixed(2);
    document.getElementById("sb-total-pct").textContent = `${Math.round((totalTons / 91) * 100)}%`;
    document.getElementById("sb-avg-speed").textContent = avgSpeed;
    document.getElementById("sb-total-dt").textContent = totalDT;

    const doneCount = state.checklists.filter((c) => c.done).length;
    document.getElementById("strip-checklists").textContent = `${doneCount} / 12 Paper Checklists Sealed`;
    const activePins = DATA.stations.filter((s) => state.lines[s.code].activePin).map((s) => s.code);
    document.getElementById("strip-alerts").textContent = activePins.length ? `Active Pins: ${activePins.join(", ")}` : "All gates steady.";

    tbody.querySelectorAll("[data-tons-line]").forEach((inp) => {
      inp.addEventListener("change", () => {
        state.lines[inp.dataset.tonsLine].tons = Math.max(0, Number(inp.value || 0));
        checkAutoHonors();
        saveState();
        renderAll();
      });
    });
    tbody.querySelectorAll("[data-bump-line]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lines[btn.dataset.bumpLine].tons = Number(state.lines[btn.dataset.bumpLine].tons || 0) + Number(btn.dataset.bump);
        checkAutoHonors();
        saveState();
        renderAll();
      });
    });
    tbody.querySelectorAll("[data-banish-line]").forEach((btn) => {
      btn.addEventListener("click", () => banishStationPin(btn.dataset.banishLine));
    });
  }

  function renderLaptopArmoryAndSanity() {
    const grid = document.getElementById("laptop-checklists-grid");
    if (grid) {
      grid.innerHTML = state.checklists.map((c) => `
        <label class="ledger-item">
          <span><input type="checkbox" data-lap-check-id="${c.id}" ${c.done ? "checked" : ""} /> ${c.label}</span>
        </label>`).join("");
      grid.querySelectorAll("[data-lap-check-id]").forEach((cb) => {
        cb.addEventListener("change", () => {
          state.checklists[Number(cb.dataset.lapCheckId)].done = cb.checked;
          if (state.checklists.every((x) => x.done)) {
            state.stats.checklistStreak++;
            toast("All 12 Armory Checklists Sealed!");
          }
          checkAutoHonors();
          saveState();
          renderScoreboard();
          renderMobileGrimoire();
        });
      });
    }

    const sanPct = document.getElementById("laptop-sanity-pct");
    if (sanPct) sanPct.textContent = `${state.sanity}%`;
    const sanFill = document.getElementById("laptop-sanity-fill");
    if (sanFill) sanFill.style.width = `${state.sanity}%`;
    const sanStage = document.getElementById("laptop-sanity-stage");
    if (sanStage) {
      const info = getSanityStage(state.sanity);
      sanStage.textContent = info.stage;
      sanStage.className = `badge ${info.cls}`;
    }
    const freezeEl = document.getElementById("drain-freeze-status");
    if (freezeEl) {
      const rem = Math.max(0, Math.ceil(((state.drainFreezeUntil || 0) - Date.now()) / 60000));
      freezeEl.textContent = rem > 0 ? `Drain Freeze: ACTIVE (${rem}m remaining)` : "Drain Freeze: Inactive (Break activates 60m freeze).";
    }
  }

  function renderRecordsAndExcel() {
    const passText = buildPassdownText();
    const pt = document.getElementById("passdown-textarea");
    if (pt) pt.value = passText;
    const mpt = document.getElementById("mob-passdown-text");
    if (mpt) mpt.value = passText;

    const listHTML = state.ledger.length
      ? state.ledger.map((e) => `<div class="ledger-item"><span><strong>${e.line}</strong> • ${e.reason} (${e.mins}m) <small class="muted-note">${e.time}</small></span><button type="button" class="btn btn-xs btn-ghost" data-del-ledger="${e.id}">✕</button></div>`).join("")
      : `<p class="muted-note">No breakdowns logged this watch.</p>`;

    const ll = document.getElementById("laptop-ledger-list");
    if (ll) ll.innerHTML = listHTML;
    const mll = document.getElementById("mob-ledger-entries");
    if (mll) mll.innerHTML = listHTML;

    document.querySelectorAll("[data-del-ledger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.delLedger);
        state.ledger = state.ledger.filter((x) => x.id !== id);
        saveState();
        renderAll();
      });
    });

    const convLogged = state.ledger.filter((e) => e.line !== "BEMA").reduce((s, e) => s + Number(e.mins || 0), 0);
    const badge = document.getElementById("ledger-dt-badge");
    if (badge) badge.textContent = `${convLogged} mins logged`;

    const rot = getRotationInfo();
    const eb = document.getElementById("excel-report-body");
    if (eb) {
      eb.innerHTML = DATA.stations.filter((s) => s.isConverting).map((s) => {
        const l = state.lines[s.code];
        const oee = s.target ? Math.min(100, Math.round((l.tons / s.target) * 100)) : 0;
        const bds = state.ledger.filter((e) => e.line === s.code).map((e) => `${e.reason}(${e.mins}m)`).join("; ") || "None";
        return `<tr><td>${s.code}</td><td>${rot.code}</td><td>${s.target.toFixed(2)}</td><td>${Number(l.tons).toFixed(2)}</td><td>${oee}%</td><td>${l.dtMins}</td><td>${l.speed}</td><td>${s.productCode}</td><td>${s.description}</td><td>${bds}</td></tr>`;
      }).join("");
    }
  }

  function renderAnalytics() {
    const plaques = document.getElementById("hall-of-records-plaques");
    if (!plaques) return;
    const { totalTons, totalDT } = getTotals();
    const earned = Object.keys(state.earnedHonors).length;
    plaques.innerHTML = `
      <div class="plaque-card"><div class="plaque-title">Current Watch Output</div><div class="plaque-val">${totalTons.toFixed(2)} t</div></div>
      <div class="plaque-card"><div class="plaque-title">Converting Downtime</div><div class="plaque-val">${totalDT} m</div></div>
      <div class="plaque-card"><div class="plaque-title">Total Order XP</div><div class="plaque-val">${state.xp.toLocaleString()}</div></div>
      <div class="plaque-card"><div class="plaque-title">Purity Seals Earned</div><div class="plaque-val">${earned} / 20</div></div>
    `;

    const chart = document.getElementById("chart-tonnage-svg");
    if (chart) {
      const bars = DATA.stations.filter((s) => s.isConverting).map((s, i) => {
        const val = Number(state.lines[s.code].tons || 0);
        const maxH = 140;
        const tH = Math.round((s.target / 25) * maxH);
        const aH = Math.min(maxH, Math.round((val / 25) * maxH));
        const x = 30 + i * 78;
        return `
          <rect x="${x}" y="${165 - tH}" width="24" height="${tH}" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" />
          <rect x="${x + 26}" y="${165 - aH}" width="24" height="${aH}" fill="#10B981" />
          <text x="${x + 25}" y="185" fill="#ECFDF5" font-size="11" text-anchor="middle">${s.code}</text>
        `;
      }).join("");
      chart.innerHTML = `<svg viewBox="0 0 520 200" width="100%" height="200">${bars}</svg>`;
    }

    const dtChart = document.getElementById("chart-dt-svg");
    if (dtChart) {
      const maxDT = Math.max(30, ...DATA.stations.map((s) => state.lines[s.code].dtMins));
      const bars = DATA.stations.filter((s) => s.isConverting).map((s, i) => {
        const dt = state.lines[s.code].dtMins;
        const h = Math.round((dt / maxDT) * 140);
        const x = 30 + i * 78;
        return `
          <rect x="${x + 12}" y="${165 - h}" width="28" height="${h}" fill="#EF4444" />
          <text x="${x + 26}" y="${158 - h}" fill="#FCA5A5" font-size="10" text-anchor="middle">${dt}m</text>
          <text x="${x + 26}" y="185" fill="#ECFDF5" font-size="11" text-anchor="middle">${s.code}</text>
        `;
      }).join("");
      dtChart.innerHTML = `<svg viewBox="0 0 520 200" width="100%" height="200">${bars}</svg>`;
    }

    const arch = document.getElementById("shift-archive-list");
    if (arch) {
      const q = (document.getElementById("archive-search")?.value || "").toLowerCase();
      const items = state.archive.filter((a) => JSON.stringify(a).toLowerCase().includes(q));
      arch.innerHTML = items.length
        ? items.map((a) => `<div class="ledger-item"><span><strong>${a.date}</strong> (${a.shift}) — ${a.tons.toFixed(2)}t | ${a.dt}m DT</span><span class="badge badge-brass">+${a.xp} XP</span></div>`).join("")
        : `<p class="muted-note">No archived shifts yet. Click "Finalize Shift" on the War Table to archive.</p>`;
    }
  }

  function renderTrophiesAndSanctuary() {
    const { current, next } = getRankForXP(state.xp);
    document.getElementById("trophy-rank-badge").textContent = `RANK ${current.rank}`;
    document.getElementById("trophy-rank-title").textContent = current.title;
    document.getElementById("trophy-xp-text").textContent = `${state.xp.toLocaleString()} XP`;
    document.getElementById("trophy-xp-next").textContent = `${next.xp.toLocaleString()} XP`;
    const pct = next.xp === current.xp ? 100 : Math.min(100, Math.round(((state.xp - current.xp) / (next.xp - current.xp)) * 100));
    document.getElementById("trophy-xp-fill").style.width = `${pct}%`;

    const crestSvg = buildCrestSVG(current.stagStage);
    const stagBox = document.getElementById("evolving-stag-box");
    if (stagBox) stagBox.innerHTML = crestSvg;
    const sancStag = document.getElementById("sanctuary-stag-svg");
    if (sancStag) sancStag.innerHTML = crestSvg;

    const rl = document.getElementById("ranks-list-container");
    if (rl) {
      rl.innerHTML = DATA.ranks.map((r) => {
        const cls = r.rank === current.rank ? "current" : state.xp >= r.xp ? "unlocked" : "";
        return `<div class="rank-row ${cls}"><strong>R${r.rank}</strong> ${r.title} (${r.xp.toLocaleString()})</div>`;
      }).join("");
    }

    const hg = document.getElementById("honors-grid");
    if (hg) {
      hg.innerHTML = DATA.battleHonors.map((h) => {
        const e = state.earnedHonors[h.id];
        return `<div class="honor-card ${e ? "earned" : ""}">
          <div class="honor-seal">${h.seal}</div>
          <div class="honor-name">${h.name}</div>
          <div class="honor-req">${h.req}</div>
          <div class="honor-receipt">${e ? `SEALED ${e.date}` : "UNSEALED"}</div>
        </div>`;
      }).join("");
    }
    const hc = document.getElementById("honors-earned-count");
    if (hc) hc.textContent = `${Object.keys(state.earnedHonors).length} / 20 Sealed`;

    const srow = document.getElementById("sanctuary-seals-row");
  if (srow) {
    srow.innerHTML = DATA.battleHonors.map((h) => {
      const e = state.earnedHonors[h.id];
      const op = e ? "1" : "0.55";
      const bg = e ? "rgba(153,27,27,0.45)" : "rgba(0,0,0,0.35)";
      const bd = e ? "#D4AF37" : "rgba(140,98,57,0.4)";
      const st = e ? ("SEALED " + e.date) : "UNSEALED";
      return `<div style="display:flex;align-items:center;gap:6px;width:100%;padding:4px 6px;border:1px solid ${bd};border-radius:6px;background:${bg};opacity:${op};">
        <div style="flex-shrink:0;transform:scale(0.62);margin:-12px -8px;">${h.seal}</div>
        <div style="text-align:left;font-size:0.66rem;line-height:1.15;color:#FDE68A;"><strong>${h.name}</strong><br><span style="font-size:0.56rem;color:#D6CFC2;">${st}</span></div>
      </div>`;
    }).join("");
  }

  }

  function renderLoreVault(sub = "chronicle") {
    const mount = document.getElementById("lore-content-mount");
    if (!mount) return;
    if (sub === "chronicle") {
      mount.innerHTML = `<div class="lore-cards-grid">${DATA.chronicleEras.map((c) => `
        <div class="lore-card">
          <div class="lore-era">${c.era}</div>
          <h3>${c.title}</h3>
          <p>${c.body}</p>
        </div>`).join("")}</div>`;
    } else if (sub === "bestiary") {
      mount.innerHTML = `<div class="lore-cards-grid">${DATA.bestiaryEntries.map((b, i) => `
        <div class="lore-card">
          <div class="bestiary-head">
            <div>
              <div class="lore-era">CODEX #${String(i + 1).padStart(2, "0")} • ${b.threat}</div>
              <h3>${b.name}</h3>
            </div>
            ${b.sigil}
          </div>
          <p>${b.notes}</p>
          <div class="bestiary-meta">${b.caseNo} • Citation: ${b.citation}</div>
        </div>`).join("")}</div>`;
    } else {
      mount.innerHTML = `<div class="lore-cards-grid">${DATA.rituals.map((r) => `
        <div class="lore-card">
          <div class="lore-era">${r.origin}</div>
          <h3>${r.name}</h3>
          <p>${r.steps}</p>
        </div>`).join("")}</div>`;
    }
  }

  function renderMobileGrimoire() {
    const bl = document.getElementById("mob-beacons-list");
    if (bl) {
      bl.innerHTML = DATA.stations.map((s) => {
        const l = state.lines[s.code];
        return `<div class="ledger-item"><span><strong>${s.code}</strong> — ${s.isConverting ? `${Number(l.tons).toFixed(2)}/${s.target}t` : "Hub"}</span><button type="button" class="btn btn-xs btn-emerald" data-mob-ward="${s.code}">${l.activePin ? "Banish" : "Ward"}</button></div>`;
      }).join("");
      bl.querySelectorAll("[data-mob-ward]").forEach((b) => b.addEventListener("click", () => banishStationPin(b.dataset.mobWard)));
    }

    const fl = document.getElementById("mob-flow-list");
    if (fl) {
      fl.innerHTML = DATA.stations.filter((s) => s.isConverting).map((s) => {
        const l = state.lines[s.code];
        return `<div class="ledger-item"><span><strong>${s.code}</strong> (${l.tons.toFixed(2)}/${s.target}t)</span><button type="button" class="btn btn-xs btn-brass" data-mob-add1="${s.code}">+1t</button></div>`;
      }).join("");
      fl.querySelectorAll("[data-mob-add1]").forEach((b) => b.addEventListener("click", () => {
        state.lines[b.dataset.mobAdd1].tons += 1;
        checkAutoHonors();
        saveState();
        renderAll();
      }));
    }

    const pg = document.getElementById("mob-presets-grid");
    if (pg && !pg.dataset.ready) {
      pg.dataset.ready = "1";
      pg.innerHTML = DATA.breakdownPresets.map((p) => `<button type="button" class="btn btn-xs btn-ghost" data-preset-id="${p.id}">${p.label} (${p.mins}m)</button>`).join("");
      pg.querySelectorAll("[data-preset-id]").forEach((b) => {
        b.addEventListener("click", () => {
          const p = DATA.breakdownPresets.find((x) => x.id === b.dataset.presetId);
          const line = document.getElementById("mob-ledger-line").value;
          logIncident(line, p.label, p.mins);
        });
      });
    }

    const cl = document.getElementById("mob-checklists");
    if (cl) {
      cl.innerHTML = state.checklists.map((c) => `
        <label class="ledger-item">
          <span><input type="checkbox" data-check-id="${c.id}" ${c.done ? "checked" : ""} /> ${c.label}</span>
        </label>`).join("");
      cl.querySelectorAll("[data-check-id]").forEach((cb) => {
        cb.addEventListener("change", () => {
          state.checklists[Number(cb.dataset.checkId)].done = cb.checked;
          if (state.checklists.every((x) => x.done)) {
            state.stats.checklistStreak++;
            toast("All 12 Armory Checklists Sealed!");
          }
          checkAutoHonors();
          saveState();
          renderScoreboard();
          renderLaptopArmoryAndSanity();
        });
      });
    }

    const sp = document.getElementById("mob-sanity-pct");
    if (sp) sp.textContent = `${state.sanity}%`;
    const ss = document.getElementById("mob-sanity-stage");
    if (ss) {
      const info = getSanityStage(state.sanity);
      ss.textContent = info.stage;
      ss.className = `badge ${info.cls}`;
    }
  }

  function renderAll() {
    renderHeader();
    renderFloorMap();
    renderMirror();
    renderScoreboard();
    renderLaptopArmoryAndSanity();
    renderRecordsAndExcel();
    renderAnalytics();
    renderTrophiesAndSanctuary();
    renderMobileGrimoire();
  }

  /* ======================================================================
     OFFLINE WEB AUDIO SOUNDSCAPES
     ====================================================================== */
   function stopSoundscapes() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    activeSoundNodes.forEach((n) => {
      try { n.stop?.(); n.disconnect?.(); } catch (e) {}
    });
    activeSoundNodes = [];
    const st = document.getElementById("soundscape-status");
    if (st) st.textContent = "Soundscape: Silent.";
  }

  function playSoundscape(type) {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    activeSoundNodes.forEach((n) => {
      try { n.stop?.(); n.disconnect?.(); } catch (e) {}
    });
    activeSoundNodes = [];
    if (type === "stop") {
      const st = document.getElementById("soundscape-status");
      if (st) st.textContent = "Soundscape: Silent.";
      return;
    }
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();

    if (type === "prayer") {
      const prayerText = "Our Father, who art in heaven, hallowed be thy name. Thy kingdom come, thy will be done, on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us. And lead us not into temptation, but deliver us from evil. For thine is the kingdom, and the power, and the glory, forever and ever. Amen.";
      if ("speechSynthesis" in window) {
        setTimeout(() => {
          const u = new SpeechSynthesisUtterance(prayerText);
          u.rate = 0.85;
          u.pitch = 0.85;
          u.volume = 1.0;
          window.speechSynthesis.speak(u);
        }, 120);
      }
      type = "latin";
    }

    if (type === "latin") {
      [130.81, 196.00, 261.63, 329.63].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        g.gain.value = 0.04;
        osc.connect(g).connect(audioCtx.destination);
        osc.start();
        activeSoundNodes.push(osc, g);
      });
    } else if (type === "bowl") {
      [174, 348, 528].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.value = i === 0 ? 0.12 : 0.04;
        osc.connect(g).connect(audioCtx.destination);
        osc.start();
        activeSoundNodes.push(osc, g);
      });
    } else {
      const bufferSize = audioCtx.sampleRate * 2;
      const buf = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 950;
      const g = audioCtx.createGain(); g.gain.value = 0.06;
      noise.connect(filter).connect(g).connect(audioCtx.destination);
      noise.start();
      activeSoundNodes.push(noise, filter, g);
    }
    const st = document.getElementById("soundscape-status");
    if (st) st.textContent = "Sanctuary Atmosphere Active (100% Offline Audio)";
  }

  /* ======================================================================
     9-NODE ELDER SIGIL PATTERN LOCK
     ====================================================================== */
  function initSigilLock() {
    const overlay = document.getElementById("sigil-lock-overlay");
    const grid = document.getElementById("sigil-grid");
    const status = document.getElementById("sigil-status");
    let seq = [];

    const openLock = () => {
      seq = [];
      grid.querySelectorAll(".sigil-node").forEach((n) => n.classList.remove("active"));
      overlay.classList.remove("hidden");
      overlay.setAttribute("aria-hidden", "false");
    };
    const closeLock = () => {
      overlay.classList.add("hidden");
      overlay.setAttribute("aria-hidden", "true");
    };

    document.getElementById("btn-lock-sigil")?.addEventListener("click", openLock);
    document.getElementById("btn-sigil-bypass")?.addEventListener("click", closeLock);
    document.getElementById("btn-sigil-reset")?.addEventListener("click", () => {
      seq = [];
      grid.querySelectorAll(".sigil-node").forEach((n) => n.classList.remove("active"));
      status.textContent = "Pattern cleared. Click/tap 3+ nodes to unseal.";
    });

    grid.querySelectorAll(".sigil-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.node);
        if (!seq.includes(id)) {
          seq.push(id);
          btn.classList.add("active");
        }
        status.textContent = `Trace: ${seq.join(" → ")}`;
        if (seq.length >= 3 && JSON.stringify(seq) === JSON.stringify(state.sigilPattern)) {
          earnHonor("sigil-keeper", "Unlocked Elder Sigil");
          saveState();
          closeLock();
          toast("Elder Sigil Accepted. A.R.E.A. III Unsealed.");
        }
      });
    });
  }

  /* ======================================================================
     EVENT WIRING
     ====================================================================== */
  function wireEvents() {
    // Populate quick incident presets
    const qp = document.getElementById("quick-incident-preset");
    if (qp) {
      qp.innerHTML = DATA.breakdownPresets.map((p) => `<option value="${p.label}" data-mins="${p.mins}">${p.label} (${p.mins}m)</option>`).join("");
    }

    // ESC Stealth Ops Mode
    const toggleStealth = () => {
      state.stealthMode = !state.stealthMode;
      document.body.classList.toggle("stealth-ops", state.stealthMode);
      toast(state.stealthMode ? "Stealth Ops Mode: Corporate MES Active" : "Brass Stag Altar Restored");
    };
    document.getElementById("btn-stealth-toggle")?.addEventListener("click", toggleStealth);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.body.classList.contains("hud-mode")) toggleStealth();
    });

    // Laptop vs Mobile Toggle
    document.getElementById("btn-mode-toggle")?.addEventListener("click", () => {
      state.mobileMode = !state.mobileMode;
      document.getElementById("laptop-shell").classList.toggle("hidden", state.mobileMode);
      document.getElementById("mobile-shell").classList.toggle("hidden", !state.mobileMode);
      document.getElementById("btn-mode-toggle").textContent = state.mobileMode ? "🖥 Laptop View" : "📱 Mobile View";
    });

    // Open HUD (?mode=hud)
    const openHud = () => {
      document.body.classList.add("hud-mode");
      document.getElementById("glasses-hud-root").classList.remove("hidden");
      if (window.AREA3_HUD) window.AREA3_HUD.mount(state, { onBanish: banishStationPin, onSelect: (c) => { state.selectedStation = c; saveState(); renderAll(); } });
    };
    document.getElementById("btn-open-hud")?.addEventListener("click", openHud);
    document.getElementById("btn-launch-hud-tab")?.addEventListener("click", () => window.open("?mode=hud", "_blank"));

    // Laptop Nav Tabs
    document.querySelectorAll("#laptop-nav .nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#laptop-nav .nav-tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll("#laptop-workspace .tab-panel").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(`tab-${tab.dataset.tab}`)?.classList.add("active");
      });
    });

    // Mobile Nav Tabs
    document.querySelectorAll("#mobile-nav .mob-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mobile-nav .mob-nav-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".mob-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(`mob-tab-${btn.dataset.mobTab}`)?.classList.add("active");
      });
    });

    // Map Drag Toggle & Reset
    document.getElementById("btn-toggle-drag-map")?.addEventListener("click", (e) => {
      state.mapDragUnlocked = !state.mapDragUnlocked;
      e.target.textContent = state.mapDragUnlocked ? "Lock Drag Layout" : "Unlock Drag Layout";
      renderFloorMap();
    });
    document.getElementById("btn-reset-map")?.addEventListener("click", () => {
      DATA.stations.forEach((s) => { state.stationCoords[s.code] = { x: s.x, y: s.y }; });
      saveState();
      renderFloorMap();
    });

    // Armory Ward & Cleansing (both Laptop & Mobile buttons)
    ["btn-ward-gates", "btn-laptop-ward-gates"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", wardAllClearGates);
    });
    ["btn-cleansing-ritual", "btn-laptop-cleansing"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", floorCleansingRitual);
    });

    // Mirror controls
    const cycleStation = (dir) => {
      const idx = DATA.stations.findIndex((s) => s.code === state.selectedStation);
      state.selectedStation = DATA.stations[(idx + dir + DATA.stations.length) % DATA.stations.length].code;
      saveState();
      renderFloorMap();
      renderMirror();
    };
    document.getElementById("btn-mirror-prev")?.addEventListener("click", () => cycleStation(-1));
    document.getElementById("btn-mirror-next")?.addEventListener("click", () => cycleStation(1));
    document.getElementById("btn-mirror-banish")?.addEventListener("click", () => banishStationPin(state.selectedStation));

    // Raven buttons
    ["btn-hdr-raven", "btn-add-raven-tally", "btn-mob-raven"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", sendTheRaven);
    });

    // Quick incident log & Breakdown add
    document.getElementById("btn-quick-log-incident")?.addEventListener("click", () => {
      logIncident(
        document.getElementById("quick-incident-line").value,
        document.getElementById("quick-incident-preset").value,
        document.getElementById("quick-incident-mins").value
      );
    });
    document.getElementById("btn-add-breakdown")?.addEventListener("click", () => {
      const r = document.getElementById("rec-reason").value.trim() || "Unplanned Stop";
      logIncident(document.getElementById("rec-line").value, r, document.getElementById("rec-mins").value);
      document.getElementById("rec-reason").value = "";
    });

    // Passdown / TSV / CSV / Service Record
    document.getElementById("btn-copy-passdown")?.addEventListener("click", () => copyText(buildPassdownText(), "Passdown Report"));
    document.getElementById("btn-mob-copy-passdown")?.addEventListener("click", () => copyText(buildPassdownText(), "Passdown Report"));
    document.getElementById("btn-copy-tsv")?.addEventListener("click", () => {
      copyText(buildTSV(), "42G9 TSV (Ctrl+V into Excel)");
      earnHonor("excel-scribe", "Copied 42G9 TSV");
      saveState();
    });
    document.getElementById("btn-download-csv")?.addEventListener("click", downloadCSV);
    document.getElementById("btn-copy-service-record")?.addEventListener("click", () => {
      const { current } = getRankForXP(state.xp);
      const earnedList = DATA.battleHonors.filter((h) => state.earnedHonors[h.id]).map((h) => `- ${h.name} (${state.earnedHonors[h.id].date})`).join("\n") || "- None yet";
      copyText(`Service Record — Michael McCarty (A.R.E.A. III)\nRank ${current.rank}: ${current.title} (${state.xp} XP)\nArchived Shifts: ${state.archive.length}\nHonors:\n${earnedList}`, "Clean Service Record");
    });

    // Finalize Shift Archive
    document.getElementById("btn-end-shift-archive")?.addEventListener("click", () => {
      const rot = getRotationInfo();
      const { totalTons, totalDT } = getTotals();
      state.archive.unshift({
        date: new Date().toISOString().slice(0, 10),
        shift: rot.code,
        tons: totalTons,
        dt: totalDT,
        xp: totalTons >= 80 ? 250 : 100
      });
      if (totalTons >= 80) state.stats.streak80t++;
      if (rot.type === "night") earnHonor("night-watch-oath", "Night Watch Archived");
      if (rot.type === "day") earnHonor("dawn-watch-oath", "Day Watch Archived");
      if (totalTons < 20) earnHonor("martyr-stag-skull", "Catastrophe Watch <20t");
      state.stats.shiftRavens = 0;
      checkAutoHonors();
      saveState();
      renderAll();
      toast("Shift Archived to Hall of Records!");
    });

    // Recovery buttons (shared across Laptop & Mobile)
    document.querySelectorAll("[data-recover]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const amt = Number(btn.dataset.recover);
        if (amt === 100 && state.xp < 90000) {
          toast("Sovereign Restoration unlocks at Rank 20 (90,000 XP).");
          return;
        }
        state.sanity = Math.min(100, amt === 100 ? 100 : state.sanity + amt);
        if (amt === 35) {
          state.drainFreezeUntil = Date.now() + 60 * 60 * 1000;
        }
        state.stats.recoveryCount++;
        checkAutoHonors();
        saveState();
        renderAll();
        toast(`${btn.dataset.rname}: Sanity now ${state.sanity}%`);
      });
    });

    // 3-Way Offline State-Code Sync
    document.getElementById("btn-export-code")?.addEventListener("click", () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      document.getElementById("sync-code-box").value = code;
      copyText(code, "Offline State Code");
    });
    document.getElementById("btn-import-code")?.addEventListener("click", () => {
      try {
        const code = document.getElementById("sync-code-box").value.trim();
        const parsed = JSON.parse(decodeURIComponent(escape(atob(code))));
        state = Object.assign(DEFAULT_STATE(), parsed);
        saveState();
        renderAll();
        toast("State synced successfully!");
      } catch (e) {
        toast("Invalid state code.");
      }
    });

    // Lore subtabs & Soundscapes
    document.querySelectorAll("[data-lore-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-lore-sub]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLoreVault(btn.dataset.loreSub);
      });
    });
    document.querySelectorAll("[data-soundscape]").forEach((btn) => {
      btn.addEventListener("click", () => playSoundscape(btn.dataset.soundscape));
    });

    // Search archive
    document.getElementById("archive-search")?.addEventListener("input", renderAnalytics);

    // Boot ?mode=hud automatically
    if (new URLSearchParams(window.location.search).get("mode") === "hud") {
      openHud();
    }
  }

  /* ======================================================================
     INIT & WATCH TIMER
     ====================================================================== */
  function init() {
    initSigilLock();
    wireEvents();
    renderLoreVault("chronicle");
    renderAll();
 /* === MOBILE-ONLY 2-STEP LOCKED CLEAN SLATE WIPE === */
  document.getElementById("btn-unlock-wipe")?.addEventListener("click", function () {
    const wipeBtn = document.getElementById("btn-hard-wipe");
    if (!wipeBtn) return;
    wipeBtn.classList.toggle("hidden");
    this.textContent = wipeBtn.classList.contains("hidden") ? "🔒 Unlock Clean Slate" : "🔓 Lock Clean Slate";
  });
  document.getElementById("btn-hard-wipe")?.addEventListener("click", () => {
    localStorage.clear();
    sessionStorage.clear();
    location.reload();
  });
    const mobWatchBtn = document.getElementById("btn-mob-watch-toggle");
  const mobEndBtn = document.getElementById("btn-mob-watch-end");

  function syncWatchUI() {
    if (mobWatchBtn) {
      mobWatchBtn.textContent = state.watchRunning ? "⏸ PAUSE SHIFT" : "▶ START SHIFT";
      mobWatchBtn.className = state.watchRunning ? "btn btn-sm btn-emerald" : "btn btn-sm btn-brass";
    }
    const t = formatHMS(state.watchSecondsRemaining);
    const h = document.getElementById("hdr-watch-timer");
    if (h) h.textContent = t;
    const hudT = document.getElementById("hud-timer");
    if (hudT) hudT.textContent = t;
  }

  mobWatchBtn?.addEventListener("click", () => {
    state.watchRunning = !state.watchRunning;
    state.watchLastTickMs = Date.now();
    syncWatchUI();
    saveState();
  });

  mobEndBtn?.addEventListener("click", () => {
    state.watchRunning = false;
    state.watchSecondsRemaining = 45000;
    state.watchLastTickMs = Date.now();
    syncWatchUI();
    saveState();
  });

  syncWatchUI();
  setInterval(() => {
    const now = Date.now();
    const last = state.watchLastTickMs || now;
    const elapsedSec = Math.floor((now - last) / 1000);
    if (elapsedSec < 1) return;
    state.watchLastTickMs = last + elapsedSec * 1000;
    if (!state.watchRunning) return;
    state.watchSecondsRemaining = Math.max(0, state.watchSecondsRemaining - elapsedSec);
    syncWatchUI();
    saveState();
  }, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
