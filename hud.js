/* ==========================================================================
   A.R.E.A. III — ORDER OF THE BRASS STAG
   Device 1: Meta Ray-Ban Display Glasses HUD (?mode=hud, 600x600 OLED)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.AREA3_DATA;
  let hudState = null;
  let callbacks = {};
  let mounted = false;
  let rafId = null;
  let timerId = null;
  let wheelOpen = false;
  let wheelIndex = 0;
  let audioEnabled = false;
  let hudAudioCtx = null;
  let whisperNode = null;
  let whisperGain = null;

  const WHEEL_OPTIONS = ["entity", "rift", "artifact"];
  const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ", "ᚺ", "ᚾ", "ᛁ", "ᛃ", "ᛇ", "ᛈ", "ᛉ", "ᛊ"];

  function getMoonPhase(date = new Date()) {
    // Synodic month reference: Jan 6, 2000 New Moon
    const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
    const synodic = 29.530588853 * 86400000;
    const phase = ((date.getTime() - knownNew) % synodic + synodic) % synodic / synodic;
    const illum = Math.round((1 - Math.cos(phase * 2 * Math.PI)) * 50);
    let label = "NEW MOON", icon = "●";
    if (phase < 0.06 || phase >= 0.94) { label = "NEW MOON"; icon = "●"; }
    else if (phase < 0.22) { label = "WAX CRES"; icon = "◔"; }
    else if (phase < 0.28) { label = "FIRST QTR"; icon = "◑"; }
    else if (phase < 0.44) { label = "WAX GIB"; icon = "◕"; }
    else if (phase < 0.56) { label = "FULL MOON"; icon = "○"; }
    else if (phase < 0.72) { label = "WAN GIB"; icon = "◕"; }
    else if (phase < 0.78) { label = "LAST QTR"; icon = "◐"; }
    else { label = "WAN CRES"; icon = "◔"; }
    return { label, icon, illum };
  }

  function getSanityStageNum(sanity) {
    if (sanity >= 80) return 1;
    if (sanity >= 60) return 2;
    if (sanity >= 40) return 3;
    if (sanity >= 20) return 4;
    return 5;
  }

  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${r}`;
  }

  function toggleWhisperAudio() {
    audioEnabled = !audioEnabled;
    const labelEl = document.getElementById("hud-audio-state");
    if (!audioEnabled) {
      if (whisperNode) {
        try { whisperNode.stop(); whisperNode.disconnect(); } catch (e) {}
        whisperNode = null;
      }
      if (labelEl) labelEl.textContent = "🔇 WHISPERS OFF";
      return;
    }

    if (!hudAudioCtx) {
      hudAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (hudAudioCtx.state === "suspended") hudAudioCtx.resume();

    const stage = getSanityStageNum(hudState ? hudState.sanity : 100);
    const osc = hudAudioCtx.createOscillator();
    const gain = hudAudioCtx.createGain();
    osc.type = stage >= 5 ? "sawtooth" : "sine";
    osc.frequency.value = stage >= 5 ? 73.4 : stage >= 3 ? 110 : 146.8;
    gain.gain.value = stage >= 5 ? 0.035 : 0.02;
    osc.connect(gain).connect(hudAudioCtx.destination);
    osc.start();
    whisperNode = osc;
    whisperGain = gain;

    if (labelEl) {
      labelEl.textContent = stage >= 5 ? "🔊 STAGE V CHANT" : stage >= 3 ? "🔊 ELDER SPEECH" : "🔊 WHISPERS ON";
    }
  }

  function drawRuneCanvas(now) {
    const canvas = document.getElementById("hud-rune-canvas");
    if (!canvas || !hudState) return;
    const ctx = canvas.getContext("2d");
    const w = 600, h = 600, cx = 300, cy = 300;
    ctx.clearRect(0, 0, w, h);

    const stage = getSanityStageNum(hudState.sanity);
    const t = now * 0.001;
    const jitter = (stage - 1) * 2.4;

    // Outer brass ring
    ctx.save();
    ctx.strokeStyle = stage >= 5 ? "rgba(239,68,68,0.55)" : stage >= 3 ? "rgba(245,158,11,0.45)" : "rgba(212,175,55,0.35)";
    ctx.lineWidth = stage >= 4 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 278 + Math.sin(t * 2) * jitter * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    // Inner rune distortion ring
    ctx.font = `${12 + stage}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < RUNES.length; i++) {
      const angle = (i / RUNES.length) * Math.PI * 2 + t * (0.06 * stage);
      const r = 258 + Math.sin(t * 3 + i) * jitter;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      ctx.fillStyle = stage >= 5 ? "rgba(239,68,68,0.75)" : stage >= 3 ? "rgba(245,158,11,0.6)" : "rgba(16,185,129,0.42)";
      ctx.fillText(RUNES[i], x, y);
    }
    ctx.restore();

    if (mounted) rafId = requestAnimationFrame(drawRuneCanvas);
  }

  function renderEntitySVG(activePin) {
    const stage = document.getElementById("hud-entity-stage");
    if (!stage) return;
    if (!activePin) {
      stage.innerHTML = `<svg viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="24" fill="none" stroke="rgba(16,185,129,0.5)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <circle cx="60" cy="60" r="4" fill="#10B981"/>
      </svg>`;
      return;
    }

    const color = /tindalos/i.test(activePin) ? "#EF4444" : /colour/i.test(activePin) ? "#F59E0B" : "#10B981";
    stage.innerHTML = `<svg viewBox="0 0 120 120" width="120" height="120">
      <polygon points="60,12 104,88 16,88" fill="rgba(239,68,68,0.14)" stroke="${color}" stroke-width="2">
        <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="10s" repeatCount="indefinite"/>
      </polygon>
      <circle cx="60" cy="60" r="16" fill="none" stroke="#D4AF37" stroke-width="2">
        <animate attributeName="r" values="12;20;12" dur="2.2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="60" cy="60" r="5" fill="${color}"/>
    </svg>`;
  }

  function renderHUD() {
    if (!hudState) return;

    // Pips
    const pipsEl = document.getElementById("hud-station-pips");
    if (pipsEl) {
      pipsEl.innerHTML = DATA.stations.map((s) => {
        const l = hudState.lines[s.code];
        const cls = l.status === "crimson" ? "crimson" : l.status === "amber" ? "amber" : l.status === "hub" ? "hub" : "";
        const sel = hudState.selectedStation === s.code ? "selected" : "";
        return `<div class="hud-pip ${cls} ${sel}">${s.code}</div>`;
      }).join("");
    }

    // Left rim clock + countdown
    const now = new Date();
    const clockEl = document.getElementById("hud-clock");
    if (clockEl) clockEl.textContent = now.toTimeString().slice(0, 5);
    const cdEl = document.getElementById("hud-countdown");
    if (cdEl) cdEl.textContent = formatHMS(hudState.watchSecondsRemaining);

    // Right rim sanity
    const stageNum = getSanityStageNum(hudState.sanity);
    const roman = ["I", "II", "III", "IV", "V"][stageNum - 1];
    const sanEl = document.getElementById("hud-sanity-val");
    if (sanEl) sanEl.textContent = `${hudState.sanity}%`;
    const stgEl = document.getElementById("hud-sanity-stage");
    if (stgEl) stgEl.textContent = `STAGE ${roman}`;

    // Center compass & selected station
    const stationMeta = DATA.stations.find((s) => s.code === hudState.selectedStation) || DATA.stations[0];
    const lineState = hudState.lines[stationMeta.code];
        const needle = document.getElementById("hud-compass-needle");
    if (needle) {
      const hub = (hudState.stationCoords && hudState.stationCoords.BEMA) || { x: 50, y: 50 };
      const pos = (hudState.stationCoords && hudState.stationCoords[stationMeta.code]) || { x: stationMeta.x, y: stationMeta.y };
      const deg = stationMeta.code === "BEMA" ? 0 : Math.round(Math.atan2(pos.y - hub.y, pos.x - hub.x) * 180 / Math.PI + 90);
      needle.style.transform = `rotate(${deg}deg)`;
    }


    const selBox = document.getElementById("hud-selected-station");
    if (selBox) {
      selBox.innerHTML = `<span class="hud-st-code">${stationMeta.code}</span> <span class="hud-st-state">${lineState.activePin ? "ACTIVE PIN" : "CLEAR GATE"}</span>`;
    }
    const detBox = document.getElementById("hud-selected-detail");
    if (detBox) {
      detBox.textContent = stationMeta.isConverting
        ? `${Number(lineState.tons).toFixed(2)} / ${stationMeta.target.toFixed(2)} t • ${lineState.dtMins} DT`
        : "BEMA Hub • Excl. Conv. DT";
    }
    renderEntitySVG(lineState.activePin);

    // Bottom lunar dial
    const moon = getMoonPhase(now);
    const mIcon = document.getElementById("hud-lunar-icon");
    const mText = document.getElementById("hud-lunar-text");
    if (mIcon) mIcon.textContent = moon.icon;
    if (mText) mText.textContent = `${moon.label} • ${moon.illum}%`;
  }

  function updateWheelUI() {
    const wheel = document.getElementById("hud-summon-wheel");
    if (!wheel) return;
    wheel.classList.toggle("hidden", !wheelOpen);
    wheel.querySelectorAll(".hud-wheel-btn").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === wheelIndex);
    });
  }

  function handleHUDKey(e) {
    if (!mounted || !document.body.classList.contains("hud-mode")) return;

    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      if (wheelOpen) {
        wheelIndex = (wheelIndex + dir + WHEEL_OPTIONS.length) % WHEEL_OPTIONS.length;
        updateWheelUI();
      } else {
        const idx = DATA.stations.findIndex((s) => s.code === hudState.selectedStation);
        const nextCode = DATA.stations[(idx + dir + DATA.stations.length) % DATA.stations.length].code;
        hudState.selectedStation = nextCode;
        callbacks.onSelect?.(nextCode);
        renderHUD();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (wheelOpen) {
        const pick = WHEEL_OPTIONS[wheelIndex];
        const st = hudState.lines[hudState.selectedStation];
        st.activePin = pick === "entity" ? "Hound of Tindalos" : pick === "rift" ? "Colour Out of Space" : "Relic Anomaly";
        st.status = "crimson";
        wheelOpen = false;
        updateWheelUI();
        renderHUD();
      } else {
        callbacks.onBanish?.(hudState.selectedStation);
        renderHUD();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      wheelOpen = !wheelOpen;
      updateWheelUI();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (wheelOpen) {
        wheelOpen = false;
        updateWheelUI();
      } else if (e.shiftKey) {
        unmount();
      } else {
        toggleWhisperAudio();
      }
    }
  }

  function unmount() {
    mounted = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (timerId) clearInterval(timerId);
    window.removeEventListener("keydown", handleHUDKey);
    document.body.classList.remove("hud-mode");
    const root = document.getElementById("glasses-hud-root");
    if (root) root.classList.add("hidden");
  }

  window.AREA3_HUD = {
    mount(state, cbs = {}) {
      hudState = state;
      callbacks = cbs;
      mounted = true;
      renderHUD();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawRuneCanvas);
      if (timerId) clearInterval(timerId);
      timerId = setInterval(renderHUD, 1000);
      window.removeEventListener("keydown", handleHUDKey);
      window.addEventListener("keydown", handleHUDKey);
    },
    sync(state) {
      hudState = state;
      if (mounted) renderHUD();
    },
    unmount
  };
})();
