/* ==========================================================================
   A.R.E.A. III — ORDER OF THE BRASS STAG
   Static Domain Data, Targets, Ranks, Honors, Bestiary & 5-Era Chronicle
   ========================================================================== */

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

  /* 6 Converting Lines + 7th BEMA Hub (excluded from converting DT ledger) */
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

  /* 12 Armory Paper Checklists */
  paperChecklists: [
    "I92 Nip & Guard Seal",
    "R99 Splice Table & Knives",
    "R98 Tension Load Cells",
    "P91 Blade Clearance & Eye",
    "R93 Core Chuck Torque",
    "R94 Slitter Alignment",
    "BEMA Wrapper Film & Photo-Eye",
    "Emergency Stop Loop Test",
    "LOTO Lockbox Audit",
    "Aisle & Forklift Lane Clear",
    "Scrap Baler & Dust Collector",
    "Passdown & Quality Sample Seal"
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

  /* 20 Warhammer 40K Battle Honors & Purity Seals (4x5 Matrix) */
  battleHonors: [
    { id: "laurel-91", name: "Laurel of 91", req: "Achieve ≥ 91.00t shift output", seal: "🏅" },
    { id: "seal-80t", name: "80t Seal", req: "Achieve ≥ 80.00t shift output", seal: "⚜" },
    { id: "unbroken-streak", name: "Unbroken Streak", req: "3× shifts at ≥ 80.00t (off-days protected)", seal: "🔥" },
    { id: "unbroken-web", name: "Unbroken Web", req: "0 splices at ≥ 80.00t", seal: "🕸" },
    { id: "aegis-defects", name: "Aegis of Zero Defects", req: "4-shift checklist streak", seal: "🛡" },
    { id: "triune-resurgence", name: "Triune Resurgence", req: "Send 3+ Raven tallies in one watch", seal: "🪶" },
    { id: "iron-antler-bastion", name: "Iron-Antler Bastion", req: "Total converting DT ≤ 30m at ≥ 75t", seal: "🦌" },
    { id: "scourge-tindalos", name: "Scourge of Tindalos", req: "12+ banished/logged breaks at ≥ 75t", seal: "⚔" },
    { id: "chthonian-hoist", name: "Chthonian Hoist", req: "8+ palletizer/hold logs at ≥ 70t", seal: "🏗" },
    { id: "sovereign-bema", name: "Sovereign of BEMA", req: "6+ logs or 120m hub watch at ≥ 75t", seal: "👑" },
    { id: "reliquary-purger", name: "Reliquary Purger", req: "6+ artifacts/pins banished", seal: "✦" },
    { id: "martyr-stag-skull", name: "Martyr's Stag Skull", req: "Endure a < 20.00t catastrophe watch", seal: "💀" },
    { id: "crimson-nip", name: "Seal of the Crimson Nip", req: "Log 5+ blade/jam interventions", seal: "🔴" },
    { id: "emerald-clock", name: "Emerald Chronometer", req: "Complete 10+ Raven dispatches", seal: "⏱" },
    { id: "night-watch-oath", name: "Oath of the 18:45 Watch", req: "Archive a Night rotation shift", seal: "🌙" },
    { id: "dawn-watch-oath", name: "Oath of the 06:45 Watch", req: "Archive a Day rotation shift", seal: "☀" },
    { id: "sigil-keeper", name: "Sigil Keeper", req: "Unlock via 9-Node Elder Sigil", seal: "ᚦ" },
    { id: "excel-scribe", name: "Scribe of 42G9", req: "Copy TSV/CSV or Passdown report", seal: "📜" },
    { id: "sanity-anchor", name: "Sanity Anchor", req: "Perform 3+ sanity recovery rites", seal: "💠" },
    { id: "lord-commander-seal", name: "MacCarthy Sovereign Seal", req: "Reach 150,000 XP (Rank 26)", seal: "🏴" }
  ],

  /* HUD Animated Vector Entities */
  entities: [
    { id: "shoggoth", name: "Shoggoth", glyph: "◉", color: "#10B981" },
    { id: "tindalos", name: "Hound of Tindalos", glyph: "◢", color: "#EF4444" },
    { id: "colour", name: "Colour Out of Space", glyph: "✦", color: "#F59E0B" },
    { id: "azathoth", name: "Azathoth", glyph: "✺", color: "#D4AF37" }
  ],

  /* Tab 5: 5-Era Chronicle */
  chronicleEras: [
    {
      era: "ERA I • 79 AD – Antiquity",
      title: "Vesuvius, Hadrian's Wall & Palmyra",
      body: "Ash-sealed scrolls from Pompeii, frontier watch-towers along Hadrian's Wall, and caravan ledgers of Palmyra record the earliest brass-stag boundary markers used to measure supply flow before catastrophe."
    },
    {
      era: "ERA II • Medieval Munster",
      title: "Abbeys, Cormac MacCarthy & Blarney Castle",
      body: "Monastic scriptoria and the MacCarthy lords of Desmond codified rotation watches, oath-seals, and the twin mottos 'Forti et Fideli Nihil Difficile' and 'Lamh Laidir Abu'."
    },
    {
      era: "ERA III • 17th–19th Century",
      title: "Salem, Gévaudan, Tambora, Mary Celeste, Billy the Kid & Whitechapel",
      body: "Cross-referenced dossiers spanning the 1692 trials, the Beast of Gévaudan, the 1816 Year Without a Summer, the drifting brigantine Mary Celeste, Henry McCarty (Billy the Kid), and 1888 fog-bound London."
    },
    {
      era: "ERA IV • Early 20th Century",
      title: "Innsmouth, Antarctica & Dyatlov Pass",
      body: "Coastal quarantine manifests, polar expedition logs, and mountain pass telemetry where compass needles invert and time-keeping fractures."
    },
    {
      era: "ERA V • Modern Precinct",
      title: "Wolf Lake National Park & Precinct A.R.E.A. III",
      body: "Field dispatches linking Wolf Lake National Park (Luke Hemingway), Neverglade Mysteries, Tales from the Gas Station, the Broadcast Tower, Overnight at Lowe's, and shift-lead operations inside Precinct A.R.E.A. III."
    }
  ],

  /* Tab 5: 13-Entry Bestiary Codex */
  bestiaryEntries: [
    { name: "Shoggoth", threat: "Bio-Mass / Web Surge", notes: "Amorphous protoplasmic jam inside high-speed rewind nips." },
    { name: "Hound of Tindalos", threat: "Angular Fault", notes: "Manifests along sharp 90-degree slitter corners; banished by beveling." },
    { name: "Colour Out of Space", threat: "Spectral Drift", notes: "Corrupts optical registration sensors and shifts tension readouts." },
    { name: "Azathoth", threat: "Core Resonance", notes: "Sub-harmonic drive vibration threatening synchronous unwinds." },
    { name: "Elder Thing", threat: "Legacy Tooling", notes: "Star-headed pneumatic manifold requiring manual override." },
    { name: "Deep One", threat: "Condensation", notes: "Humidity creep along cold steel rolls during night watches." },
    { name: "Mi-Go", threat: "Telemetry Parasite", notes: "Click-chatter interference on conveyor photo-eyes." },
    { name: "Nightgaunt", threat: "Shadow Blindspot", notes: "Occurs behind unlit BEMA wrapper pillars." },
    { name: "Byakhee", threat: "Draft Vortex", notes: "Air-shaft pressure spikes lifting loose trim." },
    { name: "Formless Spawn", threat: "Adhesive Clot", notes: "Cured glue buildup across applicator rollers." },
    { name: "Hunting Horror", threat: "Bearing Howl", notes: "High-frequency whine prior to catastrophic seizure." },
    { name: "Star Vampire", threat: "Power Drain", notes: "Voltage sag during simultaneous line restarts." },
    { name: "Yithian Projection", threat: "Passdown Echo", notes: "Phantom memory of a breakdown that has not yet occurred." }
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
      steps: "Capture hourly tonnage across I92–R94, confirm BEMA clearance, and award +15 XP (+25 XP if on ≥80t pace)."
    },
    {
      name: "Cleansing of the Brass Rim",
      origin: "Sanctuary / HUD",
      steps: "Wipe optical sensors, reset active clear-gate pins, and restore Sanity via hydration or scheduled break."
    },
    {
      name: "Sovereign Restoration (Rank 20)",
      origin: "Order of the Brass Stag",
      steps: "Invoke full 100% Sanity restoration once Rank 20 is attained to anchor the final push toward 150,000 XP."
    }
  ]
});
