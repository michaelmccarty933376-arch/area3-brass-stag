/* ==========================================================================
   A.R.E.A. III — ORDER OF THE BRASS STAG
   Static Domain Data, Targets, Ranks, SVG Purity Seals, Bestiary & 5-Era Lore
   ========================================================================== */

(function () {
  "use strict";

  function makePuritySealSVG(motto, waxColor, emblemType) {
    const rim = "#D4AF37";
    const parchment = "#EADBC0";
    const ink = "#2A1B0E";
    let emblem = "";

    if (emblemType === "stag") {
      emblem = `
        <path d="M40 50 L36 38 L33 33 L40 36 L47 33 L44 38 Z" fill="none" stroke="${rim}" stroke-width="1.8"/>
        <path d="M34 34 L27 25 L30 20 M27 25 L23 24" fill="none" stroke="${rim}" stroke-width="1.5"/>
        <path d="M46 34 L53 25 L50 20 M53 25 L57 24" fill="none" stroke="${rim}" stroke-width="1.5"/>
        <circle cx="40" cy="24" r="2" fill="${rim}"/>`;
    } else if (emblemType === "laurel") {
      emblem = `
        <path d="M40 50 C28 48 25 36 30 25" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>
        <path d="M40 50 C52 48 55 36 50 25" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>
        <path d="M29 36 L24 34 M29 31 L25 28 M51 36 L56 34 M51 31 L55 28" stroke="${rim}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="40" cy="36" r="4" fill="none" stroke="${rim}" stroke-width="1.6"/>`;
    } else if (emblemType === "skull") {
      emblem = `
        <path d="M32 34 C32 25 48 25 48 34 C48 39 45 41 44 45 L36 45 C35 41 32 39 32 34 Z" fill="none" stroke="${rim}" stroke-width="1.8"/>
        <circle cx="36.5" cy="34.5" r="2.2" fill="${rim}"/>
        <circle cx="43.5" cy="34.5" r="2.2" fill="${rim}"/>
        <path d="M38 40 L42 40 M37 45 L37 49 M40 45 L40 49 M43 45 L43 49" stroke="${rim}" stroke-width="1.4"/>`;
    } else {
      emblem = `
        <circle cx="40" cy="36" r="10" fill="none" stroke="${rim}" stroke-width="1.8"/>
        <circle cx="40" cy="36" r="3" fill="${rim}"/>
        <path d="M40 22 L40 50 M26 36 L54 36 M30 26 L50 46 M50 26 L30 46" stroke="${rim}" stroke-width="1.4"/>`;
    }

    return `
      <svg class="purity-seal-svg" viewBox="0 0 80 108" width="64" height="86" aria-hidden="true">
        <defs>
          <linearGradient id="ribbon-${motto.replace(/[^A-Z0-9]/g, "")}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F5E8CE"/>
            <stop offset="100%" stop-color="${parchment}"/>
          </linearGradient>
        </defs>
        <!-- Twin fluttering parchment oath ribbons -->
        <path d="M26 52 L17 101 L28 95 L35 103 L38 54 Z" fill="url(#ribbon-${motto.replace(/[^A-Z0-9]/g, "")})" stroke="#8C6239" stroke-width="1.2"/>
        <path d="M42 54 L46 102 L54 94 L63 101 L54 52 Z" fill="url(#ribbon-${motto.replace(/[^A-Z0-9]/g, "")})" stroke="#8C6239" stroke-width="1.2"/>
        <!-- Ribbon ink creases -->
        <path d="M28 63 L25 91 M52 63 L54 90" stroke="rgba(42,27,14,0.32)" stroke-width="1" stroke-dasharray="2 2"/>
        <text x="40" y="75" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="6.4" font-weight="700" fill="${ink}" letter-spacing="0.4">${motto}</text>
        <!-- Stamped irregular wax outer ring -->
        <path d="M40 8 C52 7 63 15 66 27 C69 38 64 51 54 58 C45 64 33 63 23 57 C13 50 10 36 14 25 C18 14 29 9 40 8 Z" fill="${waxColor}" stroke="${rim}" stroke-width="2.4"/>
        <circle cx="40" cy="36" r="20" fill="none" stroke="${rim}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <circle cx="40" cy="36" r="17" fill="rgba(0,0,0,0.2)" stroke="rgba(212,175,55,0.45)" stroke-width="0.9"/>
        ${emblem}
      </svg>
    `.trim();
  }

  function makeSigilSVG(type, color) {
    const c = color || "#D4AF37";
    const paths = {
      tindalos: `<polygon points="32,6 56,52 8,52" fill="none" stroke="${c}" stroke-width="2"/><polygon points="32,58 10,16 54,16" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 2"/><circle cx="32" cy="32" r="4" fill="${c}"/>`,
      shoggoth: `<circle cx="32" cy="32" r="18" fill="none" stroke="${c}" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="${c}"/><circle cx="40" cy="28" r="2.5" fill="${c}"/><circle cx="28" cy="40" r="3.5" fill="${c}"/><circle cx="42" cy="42" r="2" fill="${c}"/><path d="M12 32 Q22 18 32 32 T52 32" fill="none" stroke="${c}" stroke-width="1.5"/>`,
      colour: `<polygon points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="32" cy="32" r="9" fill="none" stroke="${c}" stroke-width="1.3" stroke-dasharray="2 2"/>`,
      migo: `<path d="M32 8 L46 22 L38 48 L32 56 L26 48 L18 22 Z" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M10 26 L22 30 M54 26 L42 30 M14 40 L26 38 M50 40 L38 38" stroke="${c}" stroke-width="1.6"/>`,
      nyarlathotep: `<path d="M32 6 L32 58 M16 18 L48 46 M48 18 L16 46" stroke="${c}" stroke-width="1.6"/><circle cx="32" cy="22" r="10" fill="none" stroke="${c}" stroke-width="2"/><path d="M22 46 Q32 34 42 46" fill="none" stroke="${c}" stroke-width="2"/>`,
      tsathoggua: `<ellipse cx="32" cy="36" rx="18" ry="14" fill="none" stroke="${c}" stroke-width="2"/><circle cx="25" cy="32" r="2.2" fill="${c}"/><circle cx="39" cy="32" r="2.2" fill="${c}"/><path d="M20 18 L26 24 M44 18 L38 24 M26 42 Q32 46 38 42" stroke="${c}" stroke-width="1.8" fill="none"/>`,
      yig: `<path d="M18 52 C14 36 50 38 46 20 C44 12 30 10 24 18" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="24" cy="18" r="3" fill="${c}"/><path d="M14 54 L26 46" stroke="${c}" stroke-width="1.6"/>`,
      ghatanothoa: `<rect x="14" y="14" width="36" height="36" transform="rotate(45 32 32)" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="32" cy="32" r="8" fill="none" stroke="${c}" stroke-width="2"/><circle cx="32" cy="32" r="2.5" fill="${c}"/>`,
      byakhee: `<path d="M6 34 Q20 10 32 28 Q44 10 58 34 Q42 36 32 54 Q22 36 6 34 Z" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M32 16 L32 50" stroke="${c}" stroke-width="1.4"/>`,
      elder: `<polygon points="32,6 39,24 58,24 42,36 48,54 32,42 16,54 22,36 6,24 25,24" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="32" cy="32" r="5" fill="${c}"/>`,
      chthonian: `<path d="M20 56 C20 34 44 34 44 12 M16 44 L48 44 M18 30 L46 30 M22 18 L42 18" fill="none" stroke="${c}" stroke-width="2"/>`,
      azathoth: `<circle cx="32" cy="32" r="22" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 2"/><circle cx="32" cy="32" r="11" fill="none" stroke="${c}" stroke-width="2"/><path d="M32 6 L32 58 M6 32 L58 32 M13 13 L51 51 M51 13 L13 51" stroke="${c}" stroke-width="1.1"/>`,
      cthulhu: `<path d="M32 8 C20 14 16 28 24 38 L20 56 M28 38 L28 58 M36 38 L36 58 M40 38 L44 56 C48 28 44 14 32 8 Z" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M10 26 Q22 18 26 28 M54 26 Q42 18 38 28" fill="none" stroke="${c}" stroke-width="1.6"/>`
    };
    return `<svg class="bestiary-sigil-svg" viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">${paths[type] || paths.azathoth}</svg>`.trim();
  }

  window.AREA3_DATA = Object.freeze({
    shiftLead: "Michael McCarty",
    facility: "A.R.E.A. III (42G9 CONV)",
    totalTargetTons: 91.0,
    eightyTonThreshold: 80.0,
    watchHours: 12.5,
    mottos: {
      latin: "Forti et Fideli Nihil Difficile",
      gaelic: "Lamh Laidir Abu"
    },

    /* 8-day rotation starting Monday, Jan 4, 2027:
       Days 0-1: Day Watch (06:45 - 19:15)
       Days 2-3: Night Watch (18:45 - 07:15)
       Days 4-7: Off Watch (Streak Protected) */
    rotationAnchorISO: "2027-01-04",
    rotationCycle: [
      { dayIndex: 0, code: "D1", label: "Day Watch 1/2 (06:45–19:15)", type: "day", startHour: 6.75 },
      { dayIndex: 1, code: "D2", label: "Day Watch 2/2 (06:45–19:15)", type: "day", startHour: 6.75 },
      { dayIndex: 2, code: "N1", label: "Night Watch 1/2 (18:45–07:15)", type: "night", startHour: 18.75 },
      { dayIndex: 3, code: "N2", label: "Night Watch 2/2 (18:45–07:15)", type: "night", startHour: 18.75 },
      { dayIndex: 4, code: "O1", label: "Off Watch 1/4 (Streak Protected)", type: "off", startHour: null },
      { dayIndex: 5, code: "O2", label: "Off Watch 2/4 (Streak Protected)", type: "off", startHour: null },
      { dayIndex: 6, code: "O3", label: "Off Watch 3/4 (Streak Protected)", type: "off", startHour: null },
      { dayIndex: 7, code: "O4", label: "Off Watch 4/4 (Streak Protected)", type: "off", startHour: null }
    ],

    /* 6 Converting Lines (91.00t total) + 7th BEMA Hub (excluded from converting DT ledger) */
    stations: [
      {
        code: "I92",
        name: "Line I92",
        target: 6.0,
        isConverting: true,
        angle: -75,
        x: 16,
        y: 24,
        speedTarget: 420,
        productCode: "42G9-I92-A",
        description: "Precision Specialty Converter"
      },
      {
        code: "R99",
        name: "Line R99",
        target: 25.0,
        isConverting: true,
        angle: -35,
        x: 42,
        y: 18,
        speedTarget: 780,
        productCode: "42G9-R99-H",
        description: "High-Volume Primary Roll A"
      },
      {
        code: "R98",
        name: "Line R98",
        target: 25.0,
        isConverting: true,
        angle: 15,
        x: 74,
        y: 22,
        speedTarget: 780,
        productCode: "42G9-R98-H",
        description: "High-Volume Primary Roll B"
      },
      {
        code: "P91",
        name: "Line P91",
        target: 10.0,
        isConverting: true,
        angle: 65,
        x: 84,
        y: 56,
        speedTarget: 540,
        productCode: "42G9-P91-M",
        description: "Mid-Spec Laminator / Cutter"
      },
      {
        code: "R93",
        name: "Line R93",
        target: 10.0,
        isConverting: true,
        angle: 125,
        x: 64,
        y: 82,
        speedTarget: 560,
        productCode: "42G9-R93-M",
        description: "Secondary Rewind Converter"
      },
      {
        code: "R94",
        name: "Line R94",
        target: 15.0,
        isConverting: true,
        angle: -145,
        x: 26,
        y: 78,
        speedTarget: 650,
        productCode: "42G9-R94-C",
        description: "Heavy Gauge Converting Line"
      },
      {
        code: "BEMA",
        name: "BEMA Hub",
        target: 0.0,
        isConverting: false,
        angle: 0,
        x: 50,
        y: 50,
        speedTarget: 0,
        productCode: "HUB-BEMA-00",
        description: "Wrapper / Conveyor Hub (Excl. Conv. DT)"
      }
    ],

    /* 12 Quick-Tap Breakdown Presets */
    breakdownPresets: [
      { id: "web-splice", label: "Web Splice", mins: 12, category: "converting" },
      { id: "blade-swap", label: "Blade Swap", mins: 15, category: "converting" },
      { id: "jam-clear", label: "Sheet Jam", mins: 10, category: "converting" },
      { id: "sensor-drift", label: "Sensor Drift", mins: 8, category: "converting" },
      { id: "core-change", label: "Core Change", mins: 7, category: "converting" },
      { id: "registration", label: "Reg. Loss", mins: 14, category: "converting" },
      { id: "unwind-tension", label: "Tension Fault", mins: 11, category: "converting" },
      { id: "adhesive-clean", label: "Glue Clean", mins: 18, category: "converting" },
      { id: "palletizer-hold", label: "Palletizer Hold", mins: 16, category: "converting" },
      { id: "roll-change", label: "Roll Change", mins: 9, category: "converting" },
      { id: "drive-reset", label: "Drive Reset", mins: 6, category: "converting" },
      { id: "bema-conveyor", label: "BEMA Wrap Hold", mins: 10, category: "hub" }
    ],

    /* EXACT 12 Armory Paper Checklists */
    paperChecklists: [
      "R99 Clean Sheet",
      "R98 Clean Sheet",
      "R94 Clean Sheet",
      "Logsaw Clean",
      "Crane Safety",
      "Safety Meeting Signed",
      "I92 Quality Check Sheet",
      "R99 Quality Check Sheet",
      "R98 Quality Check Sheet",
      "P91 Quality Check Sheet",
      "R93 Quality Check Sheet",
      "R94 Quality Check Sheet"
    ],

    /* 26 Ranks up to 150,000 XP */
    ranks: [
      { rank: 1, xp: 0, title: "Initiate of the Brass Gate", stagStage: 1 },
      { rank: 2, xp: 500, title: "Acolyte of the Web", stagStage: 1 },
      { rank: 3, xp: 1250, title: "Winder's Apprentice", stagStage: 1 },
      { rank: 4, xp: 2500, title: "Keeper of the Nip", stagStage: 1 },
      { rank: 5, xp: 4000, title: "Wardensmith of Area 3", stagStage: 2 },
      { rank: 6, xp: 6000, title: "Splicer of Dawn", stagStage: 2 },
      { rank: 7, xp: 8500, title: "Vigilant of BEMA", stagStage: 2 },
      { rank: 8, xp: 11500, title: "Antlered Sentinel", stagStage: 2 },
      { rank: 9, xp: 15000, title: "Master of Tension", stagStage: 2 },
      { rank: 10, xp: 19000, title: "Bearer of the Raven Seal", stagStage: 3 },
      { rank: 11, xp: 23500, title: "Iron-Hoof Marshal", stagStage: 3 },
      { rank: 12, xp: 28500, title: "Chronicle Archivist", stagStage: 3 },
      { rank: 13, xp: 34000, title: "Exorcist of Jammed Rolls", stagStage: 3 },
      { rank: 14, xp: 40000, title: "High Proctor of 42G9", stagStage: 3 },
      { rank: 15, xp: 47000, title: "Stag of the Emerald Watch", stagStage: 4 },
      { rank: 16, xp: 54500, title: "Oathbound Converter", stagStage: 4 },
      { rank: 17, xp: 62500, title: "Prelate of the Brass Rim", stagStage: 4 },
      { rank: 18, xp: 71000, title: "Inquisitor of Tindalos", stagStage: 4 },
      { rank: 19, xp: 80000, title: "Grand Splicer of Munster", stagStage: 4 },
      { rank: 20, xp: 90000, title: "Sovereign of Restoration", stagStage: 4 },
      { rank: 21, xp: 101000, title: "Praetor of the 91st Ton", stagStage: 5 },
      { rank: 22, xp: 112500, title: "Keeper of the MacCarthy Line", stagStage: 5 },
      { rank: 23, xp: 124500, title: "Archon of the Night Rotation", stagStage: 5 },
      { rank: 24, xp: 136500, title: "Paragon of the Brass Stag", stagStage: 5 },
      { rank: 25, xp: 143000, title: "High Sovereign of Area 3", stagStage: 5 },
      { rank: 26, xp: 150000, title: "Lord Commander of the Order of the Brass Stag", stagStage: 5 }
    ],

    /* 20 Warhammer 40K Battle Honors & Purity Seals (4x5 Matrix with Inline SVG Wax Seals) */
    battleHonors: [
      { id: "laurel-91", name: "Laurel of 91", req: "Achieve >= 91.00t shift output", motto: "LAUREL XCI", seal: makePuritySealSVG("LAUREL XCI", "#991B1B", "laurel") },
      { id: "seal-80t", name: "80t Seal", req: "Achieve >= 80.00t shift output", motto: "LXXX TONS", seal: makePuritySealSVG("LXXX TONS", "#991B1B", "stag") },
      { id: "unbroken-streak", name: "Unbroken Streak", req: "3x shifts at >= 80.00t (off-days protected)", motto: "TER LXXX", seal: makePuritySealSVG("TER LXXX", "#991B1B", "laurel") },
      { id: "unbroken-web", name: "Unbroken Web", req: "0 splices at >= 80.00t", motto: "TELA CONTINUA", seal: makePuritySealSVG("TELA CONTINUA", "#4C1D95", "wheel") },
      { id: "aegis-defects", name: "Aegis of Zero Defects", req: "4-shift checklist streak", motto: "SINE MACULA", seal: makePuritySealSVG("SINE MACULA", "#4C1D95", "stag") },
      { id: "triune-resurgence", name: "Triune Resurgence", req: "Send 3+ Raven tallies in one watch", motto: "TER RESURGENS", seal: makePuritySealSVG("TER RESURGENS", "#991B1B", "wheel") },
      { id: "iron-antler-bastion", name: "Iron-Antler Bastion", req: "Total converting DT <= 30m at >= 75t", motto: "NON VICTUS", seal: makePuritySealSVG("NON VICTUS", "#991B1B", "stag") },
      { id: "scourge-tindalos", name: "Scourge of Tindalos", req: "12+ banished/logged breaks at >= 75t", motto: "ANGULI FRACTI", seal: makePuritySealSVG("ANGULI FRACTI", "#4C1D95", "skull") },
      { id: "chthonian-hoist", name: "Chthonian Hoist", req: "8+ palletizer/hold logs at >= 70t", motto: "MOLEM SUSTINUI", seal: makePuritySealSVG("MOLEM SUSTINUI", "#991B1B", "wheel") },
      { id: "sovereign-bema", name: "Sovereign of BEMA", req: "6+ logs or 120m hub watch at >= 75t", motto: "CONFLUXUS", seal: makePuritySealSVG("CONFLUXUS", "#4C1D95", "wheel") },
      { id: "reliquary-purger", name: "Reliquary Purger", req: "6+ artifacts/pins banished", motto: "PURGATIO VI", seal: makePuritySealSVG("PURGATIO VI", "#4C1D95", "skull") },
      { id: "martyr-stag-skull", name: "Martyr's Stag Skull", req: "Endure a < 20.00t catastrophe watch", motto: "SUPERVIXI", seal: makePuritySealSVG("SUPERVIXI", "#4C1D95", "skull") },
      { id: "crimson-nip", name: "Seal of the Crimson Nip", req: "Log 5+ blade/jam interventions", motto: "FERRUM GRAVE", seal: makePuritySealSVG("FERRUM GRAVE", "#991B1B", "wheel") },
      { id: "emerald-clock", name: "Emerald Chronometer", req: "Complete 10+ Raven dispatches", motto: "VORTEX DOMITUS", seal: makePuritySealSVG("VORTEX DOMITUS", "#4C1D95", "laurel") },
      { id: "night-watch-oath", name: "Oath of the 18:45 Watch", req: "Archive a Night rotation shift", motto: "VIGIL NOCTIS", seal: makePuritySealSVG("VIGIL NOCTIS", "#4C1D95", "stag") },
      { id: "dawn-watch-oath", name: "Oath of the 06:45 Watch", req: "Archive a Day rotation shift", motto: "VIGIL AURORAE", seal: makePuritySealSVG("VIGIL AURORAE", "#991B1B", "laurel") },
      { id: "sigil-keeper", name: "Sigil Keeper", req: "Unlock via 9-Node Elder Sigil", motto: "SEX PORTAE", seal: makePuritySealSVG("SEX PORTAE", "#4C1D95", "wheel") },
      { id: "excel-scribe", name: "Scribe of 42G9", req: "Copy TSV/CSV or Passdown report", motto: "SHOGGOTH BANE", seal: makePuritySealSVG("SHOGGOTH BANE", "#991B1B", "skull") },
      { id: "sanity-anchor", name: "Sanity Anchor", req: "Perform 3+ sanity recovery rites", motto: "VIDI ABYSSUM", seal: makePuritySealSVG("VIDI ABYSSUM", "#4C1D95", "laurel") },
      { id: "lord-commander-seal", name: "MacCarthy Sovereign Seal", req: "Reach 150,000 XP (Rank 26)", motto: "DOMINUS CERVI", seal: makePuritySealSVG("DOMINUS CERVI", "#991B1B", "stag") }
    ],

    /* HUD Animated Vector Entities */
    entities: [
      { id: "shoggoth", name: "Shoggoth", glyph: "◉", color: "#10B981" },
      { id: "tindalos", name: "Hound of Tindalos", glyph: "◢", color: "#EF4444" },
      { id: "colour", name: "Colour Out of Space", glyph: "✦", color: "#F59E0B" },
      { id: "azathoth", name: "Azathoth", glyph: "✺", color: "#D4AF37" }
    ],

    /* Tab 5: 5-Era Chronicle (Rich Multi-Event Historical & Mythos Narratives) */
    chronicleEras: [
      {
        era: "ERA I • 79–410 AD • Antiquity",
        title: "Vesuvius, Hadrian's Wall, Antonine Plague & Palmyra",
        body: "79 AD Pompeii/Vesuvius [CASE #0079-IT]: Order surveyors recovered ash-sealed shrines to Yig & Cthulhu beneath the Villa of the Mysteries, proving geothermal vents double as oceanic conduits. 122 AD Hadrian's Wall [CASE #0122-UK]: Cohort artificers embedded brass-riveted boundary stones along the northern turf wall to repulse Shub-Niggurath's Black Goat cults. 166 AD Antonine Plague [CASE #0166-IT]: Imperial legions enforced a Colour Out of Space quarantine around iridescent meteoric ash fields outside Rome. 272 AD Palmyra [CASE #0272-SY]: Aurelian's auxiliaries raided the desert city, burning Nyarlathotep shrines and smelting captured Brass Astrolabes into the Order's earliest triangulation rings."
      },
      {
        era: "ERA II • 845–1446 AD • Medieval Munster",
        title: "Siege of Paris, Templar Scriptoria & Cormac Laidir MacCarthy",
        body: "845 AD Siege of Paris [CASE #0845-FR]: River-wardens along the Seine clashed with pale, gill-scarred Deep One infiltrators swimming beneath Viking longships. 1307 AD Templar Purge: Surviving archivists fled into subterranean abbey scriptoria, decoding the Pnakotic Manuscripts & Necronomicon into shift-rotation ciphers. 1446 AD Medieval Munster [CASE #1446-IE]: Cormac Laidir MacCarthy—King of Desmond and builder of Blarney Castle—fused the Scarlet Stag of MacCarthy with the Golden Brass Stag to seal Yig-serpent vaults beneath Cork. His Coat of Arms displays an armored gauntlet grasping a serpent, bound by the twin mottos 'Forti et Fideli Nihil Difficile' and 'Lamh Laidir Abu'."
      },
      {
        era: "ERA III • 1692–1899 • Early Modern & Frontier",
        title: "Salem, Gévaudan, Tambora, Mary Celeste, Whitechapel & Billy the Kid",
        body: "1692 Salem [CASE #1692-MA]: Containment wardens sealed non-Euclidean attic rifts opened by Keziah Mason. 1764–1767 Gévaudan [CASE #1767-FR]: Order marksmen rode alongside Jean Chastel with silver & brass shot to end the Beast of Gévaudan. 1815 Mount Tambora [CASE #1815-ID]: High-altitude suppression teams contained a Nyarlathotep avatar during the Year Without a Summer. 1872 Mary Celeste [CASE #1872-AT]: Atlantic boarding parties scrubbed Dagon sigils from the empty brigantine's deck. 1888 Whitechapel [CASE #1888-UK]: Eliminated a Yellow Sign cult cell using the Swiss Brass Aetheroscope Monocle. 1881 Lincoln County [CASE #1881-NM]: Frontier Warden Henry McCarty (Billy the Kid) hunted Tindalos hounds across New Mexico before faking his Fort Sumner death with Pat Garrett to continue deep-cover containment."
      },
      {
        era: "ERA IV • 1928–1979 • Industrial & Polar Surveys",
        title: "Innsmouth, Antarctica, Dyatlov Pass & Thin Places",
        body: "Feb 1928 Innsmouth [CASE #1928-MA]: Joint federal-Order naval units executed a Devil Reef torpedo raid against Esoteric Order spawning trenches. 1930–1947 Antarctica [CASE #1931-AQ & #1947-AQ]: Miskatonic and Byrd polar surveys mapped towering Elder Thing ruins across the Leng plateau and sealed Ghatanothoa's petrifying monolith beneath glacial ice. 1959 Dyatlov Pass [CASE #1959-UR]: Cold-weather observers logged orange spheres and surgical cranial anomalies consistent with a Mi-Go incursion. Throughout the 1960s–70s, Order engineers mapped modern industrial 'Thin Places' where high-speed machinery thins the veil."
      },
      {
        era: "ERA V • 1980–Present • Modern Precinct",
        title: "Wolf Lake, Neverglade, Relay 09 & Precinct A.R.E.A. III",
        body: "Modern containment spans Wolf Lake National Park by Luke Hemingway (Rangers James Rodriguez, Phil, and Braun logging encounters with The Whistler, Flayer, Chameleon & Smiler), Precinct 07 Pacific Glade Rift (Neverglade Mysteries), Outpost 14 Roadside Gas Station (Tales from the Gas Station), Relay 09 Mountain Broadcast Tower, and Sector 22 Overnight Hardware Depot (Strange Things Happen Overnight at Lowe's). Today, Shift Lead Michael McCarty holds Precinct A.R.E.A. III—defending converting lines I92–R94 and the BEMA hub across 12.5-hour watches."
      }
    ],

    /* Tab 5: 13-Entry Bestiary Codex (Inline SVG Occult Sigils + Citations + Case # + Rites) */
    bestiaryEntries: [
      { id: "tindalos", name: "Hound of Tindalos", threat: "Angular Fault", sigil: makeSigilSVG("tindalos", "#EF4444"), citation: "De Vermis Mysteriis", caseNo: "CASE #1881-NM", notes: "Manifests along sharp 90-degree slitter corners and frame intersections. Rite: Bevel blade angles, chamfer guard edges, and execute immediate Ward seal." },
      { id: "shoggoth", name: "Shoggoth", threat: "Bio-Mass / Web Surge", sigil: makeSigilSVG("shoggoth", "#10B981"), citation: "Pnakotic Manuscripts", caseNo: "CASE #1931-AQ", notes: "Amorphous protoplasmic jam inside high-speed rewind nips. Rite: Lock out drive, purge fibrous mass from center outward, and chime Brass Bell." },
      { id: "colour", name: "Colour Out of Space", threat: "Spectral Drift", sigil: makeSigilSVG("colour", "#F59E0B"), citation: "Arkham Field Dossier", caseNo: "CASE #0166-IT", notes: "Iridescent radiation corrupting optical registration sensors and shifting tension cells. Rite: Scrub lenses with ethanol, reset photo-eye baseline, and shield bay." },
      { id: "migo", name: "Mi-Go", threat: "Telemetry Parasite", sigil: makeSigilSVG("migo", "#60A5FA"), citation: "Monstrous Codex IX", caseNo: "CASE #1959-UR", notes: "Fungi from Yuggoth producing click-chatter interference on conveyor PLCs. Rite: Shield CAT6 conduits, cycle power relay, and confirm sensor silence." },
      { id: "nyarlathotep", name: "Nyarlathotep", threat: "Mask of Disruption", sigil: makeSigilSVG("nyarlathotep", "#D4AF37"), citation: "Necronomicon, Al-Azif", caseNo: "CASE #0272-SY", notes: "Crawling Chaos inducing cascading crew miscommunication and false alarms. Rite: Enforce lore-free Passdown text and lock Stealth Ops verification." },
      { id: "tsathoggua", name: "Tsathoggua", threat: "Sloth / Line Stall", sigil: makeSigilSVG("tsathoggua", "#8C6239"), citation: "Book of Eibon", caseNo: "CASE #1446-IE", notes: "Torpor anomaly dragging primary line speeds far below 780 FPM target. Rite: Escalate Raven tally, clear tension brake drag, and restore throttle." },
      { id: "yig", name: "Yig", threat: "Serpentine Wrap", sigil: makeSigilSVG("yig", "#10B981"), citation: "Desmond Vault Scrolls", caseNo: "CASE #0079-IT", notes: "Father of Serpents manifesting as violent web wrap-ups around steel rolls. Rite: Invoke MacCarthy Armored Gauntlet seal and execute controlled cut-clear." },
      { id: "ghatanothoa", name: "Ghatanothoa", threat: "Petrification", sigil: makeSigilSVG("ghatanothoa", "#94A3B8"), citation: "Polynesian Tablets", caseNo: "CASE #1947-AQ", notes: "Total mechanical seizure freezing palletizers and pneumatic clamps solid. Rite: Bleed air manifolds, verify LOTO, and apply heated bearing grease." },
      { id: "byakhee", name: "Byakhee", threat: "Draft Vortex", sigil: makeSigilSVG("byakhee", "#A78BFA"), citation: "Cultes des Goules", caseNo: "CASE #1767-FR", notes: "Air-shaft pressure spikes lifting loose trim and derailing edge guides. Rite: Balance return dampers and tether stray tail sheets." },
      { id: "elder", name: "Elder Thing", threat: "Legacy Tooling", sigil: makeSigilSVG("elder", "#34D399"), citation: "Antarctic Survey Log", caseNo: "CASE #1931-AQ", notes: "Star-headed pneumatic manifold resisting modern digital control overrides. Rite: Engage manual brass valve sequence and document torque." },
      { id: "chthonian", name: "Chthonian", threat: "Sub-Floor Tremor", sigil: makeSigilSVG("chthonian", "#EF4444"), citation: "Titus Crow Archive", caseNo: "CASE #1974-OK", notes: "Deep vibration shaking anchor bolts beneath R99 and R98 unwind stands. Rite: Inspect baseplate shims, torque fasteners, and stabilize resonance." },
      { id: "azathoth", name: "Azathoth", threat: "Core Resonance", sigil: makeSigilSVG("azathoth", "#D4AF37"), citation: "Necronomicon IV", caseNo: "CASE #1815-ID", notes: "Sub-harmonic drive whistle threatening synchronous web collapse across all lines. Rite: Drop harmonic frequency band and initiate Floor-Wide Cleansing." },
      { id: "cthulhu", name: "Cthulhu", threat: "Abyssal Humidity", sigil: makeSigilSVG("cthulhu", "#059669"), citation: "R'lyeh Text", caseNo: "CASE #1928-MA", notes: "Night-watch condensation weeping across cold rolls and softening cores. Rite: Purge moisture traps, warm chill-roll loop, and seal BEMA film." }
    ],

    /* Tab 5: Historical & Occult Rituals */
    rituals: [
      {
        name: "Rite of the Unbroken Splice",
        origin: "Industrial / Guild",
        steps: "Verify web tension, square the tape bed, press flat from center outward, and log zero splice count on 80t+ runs."
      },
      {
        name: "The Raven's Hourly Dispatch",
        origin: "A.R.E.A. III Protocol",
        steps: "Capture hourly tonnage across I92–R94, confirm BEMA clearance, and award +15 XP (+25 XP if on >=80t pace)."
      },
      {
        name: "Floor-Wide Cleansing Ritual",
        origin: "Armory / Sanctuary",
        steps: "Wipe optical sensors, reset all active gate pins across I92–R94 & BEMA, and restore watch readiness."
      },
      {
        name: "Sovereign Restoration (Rank 20)",
        origin: "Order of the Brass Stag",
        steps: "Invoke full 100% Sanity restoration once Rank 20 is attained to anchor the final push toward 150,000 XP."
      }
    ]
  });
})();
