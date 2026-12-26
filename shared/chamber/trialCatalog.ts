import type { ChamberPuzzleSpec, ChamberWingId } from './puzzleTypes.ts';

/**
 * Authoritative specification of all 17 playable trials across Wings I–III
 * and the 5 structural environments of Wing IV (contentReadiness: 'awaiting_owner_content').
 *
 * ZERO private answers for Wings IV or V exist anywhere in this catalog.
 */
export const CHAMBER_TRIAL_CATALOG: ChamberPuzzleSpec[] = [
  // =========================================================================
  // WING I — THE INTELLIGENCE TRIALS (7 Main Levels)
  // =========================================================================
  {
    puzzleId: 'wing-1-level-1',
    wingId: 1,
    levelNumber: 1,
    code: 'I-01',
    title: 'The Deductive Scale',
    subtitle: 'Weighted equilibrium through pure constraint elimination.',
    mechanic: 'logic-scale',
    environmentTheme: 'scale-rotunda',
    contentReadiness: 'published',
    architecturalCaption: 'Sunless Weighing Rotunda · Wing I, Trial 01',
    instructions:
      'Inspect the three carved tablets inside the rotunda to deduce the exact stone weight (1, 2, 3, or 4) of each brass relic. Use the balance pans to test combinations, then seal all four ledger weights.',
    hotspots: [
      {
        id: 'i01-tablet-north',
        label: 'North Ledger Tablet',
        xPct: 22,
        yPct: 36,
        objectType: 'plaque',
        inspectTitle: 'North Ledger Inscription',
        inspectSummary: 'Inequality between relics engraved in gilt relief.',
        inspectDetail:
          '"The Amber Vial rests lighter than the Silver Key. The Brass Prism is the lightest artifact in the vault (1 stone)."',
        evidenceTitle: 'Tablet I: Order & Anchor',
        evidenceExcerpt: 'Brass Prism = 1 stone · Amber Vial < Silver Key',
      },
      {
        id: 'i01-scale-etching',
        label: 'Beam Crossbar Etching',
        xPct: 50,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Equilibrium Crossbar',
        inspectSummary: 'Micro-engraving along the fulcrum pin.',
        inspectDetail:
          '"Place Obsidian Owl with Brass Prism upon the left pan; place Amber Vial with Silver Key upon the right pan—the needle settles true at level zero."',
        evidenceTitle: 'Tablet II: Paired Balance',
        evidenceExcerpt: 'Owl + Prism = Vial + Key (total 5 stones per pan)',
      },
      {
        id: 'i01-pedestal-seal',
        label: 'Cyan Calibration Mark',
        xPct: 79,
        yPct: 60,
        objectType: 'relic',
        inspectTitle: 'Calibration Plinth Note',
        inspectSummary: 'Each stone integer from 1 to 4 appears exactly once.',
        inspectDetail:
          '"No two artifacts share the same measure. Record the weight of the Obsidian Owl carefully—its stone numeral anchors the Final Gambit."',
        evidenceTitle: 'Tablet III: Distinctness & Relic',
        evidenceExcerpt: 'Unique weights {1, 2, 3, 4} · Note Owl weight for I-07',
      },
    ],
    hints: [
      'Start from the fixed anchor: Brass Prism is 1 stone, and every weight from 1 to 4 is used once.',
      'For (Owl + 1) to equal (Vial + Key) using {2, 3, 4}, Owl must be 4 so 4 + 1 = 2 + 3.',
      'Since Amber Vial is lighter than Silver Key, Amber Vial = 2 and Silver Key = 3.',
    ],
    completionReflection:
      'The counterweight needle clicks to horizontal zero. Relic Fragment I (Prime Axis = 4) records into your archive.',
    companionAnchor: {
      anchorId: 'wing1-level1-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'analytical',
    },
    scaleConfig: {
      artifacts: [
        { id: 'prism', name: 'Brass Prism', symbol: '◇' },
        { id: 'vial', name: 'Amber Vial', symbol: '⚱' },
        { id: 'key', name: 'Silver Key', symbol: '⚷' },
        { id: 'owl', name: 'Obsidian Owl', symbol: '◈' },
      ],
    },
  },
  {
    puzzleId: 'wing-1-level-2',
    wingId: 1,
    levelNumber: 2,
    code: 'I-02',
    title: 'Matrix of Nine',
    subtitle: 'Harmonic numeric sum paired with Latin geometric symmetry.',
    mechanic: 'magic-matrix',
    environmentTheme: 'celestial-matrix',
    contentReadiness: 'published',
    architecturalCaption: 'Azure Celestial Scriptorium · Wing I, Trial 02',
    instructions:
      'Fill every unlocked socket in the 3×3 lattice with an unused numeral (1–9) and a geometric glyph (△, ○, ⬡) so every row, column, and diagonal sums to 15 and every row & column holds all three glyphs.',
    hotspots: [
      {
        id: 'i02-margin-canon',
        label: 'Geometric Canon',
        xPct: 20,
        yPct: 30,
        objectType: 'plaque',
        inspectTitle: 'Scriptorium Lattice Law',
        inspectSummary: 'Twin invariants carved beneath the nine sockets.',
        inspectDetail:
          '"Each triad across, down, or corner-to-corner totals fifteen. Never repeat a shape within the same row or the same column."',
        evidenceTitle: 'Lattice Invariant',
        evidenceExcerpt: 'Sum = 15 (rows, cols, diags) · Latin glyphs {△, ○, ⬡}',
      },
      {
        id: 'i02-corner-prism',
        label: 'Upper Corner Seal',
        xPct: 80,
        yPct: 28,
        objectType: 'mechanism',
        inspectTitle: 'Fixed Corner Alignment',
        inspectSummary: 'Blueprints left on the lectern.',
        inspectDetail:
          '"Diagonal 8 → 5 → 2 is pinned in gilded brass. Solve the center row carefully: center value V anchors the upper monolith."',
        evidenceTitle: 'Diagonal & Relic Anchor',
        evidenceExcerpt: 'Top row begins 8△, _, 6⬡ · Center glyph = 5△ (Fragment = 5)',
      },
    ],
    hints: [
      'Complete the top row first: 8 + ? + 6 = 15 gives 1, and its glyph must be the one missing from {△, ⬡}, which is ○.',
      'Use the diagonals through 5: 8 + 5 + 2 = 15 and 6 + 5 + 4 = 15. Then complete middle-left (3) and middle-right (7).',
      'Numbers by row: [8,1,6], [3,5,7], [4,9,2]. Glyphs by row: [△,○,⬡], [⬡,△,○], [○,⬡,△].',
    ],
    completionReflection:
      'All nine indigo sockets illuminate in unison. Relic Fragment II (Center Value = 5) seals into your ledger.',
    companionAnchor: {
      anchorId: 'wing1-level2-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'analytical',
    },
    matrixConfig: {
      targetSum: 15,
      anchors: [
        { row: 0, col: 0, value: 8, glyph: 'triangle' },
        { row: 0, col: 2, value: 6, glyph: 'hexagon' },
        { row: 1, col: 1, value: 5, glyph: 'triangle' },
        { row: 2, col: 2, value: 2, glyph: 'triangle' },
      ],
    },
  },
  {
    puzzleId: 'wing-1-level-3',
    wingId: 1,
    levelNumber: 3,
    code: 'I-03',
    title: 'The Astrolabe Vault',
    subtitle: 'Coupled mechanical gear-rings and spatial azimuths.',
    mechanic: 'astrolabe-rings',
    environmentTheme: 'astrolabe-dome',
    contentReadiness: 'published',
    architecturalCaption: 'Brass Observatory Dome · Wing I, Trial 03',
    instructions:
      'Rotate the three concentric astrolabe rings in 45° increments until each crest points to its celestial azimuth. Beware: turning the Middle Lunar Ring mechanically advances the Inner Zenith Ring by +45° as well.',
    hotspots: [
      {
        id: 'i03-blueprint-chart',
        label: 'Celestial Chart',
        xPct: 24,
        yPct: 44,
        objectType: 'plaque',
        inspectTitle: 'Observatory Alignment Blueprint',
        inspectSummary: 'Target bearings etched on copper plate.',
        inspectDetail:
          '"Set Outer Solar Crest strictly North (0°). Align Middle Crescent East (90°)—and keep its azimuth of 90° for the final vault. Point the Inner Zenith Star South-West (225°)."',
        evidenceTitle: 'Target Azimuths',
        evidenceExcerpt: 'Outer = 0° (N) · Middle = 90° (E) · Inner = 225° (SW)',
      },
      {
        id: 'i03-gear-clutch',
        label: 'Escapement Coupling',
        xPct: 76,
        yPct: 40,
        objectType: 'mechanism',
        inspectTitle: 'Hidden Gear Clutch',
        inspectSummary: 'Inspecting the middle brass teeth reveals an interlock.',
        inspectDetail:
          '"Middle Ring shares a pinion with Inner Ring. Align Middle first before calibrating Inner independently, or compensate for each 45° shift."',
        evidenceTitle: 'Mechanical Coupling Law',
        evidenceExcerpt: 'Middle +45° also drives Inner +45°; adjust Inner last.',
      },
    ],
    hints: [
      'Align Outer Solar Ring to 0° (North) first—it moves independently.',
      'Rotate Middle Lunar Ring to 90° (East) next; do not worry about Inner shifting while Middle moves.',
      'Once Outer = 0° and Middle = 90°, step Inner Zenith Ring independently until it locks on 225° (SW).',
    ],
    completionReflection:
      'The dome shutter parts silently overhead. Relic Fragment III (Middle Azimuth = 90°) joins your discoveries.',
    companionAnchor: {
      anchorId: 'wing1-level3-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
    astrolabeConfig: {
      rings: [
        { ringId: 'outer', label: 'Outer Solar Ring', crestName: 'Solar Crest', initialStep: 3, targetStep: 0 },
        { ringId: 'middle', label: 'Middle Lunar Ring', crestName: 'Crescent Node', initialStep: 6, targetStep: 2 },
        { ringId: 'inner', label: 'Inner Zenith Ring', crestName: 'Zenith Star', initialStep: 1, targetStep: 5 },
      ],
    },
  },
  {
    puzzleId: 'wing-1-level-4',
    wingId: 1,
    levelNumber: 4,
    code: 'I-04',
    title: 'Echoes in Obsidian',
    subtitle: 'Memory cadence and dual-mirror keen observation.',
    mechanic: 'obsidian-echoes',
    environmentTheme: 'obsidian-mirrors',
    contentReadiness: 'published',
    architecturalCaption: 'Hall of Reflecting Mirrors · Wing I, Trial 04',
    instructions:
      'Trigger the lantern pulse to observe the 5-step sequence across the four obsidian pillars, reproduce it accurately, and identify the two discrepancies between the East Mirror Relief and the Master Blueprint.',
    hotspots: [
      {
        id: 'i04-west-blueprint',
        label: 'West Relief Blueprint',
        xPct: 21,
        yPct: 45,
        objectType: 'mirror',
        inspectTitle: 'Master Relief Specification',
        inspectSummary: 'Unaltered template carving on the western wall.',
        inspectDetail:
          '"An upright hourglass sits centered beneath a crown of SEVEN silver stars, flanked by an open bell and ascending crescent."',
        evidenceTitle: 'Master Relief Record',
        evidenceExcerpt: '7 stars · Upright hourglass · Open bell · Ascending crescent',
      },
      {
        id: 'i04-east-relief',
        label: 'East Reflection Panel',
        xPct: 78,
        yPct: 45,
        objectType: 'mirror',
        inspectTitle: 'East Reflection Etching',
        inspectSummary: 'Examine the mirror carving side-by-side with the master blueprint.',
        inspectDetail:
          '"On the eastern reflection, the hourglass sits INVERTED upside-down, and only SIX stars remain beneath the arch—one star is missing! Both bell and crescent match intact."',
        evidenceTitle: 'East Relief Discrepancies',
        evidenceExcerpt: 'Anomalies: Inverted Hourglass + Missing Seventh Star (Master Count = 7)',
      },
    ],
    hints: [
      'Use "Illuminate Mirror Sequence" as many times as needed; take notes on the four directional pillar names.',
      'The 5-step pillar sequence begins with North · Rose and ends with West · Bell.',
      'Compare East vs West Relief: select "Inverted Hourglass" and "Missing Seventh Star" (ignoring intact bell/crescent distractors).',
    ],
    completionReflection:
      'The obsidian glass clears like still water. Relic Fragment IV (True Star Count = 7) settles into your inventory.',
    companionAnchor: {
      anchorId: 'wing1-level4-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'observant',
    },
    echoesConfig: {
      pillars: [
        { id: 'north-rose', label: 'North · Rose', motif: '❀' },
        { id: 'east-sun', label: 'East · Sun', motif: '☼' },
        { id: 'south-crescent', label: 'South · Crescent', motif: '☽' },
        { id: 'west-bell', label: 'West · Bell', motif: '🔔' },
      ],
      sequenceToObserve: ['north-rose', 'south-crescent', 'east-sun', 'north-rose', 'west-bell'],
      discrepancyOptions: [
        {
          id: 'inverted-hourglass',
          label: 'Inverted Hourglass',
          description: 'East relief carves the hourglass upside-down compared to the upright blueprint.',
        },
        {
          id: 'missing-seventh-star',
          label: 'Missing Seventh Star',
          description: 'Only six stars appear on the East arch whereas the true constellation has seven.',
        },
        {
          id: 'cracked-bell',
          label: 'Cracked Silver Bell',
          description: 'Bell chime carving is intact on both reliefs.',
        },
        {
          id: 'reversed-crescent',
          label: 'Reversed Crescent',
          description: 'Crescent moon faces identically on both walls.',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-1-level-5',
    wingId: 1,
    levelNumber: 5,
    code: 'I-05',
    title: "The Clockmaker's Circuit",
    subtitle: 'Boolean gate calibration and physical conduit routing.',
    mechanic: 'clockmaker-circuit',
    environmentTheme: 'horology-vault',
    contentReadiness: 'published',
    architecturalCaption: 'Subterranean Horology Vault · Wing I, Trial 05',
    instructions:
      'Set the four brass power switches (A–D) and rotate the two copper bridge elbows (E1, E2) so all three Horology Relays receive continuous cyan power without tripping the logic gates.',
    hotspots: [
      {
        id: 'i05-gate-manual',
        label: 'Horologist Schematic',
        xPct: 26,
        yPct: 35,
        objectType: 'plaque',
        inspectTitle: 'Tri-Relay Logic Equations',
        inspectSummary: 'Engraved Boolean wiring diagram on brass folio.',
        inspectDetail:
          '"Relay Alpha = A AND B (routes through Elbow E1 set East–South). Relay Beta = B XOR C. Relay Gamma = (NOT C) AND D (routes through Elbow E2 set West–North)."',
        evidenceTitle: 'Circuit Gate Equations',
        evidenceExcerpt: 'Alpha: A∧B + E1(E→S) · Beta: B⊕C · Gamma: ¬C∧D + E2(W→N)',
      },
      {
        id: 'i05-chime-plate',
        label: 'Master Chime Fuse',
        xPct: 74,
        yPct: 58,
        objectType: 'mechanism',
        inspectTitle: 'Overload Safeguard Plate',
        inspectSummary: 'Four-bit key record stamped beside the pendulum.',
        inspectDetail:
          '"A 4-bit binary key (A B C D) energizes the chime only when balanced. Record that binary mask for the Grand Gambit."',
        evidenceTitle: 'Horology Binary Note',
        evidenceExcerpt: 'Output bits [A,B,C,D] feed I-07 Gambit',
      },
    ],
    hints: [
      'Relay Alpha (A AND B) forces both Switch A and Switch B to ON.',
      'Since B is ON, Relay Beta (B XOR C) requires Switch C to be OFF. Then Relay Gamma ((NOT C) AND D) requires Switch D to be ON.',
      'With switches at A=ON, B=ON, C=OFF, D=ON (1101), rotate Elbow E1 to East–South and Elbow E2 to West–North.',
    ],
    completionReflection:
      'Three golden escapement pendulums swing in synchronized triple time. Relic Fragment V (Circuit Mask = 1101) is archived.',
    companionAnchor: {
      anchorId: 'wing1-level5-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'analytical',
    },
    circuitConfig: {
      switches: [
        { id: 'A', label: 'Switch A' },
        { id: 'B', label: 'Switch B' },
        { id: 'C', label: 'Switch C' },
        { id: 'D', label: 'Switch D' },
      ],
      elbows: [
        { id: 'E1', label: 'Copper Elbow I', targetLabel: 'East–South' },
        { id: 'E2', label: 'Copper Elbow II', targetLabel: 'West–North' },
      ],
    },
  },
  {
    puzzleId: 'wing-1-level-6',
    wingId: 1,
    levelNumber: 6,
    code: 'I-06',
    title: 'The Polyalphabetic Seal',
    subtitle: 'Vigenère cipher wheel decryption via environmental clues.',
    mechanic: 'polyalphabetic-seal',
    environmentTheme: 'cipher-scriptorium',
    contentReadiness: 'published',
    architecturalCaption: 'Cipher Scriptorium · Wing I, Trial 06',
    instructions:
      'Discover the three-letter keyword hidden in the scriptorium clues, calibrate the dual brass cipher dial to subtract each key letter from the ciphertext "ZQNWZ", and enter both keyword and decoded passphrase.',
    hotspots: [
      {
        id: 'i06-cipher-strip',
        label: 'Wax-Sealed Strip',
        xPct: 30,
        yPct: 52,
        objectType: 'letter',
        inspectTitle: 'Encrypted Velvet Parchment',
        inspectSummary: 'Five gilt capitals pressed beneath beeswax.',
        inspectDetail:
          '"Ciphertext: Z Q N W Z. Decode cyclically (Plain = Cipher − Key mod 26). The three-letter sovereign word guards the owl pedestal of Trial I-01."',
        evidenceTitle: 'Ciphertext & Rule',
        evidenceExcerpt: 'Cipher: ZQNWZ · 3-letter Key repeats (1,2,3,1,2)',
      },
      {
        id: 'i06-owl-talon',
        label: 'Talon Etching',
        xPct: 72,
        yPct: 38,
        objectType: 'relic',
        inspectTitle: 'Three-Letter Sovereign Word',
        inspectSummary: 'Nocturnal bird etched inside a brass laurel.',
        inspectDetail:
          '"A nocturnal watcher of quiet wisdom spells its own three-letter name across the cipher collar: O · W · L."',
        evidenceTitle: 'Discovered Keyword',
        evidenceExcerpt: 'Keyword = OWL (shifts: +14, +22, +11)',
      },
    ],
    hints: [
      'The keyword etched by the nocturnal laurel is OWL.',
      'Use the interactive Brass Dial: align Key O (index 14) on the inner ring, read Cipher Z (25) -> 25 − 14 = 11 (L).',
      'Repeating OWL over ZQNWZ: Z−O=L, Q−W=U, N−L=C, W−O=I, Z−W=D -> Passphrase: LUCID.',
    ],
    completionReflection:
      'The polyalphabetic collar aligns and unlatches. Relic Fragment VI (Passphrase = LUCID) is recorded.',
    companionAnchor: {
      anchorId: 'wing1-level6-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'analytical',
    },
    cipherConfig: {
      ciphertext: 'ZQNWZ',
      keyLength: 3,
      dialHintLabel: 'Plaintext = (Cipher − Key) mod 26',
    },
  },
  {
    puzzleId: 'wing-1-level-7',
    wingId: 1,
    levelNumber: 7,
    code: 'I-07',
    title: "The Architect's Gambit",
    subtitle: 'Grand synthesis uniting all six Wing I discoveries.',
    mechanic: 'architect-gambit',
    environmentTheme: 'apex-monolith',
    contentReadiness: 'published',
    architecturalCaption: 'Apex Vault of Lucid Logic · Wing I, Finale (I-07)',
    instructions:
      'Synthesize the six discoveries carried from Trials I-01 through I-06 into the Grand Codex Pedestal to unseal the Seal of Lucid Logic. Every fragment may also be cross-checked on the monolith plinth plaques.',
    hotspots: [
      {
        id: 'i07-plinth-west',
        label: 'Numerical Plinth (I-01..04)',
        xPct: 24,
        yPct: 48,
        objectType: 'plaque',
        inspectTitle: 'Archival Recap · Axis & Stars',
        inspectSummary: 'Cross-reference engraving for the first four chambers.',
        inspectDetail:
          '"From Scale: Obsidian Owl stone weight (4). From Matrix: Center glyph numeral (5). From Astrolabe: Crescent Middle azimuth in degrees (90). From Mirrors: True Constellation star count (7)."',
        evidenceTitle: 'Fragments I–IV Reference',
        evidenceExcerpt: 'Owl = 4 · Center = 5 · Astrolabe = 90° · Stars = 7',
      },
      {
        id: 'i07-plinth-east',
        label: 'Circuit & Cipher Plinth (I-05..06)',
        xPct: 76,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Archival Recap · Binary & Word',
        inspectSummary: 'Cross-reference engraving for Horology and Scriptorium.',
        inspectDetail:
          '"From Clockmaker Circuit: Active four-switch binary mask A·B·C·D (1101). From Polyalphabetic Seal: Decrypted five-letter passphrase (LUCID)."',
        evidenceTitle: 'Fragments V–VI Reference',
        evidenceExcerpt: 'Circuit = 1101 · Cipher Word = LUCID',
      },
    ],
    hints: [
      'Review your collected Evidence Drawer—each solved trial I-01 to I-06 contributed one exact token.',
      'Stage A uses Owl Weight (4) and Matrix Center (5); Stage B uses Middle Azimuth (90) and Star Count (7).',
      'Stage C closes the monolith with Circuit Mask (1101) and Passphrase (LUCID).',
    ],
    completionReflection:
      'All six conduits converge at the Apex Monolith. The Seal of Lucid Logic rises above Wing I.',
    companionAnchor: {
      anchorId: 'wing1-level7-hearth',
      recommendedCompanion: 'both',
      moodCue: 'analytical',
    },
    gambitConfig: {
      stages: [
        {
          id: 'axis-weights',
          label: 'Stage I · Deductive & Matrix Numerals',
          prompt: 'Lock the Obsidian Owl weight (I-01) and Matrix Center value (I-02).',
          sourceLevels: 'Trials I-01 & I-02',
          placeholder: 'e.g. 4 & 5',
        },
        {
          id: 'celestial-bearings',
          label: 'Stage II · Spatial & Mirror Observation',
          prompt: 'Lock the Crescent Middle Azimuth degrees (I-03) and True Star Count (I-04).',
          sourceLevels: 'Trials I-03 & I-04',
          placeholder: 'e.g. 90° & 7',
        },
        {
          id: 'cipher-circuit',
          label: 'Stage III · Circuit Mask & Decoded Seal',
          prompt: 'Lock the 4-bit Horology Switch Mask (I-05) and Decoded Passphrase (I-06).',
          sourceLevels: 'Trials I-05 & I-06',
          placeholder: 'e.g. 1101 & LUCID',
        },
      ],
    },
  },

  // =========================================================================
  // WING II — THE LOYALTY TRIALS (5 Main Levels · Nuanced Scenario Challenges)
  // =========================================================================
  {
    puzzleId: 'wing-2-level-1',
    wingId: 2,
    levelNumber: 1,
    code: 'II-01',
    title: 'The Unposted Confidence',
    subtitle: 'Quiet discretion when someone leaves a vulnerable truth exposed.',
    mechanic: 'scenario-branch',
    environmentTheme: 'candle-ledger',
    contentReadiness: 'published',
    architecturalCaption: 'Scriptorium Desk · Wing II, Trial 01',
    instructions:
      'Inspect the three items left around the desk before navigating both stages of this scenario. More than one thoughtful, trustworthy path is honored.',
    hotspots: [
      {
        id: 'ii01-draft',
        label: 'Unsealed Draft Note',
        xPct: 30,
        yPct: 54,
        objectType: 'letter',
        inspectTitle: 'Folded Private Draft',
        inspectSummary: 'Handwriting still damp—addressed to someone the writer trusts.',
        inspectDetail:
          '"An acquaintance stepped away briefly for tea, accidentally leaving a deeply personal letter half-open beside a public sign-in table as three guests approach the doorway."',
        evidenceTitle: 'Context: Exposed Vulnerability',
        evidenceExcerpt: 'Private note visible near incoming guests; writer is unaware.',
      },
      {
        id: 'ii01-footnote',
        label: 'Guestbook Footnote',
        xPct: 70,
        yPct: 48,
        objectType: 'plaque',
        inspectTitle: 'Sanctuary Reflection Note',
        inspectSummary: 'On trust in unguarded moments.',
        inspectDetail:
          '"Loyalty here is not a rigid test—it asks how we steward someone else’s dignity when curiosity or convenience is easiest."',
        evidenceTitle: 'Principle: Stewardship of Dignity',
        evidenceExcerpt: 'Protecting privacy without embarrassing the writer.',
      },
    ],
    hints: [
      'Notice the first priority when guests are about to arrive: prevent exposure without reading what wasn’t meant for your eyes.',
      'Afterwards, let the writer know privately and kindly rather than teasing or broadcasting that you saved it.',
      'Both discreetly tucking the letter into their satchel or calmly guarding the desk without glancing at the lines are principled choices.',
    ],
    completionReflection:
      'Trust often lives in small protective gestures that draw zero applause.',
    companionAnchor: {
      anchorId: 'wing2-level1-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'gentle',
    },
    scenarioConfig: {
      framingNote:
        'A reflection on discretion—never a score or verdict on character.',
      nuancePromise:
        'Multiple considerate ways of protecting privacy are accepted here.',
      stages: [
        {
          stageId: 'ii01-s1',
          prompt: 'Other guests are seconds away from the table. What is your immediate move?',
          options: [
            {
              id: 'fold-without-reading',
              label: 'Fold the letter face-down immediately without reading its lines, and slip an unmarked folio cover over it.',
              toneTag: 'Protective Discretion',
              reasoningFeedback: 'Shields their privacy first without satisfying idle curiosity.',
            },
            {
              id: 'stay-until-return',
              label: 'Remain beside the desk quietly with your notebook covering the page until they return.',
              toneTag: 'Quiet Guard',
              reasoningFeedback: 'Protects the exposed page calmly while avoiding handling private belongings unnecessarily.',
            },
            {
              id: 'skim-for-context',
              label: 'Skim the opening paragraph first so you know how urgent it is before covering it.',
              toneTag: 'Intrusive Curiosity',
              reasoningFeedback: 'Reading an uninvited private draft breaches trust even when motivated by curiosity or "helpfulness."',
            },
            {
              id: 'leave-it-be',
              label: 'Leave it untouched so you cannot be blamed for moving it, even though guests will walk past.',
              toneTag: 'Passive Exposure',
              reasoningFeedback: 'Detachment here leaves a friend’s private words needlessly exposed to strangers.',
            },
          ],
        },
        {
          stageId: 'ii01-s2',
          prompt: 'When they return alone a minute later, how do you handle the moment?',
          options: [
            {
              id: 'reassure-privately',
              label: 'Say quietly that you covered it before anyone walked up and did not read a word.',
              toneTag: 'Gentle Reassurance',
              reasoningFeedback: 'Removes any silent anxiety they might feel about who saw their draft.',
            },
            {
              id: 'hand-back-casually',
              label: 'Slide it discreetly back toward them with a brief nod so they never feel embarrassed or indebted.',
              toneTag: 'Low-Key Kindness',
              reasoningFeedback: 'Preserves ease and spares them self-consciousness while keeping their privacy whole.',
            },
            {
              id: 'joke-publicly',
              label: 'Laugh lightly so they relax: "Lucky I caught your secret before the whole room read it!"',
              toneTag: 'Discomforting Tease',
              reasoningFeedback: 'Even lighthearted teasing about a vulnerable document can heighten embarrassment.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-2-level-2',
    wingId: 2,
    levelNumber: 2,
    code: 'II-02',
    title: 'Two Versions of the Truth',
    subtitle: 'Balancing honest clarity with care when facts are tangled.',
    mechanic: 'scenario-branch',
    environmentTheme: 'dual-truth-hall',
    contentReadiness: 'published',
    architecturalCaption: 'Hall of Dual Mirrors · Wing II, Trial 02',
    instructions:
      'Inspect both written accounts and the quiet timeline before deciding how to speak honestly without distorting facts or needlessly wounding.',
    hotspots: [
      {
        id: 'ii02-account-a',
        label: 'Account A (Partner’s View)',
        xPct: 24,
        yPct: 45,
        objectType: 'letter',
        inspectTitle: 'Left Lectern Account',
        inspectSummary: 'Written with disappointment after a cancelled gathering.',
        inspectDetail:
          '"They stopped replying by evening and left the plan hanging. Now I wonder whether they even wanted to show up."',
        evidenceTitle: 'Account A: Hurt from Silence',
        evidenceExcerpt: 'Felt dismissed when replies went quiet.',
      },
      {
        id: 'ii02-account-b',
        label: 'Account B (Timeline Log)',
        xPct: 76,
        yPct: 45,
        objectType: 'plaque',
        inspectTitle: 'Right Lectern Timeline',
        inspectSummary: 'Shows the full context behind the delay.',
        inspectDetail:
          '"An unexpected family errand ran late with poor signal; they tried calling once at 9:10 PM, panicked over breaking their word, and froze instead of writing early."',
        evidenceTitle: 'Account B: Context Without Malice',
        evidenceExcerpt: 'Late errand + freeze/shame over breaking promise, not indifference.',
      },
    ],
    hints: [
      'Loyalty does not mean inventing excuses that erase real hurt, nor condemning someone without context.',
      'Honesty works best when it names what actually happened while separating mistake from ill intent.',
      'Encourage clear dialogue rather than taking sides through rumors or white lies.',
    ],
    completionReflection:
      'Truth delivered with steadiness rather than sharpness keeps both honesty and care alive.',
    companionAnchor: {
      anchorId: 'wing2-level2-hearth',
      recommendedCompanion: 'both',
      moodCue: 'attentive',
    },
    scenarioConfig: {
      framingNote: 'Honesty requires both accuracy and fairness.',
      nuancePromise: 'Both candid directness and gentle clarifying guidance succeed.',
      stages: [
        {
          stageId: 'ii02-s1',
          prompt:
            'Person A asks you plainly: "Did they just blow off our plans on purpose?" You saw both the errand and their hesitation to text late.',
          options: [
            {
              id: 'balanced-honest-context',
              label: 'Share honestly what you saw: the sudden errand held them up, and though they handled the late silence poorly, it wasn’t indifference.',
              toneTag: 'Grounded Candor',
              reasoningFeedback: 'Tells the full truth—validating the sting of silence without fabricating malice or covering up the misstep.',
            },
            {
              id: 'encourage-direct-talk',
              label: 'Be upfront that an unexpected delay derailed their evening, and suggest hearing their full side directly so nothing gets distorted secondhand.',
              toneTag: 'Respectful Clarity',
              reasoningFeedback: 'Stays truthful about facts you witnessed while letting the two people resolve the feelings directly.',
            },
            {
              id: 'fabricate-cover',
              label: 'Say their phone died completely all night so Person A stops being upset faster.',
              toneTag: 'Convenient Fabrication',
              reasoningFeedback: 'A well-meant falsehood breaks down as soon as details surface, eroding trust in you too.',
            },
            {
              id: 'amplify-blame',
              label: 'Agree that people always make time when they actually care, leaving out the errand.',
              toneTag: 'Unfair Omission',
              reasoningFeedback: 'Withholding known context distorts the truth into harsher accusation.',
            },
          ],
        },
        {
          stageId: 'ii02-s2',
          prompt: 'Later, the person who froze asks whether they should quietly act like nothing happened. What counsel fits honesty best?',
          options: [
            {
              id: 'own-the-silence',
              label: 'Suggest sending a brief honest apology owning the silence—explanation isn’t needed as an excuse, just reassurance.',
              toneTag: 'Accountable Honesty',
              reasoningFeedback: 'Clean ownership rebuilds reliability far faster than excuses or avoidance.',
            },
            {
              id: 'explain-calmly',
              label: 'Advise telling the plain truth about freezing when late, paired with asking how to handle last-minute changes better next time.',
              toneTag: 'Constructive Repair',
              reasoningFeedback: 'Combines truthful accountability with practical care for future reliability.',
            },
            {
              id: 'brush-over',
              label: 'Tell them to drop it unless brought up again so nobody feels awkward.',
              toneTag: 'Avoidance',
              reasoningFeedback: 'Silent avoidance leaves quiet doubts lingering beneath the surface.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-2-level-3',
    wingId: 2,
    levelNumber: 3,
    code: 'II-03',
    title: 'The Sealed Folio',
    subtitle: 'Holding boundaries when third parties ask with warm intentions.',
    mechanic: 'scenario-branch',
    environmentTheme: 'sealed-archive',
    contentReadiness: 'published',
    architecturalCaption: 'Vault of Private Boundaries · Wing II, Trial 03',
    instructions:
      'Examine the third-party request note and covenant plaque, then navigate how to honor a boundary kindly without disclosing private trust.',
    hotspots: [
      {
        id: 'ii03-request-note',
        label: 'Third-Party Note',
        xPct: 28,
        yPct: 48,
        objectType: 'letter',
        inspectTitle: 'Warmly Phrased Inquiry',
        inspectSummary: 'A mutual acquaintance asks for confidential details "out of care."',
        inspectDetail:
          '"You’re the only person they confide in—just tell me what’s upsetting them so I don’t accidentally say the wrong thing around them."',
        evidenceTitle: 'Pressure Masked as Concern',
        evidenceExcerpt: 'Good intentions do not transfer permission to disclose another’s confidence.',
      },
      {
        id: 'ii03-covenant',
        label: 'Boundary Covenant',
        xPct: 72,
        yPct: 46,
        objectType: 'plaque',
        inspectTitle: 'Folio Seal Engraving',
        inspectSummary: 'Carved across the locked cabinet door.',
        inspectDetail:
          '"A confidence belongs to the person who gave it. Care for a bystander may be answered with general courtesy, never another’s private story."',
        evidenceTitle: 'Principle: Consent Before Disclosure',
        evidenceExcerpt: 'Only the confiding person decides who knows.',
      },
    ],
    hints: [
      'Even genuine concern from a third party does not grant permission to share someone else’s private burden.',
      'You can help the acquaintance stay thoughtful without revealing *why* or disclosing details.',
      'If asking whether they want support, check with the confiding person privately first.',
    ],
    completionReflection:
      'Boundaries held without hostility protect both the confidence and the wider circle.',
    companionAnchor: {
      anchorId: 'wing2-level3-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'attentive',
    },
    scenarioConfig: {
      framingNote: 'Privacy boundaries are tested most often by kind curiosity, not hostility.',
      nuancePromise: 'Firm, warm boundary responses and consent-first check-ins are both valid.',
      stages: [
        {
          stageId: 'ii03-s1',
          prompt: 'How do you answer the acquaintance asking why your friend seemed quiet yesterday?',
          options: [
            {
              id: 'firm-gentle-boundary',
              label: '"That’s theirs to share if they want to—right now just keeping things relaxed and low-key around them will help most."',
              toneTag: 'Warm Boundary',
              reasoningFeedback: 'Protects the secret cleanly while giving the acquaintance practical kindness without disclosure.',
            },
            {
              id: 'redirect-without-hinting',
              label: '"I keep personal things private, but I appreciate that you care—I’m sure simple warmth is plenty."',
              toneTag: 'Clear Refusal',
              reasoningFeedback: 'Refuses disclosure clearly and respectfully without lecturing or leaking hints.',
            },
            {
              id: 'give-vague-hint',
              label: 'Share just the broad topic ("work stress, nothing major") without giving specifics so it feels safe.',
              toneTag: 'Partial Leak',
              reasoningFeedback: 'Even summarized hints invite speculation and step outside what was entrusted solely to you.',
            },
            {
              id: 'tell-in-confidence',
              label: 'Tell them the full context only after making them promise never to repeat it.',
              toneTag: 'Broken Chain',
              reasoningFeedback: 'Re-gifting a confidence—even with another promise—turns private trust into shared risk.',
            },
          ],
        },
        {
          stageId: 'ii03-s2',
          prompt: 'If you suspect your friend might genuinely benefit from that acquaintance’s help later, what is the right bridge?',
          options: [
            {
              id: 'ask-consent-first',
              label: 'Ask your friend privately whether they would ever want someone else looped in, leaving the decision 100% with them.',
              toneTag: 'Consent-Centered',
              reasoningFeedback: 'Keeps agency in their hands rather than arranging help behind their back.',
            },
            {
              id: 'let-friend-lead',
              label: 'Remind your friend casually that safe support exists whenever they want it, without naming who asked.',
              toneTag: 'Unpressured Care',
              reasoningFeedback: 'Offers warmth without creating social obligation or pressure.',
            },
            {
              id: 'arrange-surprise',
              label: 'Coordinate quietly with the acquaintance anyway so your friend feels cared for automatically.',
              toneTag: 'Uninvited Intervention',
              reasoningFeedback: 'Bypassing consent undermines trust even when the motive is care.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-2-level-4',
    wingId: 2,
    levelNumber: 4,
    code: 'II-04',
    title: 'When Nobody Is Watching',
    subtitle: 'Reliability in unmonitored promises and honest renegotiation.',
    mechanic: 'scenario-branch',
    environmentTheme: 'dusk-courtyard',
    contentReadiness: 'published',
    architecturalCaption: 'Silent Courtyard of Lamps · Wing II, Trial 04',
    instructions:
      'Inspect the unattended promise ledger and dusk lantern before choosing how reliability holds when nobody is checking.',
    hotspots: [
      {
        id: 'ii04-promise-slip',
        label: 'Unrecorded Promise Note',
        xPct: 32,
        yPct: 58,
        objectType: 'letter',
        inspectTitle: 'The Unobserved Task',
        inspectSummary: 'A small errand you offered to handle while someone is away.',
        inspectDetail:
          '"Late rain makes the detour inconvenient. No logbook or witness would ever reveal whether you skipped it today."',
        evidenceTitle: 'Test of Unwatched Word',
        evidenceExcerpt: 'No external penalty exists; only personal reliability.',
      },
      {
        id: 'ii04-lantern',
        label: 'Courtyard Lantern',
        xPct: 70,
        yPct: 38,
        objectType: 'lantern',
        inspectTitle: 'Lantern Inscription',
        inspectSummary: 'Engraved into the bronze base.',
        inspectDetail:
          '"Reliability means either keeping the word silently or speaking up early enough for the other person to adjust—never pretending it was done."',
        evidenceTitle: 'Honest Reliability Rule',
        evidenceExcerpt: 'Follow through silently OR renegotiate openly before it matters.',
      },
    ],
    hints: [
      'True reliability isn’t perfection; if an obstacle genuinely prevents follow-through, transparent notice beforehand beats silent failure.',
      'When it is simply inconvenient rather than impossible, honoring the word quietly preserves deep trust.',
      'Never quietly assume someone won’t notice or care.',
    ],
    completionReflection:
      'Unseen steadiness is what makes spoken promises restful.',
    companionAnchor: {
      anchorId: 'wing2-level4-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'observant',
    },
    scenarioConfig: {
      framingNote: 'Explores reliability without rigidity or guilt.',
      nuancePromise: 'Honors both quiet follow-through and proactive transparent renegotiation.',
      stages: [
        {
          stageId: 'ii04-s1',
          prompt:
            'It is raining, you are tired, and nobody could verify whether you completed the small favor you promised before tonight. What guides your choice?',
          options: [
            {
              id: 'honor-quietly',
              label: 'Go ahead and keep the promise properly without making a show of the inconvenience.',
              toneTag: 'Quiet Dependability',
              reasoningFeedback: 'Keeping your word silently when inconvenient makes your yes genuinely trustworthy.',
            },
            {
              id: 'renegotiate-early',
              label: 'If a genuine limit truly blocks you, message upfront before the deadline with an honest timeframe or backup instead of letting it drop silently.',
              toneTag: 'Transparent Renegotiation',
              reasoningFeedback: 'Honest early communication respects their plans even when circumstances shift.',
            },
            {
              id: 'skip-quietly',
              label: 'Skip it and handle it tomorrow instead—nobody will notice a one-day quiet delay.',
              toneTag: 'Silent Drift',
              reasoningFeedback: 'Altering an agreement unilaterally without telling the person undermines reliability.',
            },
          ],
        },
        {
          stageId: 'ii04-s2',
          prompt:
            'If you actually did forget a small promise earlier and realize it before they find out, what preserves trust?',
          options: [
            {
              id: 'admit-and-fix',
              label: 'Tell them promptly yourself, fix what you still can, and don’t wait for them to discover it.',
              toneTag: 'Proactive Accountability',
              reasoningFeedback: 'Volunteering mistakes early proves reliability does not depend on surveillance.',
            },
            {
              id: 'hide-slip',
              label: 'Hope it slides unnoticed and only explain if they ask later.',
              toneTag: 'Concealment',
              reasoningFeedback: 'Waiting to be caught turns an ordinary human slip into a trust fracture.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-2-level-5',
    wingId: 2,
    levelNumber: 5,
    code: 'II-05',
    title: 'The Unbroken Anchor',
    subtitle: 'Uniting trust, honesty, privacy, and reliability under pressure.',
    mechanic: 'scenario-branch',
    environmentTheme: 'anchor-pier',
    contentReadiness: 'published',
    architecturalCaption: 'Stone Pier of the Capstan · Wing II, Finale (II-05)',
    instructions:
      'Review the intertwined dilemma on the pier capstan and resolve all three moments with integrated integrity to forge the Seal of Quiet Trust.',
    hotspots: [
      {
        id: 'ii05-capstan',
        label: 'Four-Chain Capstan',
        xPct: 50,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'The Intertwined Situation',
        inspectSummary: 'Three threads pulling at once.',
        inspectDetail:
          '"In a tight circle, a rumor starts circulating about a trusted person’s private struggle. Others expect you to weigh in since you know them best."',
        evidenceTitle: 'Dilemma: Public Noise vs Private Trust',
        evidenceExcerpt: 'Protect privacy, correct falsehood honestly, and stay steady beside them.',
      },
      {
        id: 'ii05-lantern-log',
        label: 'Harbor Signal Log',
        xPct: 78,
        yPct: 38,
        objectType: 'lantern',
        inspectTitle: 'Principle Synthesis',
        inspectSummary: 'All four Wing II lessons carved together.',
        inspectDetail:
          '"Defend dignity without leaking private details, speak plainly when present, and follow through privately afterward."',
        evidenceTitle: 'Four-Thread Synthesis',
        evidenceExcerpt: 'Discretion + Honesty + Boundaries + Dependability',
      },
    ],
    hints: [
      'Stage 1: Interrupt unfair rumors clearly without trading confidential facts to "prove" your defense.',
      'Stage 2: Let your friend know honestly what surfaced without dramatizing or blaming them.',
      'Stage 3: Stand steadily by whatever quiet agreement you make together afterward.',
    ],
    completionReflection:
      'All four iron chains tauten onto the bronze capstan. The Seal of Quiet Trust is forged.',
    companionAnchor: {
      anchorId: 'wing2-level5-hearth',
      recommendedCompanion: 'both',
      moodCue: 'gentle',
    },
    scenarioConfig: {
      framingNote: 'Final synthesis of Wing II principles without pressure or preachiness.',
      nuancePromise: 'Honors poised, realistic ways of navigating social friction cleanly.',
      stages: [
        {
          stageId: 'ii05-s1',
          prompt:
            'In the group conversation, someone shares an unfair assumption about your trusted friend’s private life and looks at you to confirm.',
          options: [
            {
              id: 'stop-rumor-keep-vault',
              label: '"That story isn’t accurate, and their private matters aren’t something for us to dissect here."',
              toneTag: 'Clear Defense & Boundary',
              reasoningFeedback: 'Directly stops misinformation while refusing to trade private facts as currency.',
            },
            {
              id: 'redirect-firmly',
              label: '"I know that’s not the truth of it—let’s leave their personal space out of this conversation."',
              toneTag: 'Steady Redirection',
              reasoningFeedback: 'Protects their name and sets a clear boundary cleanly.',
            },
            {
              id: 'debunk-with-secret',
              label: 'Explain the real private story in detail just to shut down the harsh rumor permanently.',
              toneTag: 'Over-Disclosure',
              reasoningFeedback: 'Defending someone by exposing their confidence still violates their boundary.',
            },
          ],
        },
        {
          stageId: 'ii05-s2',
          prompt: 'When you check in with your friend privately afterward, how do you frame it?',
          options: [
            {
              id: 'calm-transparent-heads-up',
              label: 'Give them a calm, honest heads-up that inaccurate chatter came up and you shut it down without sharing anything private.',
              toneTag: 'Honest Reassurance',
              reasoningFeedback: 'Respects their right to know what affects them while keeping panic and blame out.',
            },
            {
              id: 'offer-presence-choice',
              label: 'Tell them plainly what was said, ask how they want it handled if it recurs, and respect their preference.',
              toneTag: 'Respectful Partnership',
              reasoningFeedback: 'Centers their agency while being fully transparent.',
            },
            {
              id: 'withhold-everything',
              label: 'Hide that anyone spoke about them so you look calm and avoid awkwardness.',
              toneTag: 'Unhelpful Secrecy',
              reasoningFeedback: 'Keeping them blind to misinformation circulating in their circle leaves them unprepared.',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // WING III — THE EMOTIONAL INTELLIGENCE TRIALS (5 Main Levels)
  // =========================================================================
  {
    puzzleId: 'wing-3-level-1',
    wingId: 3,
    levelNumber: 1,
    code: 'III-01',
    title: 'Beneath the Quiet Surface',
    subtitle: 'Reading emotional subtext beneath guarded brevity.',
    mechanic: 'scenario-branch',
    environmentTheme: 'mist-parlor',
    contentReadiness: 'published',
    architecturalCaption: 'Pale Rose & Mist Parlor · Wing III, Trial 01',
    instructions:
      'Inspect the cooling teacup, unsent drafts, and late-night timestamp to hear what sits beneath a brief reply, then choose an attuned response.',
    hotspots: [
      {
        id: 'iii01-teacup',
        label: 'Untouched Teacup',
        xPct: 26,
        yPct: 58,
        objectType: 'relic',
        inspectTitle: 'The Cooling Porcelain Cup',
        inspectSummary: 'Steeped an hour ago, never sipped.',
        inspectDetail:
          '"Two unread invitations sit nearby alongside three crossed-out replies that read: ‘Don’t want to drag the mood down…’"',
        evidenceTitle: 'Cue: Guilt Over Burdening',
        evidenceExcerpt: 'They erased longer replies to avoid feeling like a burden.',
      },
      {
        id: 'iii01-message',
        label: 'Sent Two-Line Note',
        xPct: 72,
        yPct: 44,
        objectType: 'letter',
        inspectTitle: 'The Message They Actually Sent',
        inspectSummary: 'Sent at 1:12 AM after long silence.',
        inspectDetail:
          '"‘Hey, all fine on my end—just a heavy week, talk another time.’"',
        evidenceTitle: 'Surface vs Undercurrent',
        evidenceExcerpt: '"All fine" masks depletion and worry about troubling you.',
      },
    ],
    hints: [
      'Notice the crossed-out drafts: this brevity comes from tiredness and not wanting to weigh on you—not cold anger.',
      'An attuned reply lowers pressure ("no need to explain or stay up") while leaving the door genuinely warm.',
      'Avoid forcing a confession right away or snapping at the brevity.',
    ],
    completionReflection:
      'Attunement notices the weight behind short words without interrogating them.',
    companionAnchor: {
      anchorId: 'wing3-level1-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'gentle',
    },
    scenarioConfig: {
      framingNote: 'Emotional awareness listens for the unsaid without assuming mind-reading certainty.',
      nuancePromise: 'Multiple warm, low-pressure responses satisfy this trial.',
      stages: [
        {
          stageId: 'iii01-s1',
          prompt: 'Reading the parlor cues together, what emotional undercurrent is most likely present?',
          options: [
            {
              id: 'depleted-protective',
              label: 'Mental exhaustion paired with reluctance to burden you late at night.',
              toneTag: 'Empathic Recognition',
              reasoningFeedback: 'Connects the untouched cup, late timestamp, and crossed-out fear of dragging the mood down.',
            },
            {
              id: 'quiet-overwhelm',
              label: 'Emotional overload where explaining everything feels harder than saying "all fine."',
              toneTag: 'Nuanced Awareness',
              reasoningFeedback: 'Recognizes how exhaustion often makes vulnerability feel too costly in the moment.',
            },
            {
              id: 'hostile-withdrawal',
              label: 'Quiet resentment intended to punish you with cold distance.',
              toneTag: 'Defensive Misread',
              reasoningFeedback: 'The erased drafts show care not to worry you, not anger toward you.',
            },
          ],
        },
        {
          stageId: 'iii01-s2',
          prompt: 'Which reply gives genuine comfort without pressuring an immediate explanation?',
          options: [
            {
              id: 'low-pressure-warmth',
              label: '"No rush to explain a thing tonight—rest up, and whenever you feel up to company (even quiet ones), I’m right here."',
              toneTag: 'Spacious Presence',
              reasoningFeedback: 'Takes away performance pressure while reassuring them they aren’t a burden.',
            },
            {
              id: 'gentle-check-door-open',
              label: '"Sounds like you’ve been carrying a lot this week. Take your breather—ping me whenever, or not until the weekend."',
              toneTag: 'Attuned Care',
              reasoningFeedback: 'Validates their tiredness and leaves room at their pace.',
            },
            {
              id: 'push-for-truth',
              label: '"I can tell you’re not fine. Don’t shut me out—tell me what happened right now."',
              toneTag: 'High-Pressure Probing',
              reasoningFeedback: 'Demand for immediate disclosure adds strain when someone is already running on empty.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-3-level-2',
    wingId: 3,
    levelNumber: 2,
    code: 'III-02',
    title: 'Through Another Lens',
    subtitle: 'Holding two valid perspectives simultaneously without picking a villain.',
    mechanic: 'scenario-branch',
    environmentTheme: 'prism-observatory',
    contentReadiness: 'published',
    architecturalCaption: 'Split-Prism Observatory · Wing III, Trial 02',
    instructions:
      'Switch between both viewing lenses inside the scenario to uncover how each person felt the same exchange, then craft a bridging response.',
    hotspots: [
      {
        id: 'iii02-rose-lens',
        label: 'Rose Lens (Speaker)',
        xPct: 24,
        yPct: 46,
        objectType: 'lens',
        inspectTitle: 'Lens I · The One Sharing News',
        inspectSummary: 'Entered anxious, hoping just to feel heard first.',
        inspectDetail:
          '"When I shared my dilemma, they jumped straight into three rapid-fire fixes. It felt like my stress was just a checklist item to clear quickly."',
        evidenceTitle: 'Perspective A: Need to Be Heard',
        evidenceExcerpt: 'Rapid solutions landed as impatience rather than presence.',
      },
      {
        id: 'iii02-cyan-lens',
        label: 'Cyan Lens (Listener)',
        xPct: 76,
        yPct: 46,
        objectType: 'lens',
        inspectTitle: 'Lens II · The Problem-Solver',
        inspectSummary: 'Felt helpless seeing someone stressed and tried to ease the load fast.',
        inspectDetail:
          '"Seeing them overwhelmed made my chest tighten—I rushed to find practical answers because I wanted to lift the weight off them immediately."',
        evidenceTitle: 'Perspective B: Care Expressed as Fixing',
        evidenceExcerpt: 'Solutions came from anxious care, not coldness.',
      },
    ],
    hints: [
      'Notice neither person acted out of malice: one sought emotional presence, the other offered practical rescue out of care.',
      'A bridging statement validates *both* the hurt/unheard feeling AND the caring intention before negotiating how to listen next time.',
      'Avoid blaming either one as "too sensitive" or "uncaring."',
    ],
    completionReflection:
      'When both lenses line up, defense softens into mutual understanding.',
    companionAnchor: {
      anchorId: 'wing3-level2-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
    scenarioConfig: {
      framingNote: 'Perspective-taking bridges mismatched love/support languages without invalidating feelings.',
      nuancePromise: 'Any response validating both experiences thoughtfully is honored.',
      stages: [
        {
          stageId: 'iii02-s1',
          prompt: 'Toggle both lenses below, then choose the reflection that honors both experiences accurately.',
          perspectives: [
            {
              lensId: 'speaker',
              speakerLabel: 'Speaker Lens',
              stance: 'Felt brushed past',
              innerThought: '"I hadn’t even finished breathing before the fix-it checklist started."',
            },
            {
              lensId: 'listener',
              speakerLabel: 'Listener Lens',
              stance: 'Wanted to relieve pain fast',
              innerThought: '"I hated seeing them stressed and panicked into trying to solve it right away."',
            },
          ],
          options: [
            {
              id: 'hold-both-realities',
              label: 'Both are real: hurried advice felt lonely when empathy was needed, AND the advice came from wanting to help, not indifference.',
              toneTag: 'Dual Validation',
              reasoningFeedback: 'Holds both emotional truth and benign intent side by side without dismissing either.',
            },
            {
              id: 'ask-mode-mismatch',
              label: 'It was a care-language mismatch—one reached for presence, the other reached for tools out of protective urgency.',
              toneTag: 'Compassionate Reframe',
              reasoningFeedback: 'Names the communication gap cleanly instead of assigning fault.',
            },
            {
              id: 'side-purely-fixer',
              label: 'The listener was obviously trying to help, so the speaker shouldn’t take advice so personally.',
              toneTag: 'Dismisses Impact',
              reasoningFeedback: 'Good intention does not erase real emotional impact.',
            },
          ],
        },
        {
          stageId: 'iii02-s2',
          prompt: 'What simple habit helps two people avoid repeating that mismatch?',
          options: [
            {
              id: 'ask-listen-or-solve',
              label: 'Pause and ask kindly early on: "Do you just want me to listen right now, or brainstorm together?"',
              toneTag: 'Attuned Check-In',
              reasoningFeedback: 'One warm sentence aligns expectations immediately.',
            },
            {
              id: 'acknowledge-before-ideas',
              label: 'Echo back how heavy it sounds first before asking if practical ideas would be welcome.',
              toneTag: 'Validation First',
              reasoningFeedback: 'Grounds the emotional connection so any ideas later feel collaborative.',
            },
            {
              id: 'stop-giving-help',
              label: 'Never offer practical suggestions again—just nod silently.',
              toneTag: 'Over-Correction',
              reasoningFeedback: 'Shared problem-solving is valuable once timing and consent match.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-3-level-3',
    wingId: 3,
    levelNumber: 3,
    code: 'III-03',
    title: 'The Words Between',
    subtitle: 'Dialogue reconstruction after an unintended sting.',
    mechanic: 'scenario-branch',
    environmentTheme: 'calligraphy-loom',
    contentReadiness: 'published',
    architecturalCaption: 'Calligraphy Loom & Archway · Wing III, Trial 03',
    instructions:
      'Inspect the woven dialogue threads and reconstruct a repair conversation where defensive explanation yields to genuine listening.',
    hotspots: [
      {
        id: 'iii03-thread-broken',
        label: 'Frayed Silk Thread',
        xPct: 30,
        yPct: 48,
        objectType: 'letter',
        inspectTitle: 'Where the Conversation Jammed',
        inspectSummary: 'Someone said a rushed comment hurt them; the reply started with self-defense.',
        inspectDetail:
          '"When someone hears ‘I didn’t mean it like that, you’re overreacting,’ their hurt doubles—now they are fighting to prove their feeling even exists."',
        evidenceTitle: 'Repair Sequence Clue',
        evidenceExcerpt: 'Acknowledge feeling -> Share clarity softly -> Ask forward.',
      },
      {
        id: 'iii03-loom-rule',
        label: 'Loom Weaver Tag',
        xPct: 72,
        yPct: 54,
        objectType: 'plaque',
        inspectTitle: 'Calligraphy Order',
        inspectSummary: 'Weave warmth before rationale.',
        inspectDetail:
          '"Intent explains *why* a mistake happened; acknowledgment repairs *how* it landed."',
        evidenceTitle: 'Intent vs Impact',
        evidenceExcerpt: 'Validate landing before clarifying context.',
      },
    ],
    hints: [
      'In Turn 1, resist opening with "But what I meant was..." — start by noticing how the words landed.',
      'In Turn 2, once they feel heard, you can share context briefly without erasing their hurt.',
      'Multiple gentle phrasings work across both turns.',
    ],
    completionReflection:
      'When defensiveness steps back, two people face the misunderstanding together.',
    companionAnchor: {
      anchorId: 'wing3-level3-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'gentle',
    },
    scenarioConfig: {
      framingNote: 'Reconstructs a healthy emotional repair sequence.',
      nuancePromise: 'Honors distinct empathetic styles rather than forcing one robotic script.',
      stages: [
        {
          stageId: 'iii03-s1',
          prompt: 'Turn 1: They tell you an offhand remark earlier stung more than you realized. How do you open?',
          options: [
            {
              id: 'acknowledge-impact',
              label: '"I’m really glad you told me—hearing that back, I can see why that landed sharply, and I’m sorry I hurt you."',
              toneTag: 'Clean Acknowledgment',
              reasoningFeedback: 'Leads with openness and care instead of defending ego first.',
            },
            {
              id: 'curious-empathy',
              label: '"Thank you for being honest with me instead of holding it in. That wasn’t fair to you—how did it land on your side?"',
              toneTag: 'Inviting Dialogue',
              reasoningFeedback: 'Values their candor and creates space to understand before reacting.',
            },
            {
              id: 'instant-defense',
              label: '"I honestly didn’t mean anything negative at all—you know me better than to take it that way."',
              toneTag: 'Defensive Shielding',
              reasoningFeedback: 'Putting burden on the hurt person to trust your intent blocks repair.',
            },
          ],
        },
        {
          stageId: 'iii03-s2',
          prompt: 'Turn 2: Once they feel genuinely heard, how do you close the loop constructively?',
          options: [
            {
              id: 'reassure-and-step',
              label: '"I care too much to leave you guessing—next time I’ll slow down and speak clearer. Are we feeling okay?"',
              toneTag: 'Warm Closure',
              reasoningFeedback: 'Commits to better care and checks emotional safety.',
            },
            {
              id: 'gentle-clarify-no-excuse',
              label: '"Zero excuse for the phrasing; my head was elsewhere, not annoyed with you at all. Thank you for telling me straight."',
              toneTag: 'Calm Clarity',
              reasoningFeedback: 'Clarifies without minimizing the apology.',
            },
            {
              id: 'scorekeep',
              label: '"Fine, I’ll watch every word around you from now on."',
              toneTag: 'Resentful Retreat',
              reasoningFeedback: 'Guilt-edged withdrawal shuts down future honesty.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-3-level-4',
    wingId: 3,
    levelNumber: 4,
    code: 'III-04',
    title: 'Reading the Room',
    subtitle: 'Contextual timing, social awareness, and quiet supportive presence.',
    mechanic: 'scenario-branch',
    environmentTheme: 'balcony-alcove',
    contentReadiness: 'published',
    architecturalCaption: 'Lantern Balcony Alcove · Wing III, Trial 04',
    instructions:
      'Inspect the social cues around the crowded balcony before deciding how and when to step in.',
    hotspots: [
      {
        id: 'iii04-balcony-guest',
        label: 'Balcony Silhouette',
        xPct: 26,
        yPct: 44,
        objectType: 'lantern',
        inspectTitle: 'Quiet Departure From the Crowd',
        inspectSummary: 'One guest slips quietly outside for air right after an overwhelming group toast.',
        inspectDetail:
          '"They look relieved for a pocket of quiet air, shoulders dropping—yet someone inside asks everyone to gather loudly for a second spotlight toast."',
        evidenceTitle: 'Non-Verbal Social Cue',
        evidenceExcerpt: 'Needed sensory decompression away from spotlight attention.',
      },
      {
        id: 'iii04-host-cue',
        label: 'Harried Host Note',
        xPct: 74,
        yPct: 50,
        objectType: 'relic',
        inspectTitle: 'The Host’s Side',
        inspectSummary: 'The host genuinely meant well but missed the quiet exit.',
        inspectDetail:
          '"Bringing attention straight onto them in front of ten people would put them back on stage when they specifically stepped away to breathe."',
        evidenceTitle: 'Timing & Setting Cue',
        evidenceExcerpt: 'Private gentleness beats public rescue or spotlighting.',
      },
    ],
    hints: [
      'Recognize why they stepped outside: public attention right now is the opposite of relief.',
      'Step out quietly or run gentle cover inside ("let’s hold a few minutes before another toast") without making a spectacle.',
      'Giving an easy exit ("no need to rush back inside") respects their pace.',
    ],
    completionReflection:
      'Situational empathy protects quiet breathing room without shaming anyone inside.',
    companionAnchor: {
      anchorId: 'wing3-level4-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
    scenarioConfig: {
      framingNote: 'Situational empathy aligns timing, setting, and social dignity.',
      nuancePromise: 'Honors both quiet balcony companionship and graceful social buffering.',
      stages: [
        {
          stageId: 'iii04-s1',
          prompt:
            'You notice the guest slip onto the balcony just as the room prepares to call them back into the center circle. What reads the room best?',
          options: [
            {
              id: 'quiet-cover-and-air',
              label: 'Lightly suggest to the group to keep chatting naturally first, then step out with water and zero interrogation.',
              toneTag: 'Tactful Buffer',
              reasoningFeedback: 'Shields them from sudden spotlight without drawing attention to their exit.',
            },
            {
              id: 'calm-companionship',
              label: 'Step onto the balcony quietly, sit beside them for a moment without forcing talk, and match their calm pace.',
              toneTag: 'Unrushed Presence',
              reasoningFeedback: 'Offers safe company while honoring their need for quiet air.',
            },
            {
              id: 'call-them-back',
              label: 'Call out toward the balcony so they don’t feel left out of the celebratory toast.',
              toneTag: 'Spotlight Strain',
              reasoningFeedback: 'Draws public eyes directly onto someone seeking quiet recovery.',
            },
          ],
        },
        {
          stageId: 'iii04-s2',
          prompt: 'Out on the balcony, what phrasing honors both comfort and freedom?',
          options: [
            {
              id: 'zero-demand-offer',
              label: '"Loud in there, isn’t it? Stay out here as long as you like—happy just to sit or head back in whenever suits."',
              toneTag: 'Zero-Demand Ease',
              reasoningFeedback: 'Normalizes needing air without turning it into an emotional diagnostic.',
            },
            {
              id: 'gentle-practical-care',
              label: '"Brought you some cold water—zero rush inside, I’ll grab your coat whenever you feel ready to slip out."',
              toneTag: 'Practical Gentleness',
              reasoningFeedback: 'Tangible, unpressured care respects autonomy completely.',
            },
            {
              id: 'public-diag',
              label: '"Wait—everyone inside noticed you left. Are you having a panic attack? Tell me what triggered you."',
              toneTag: 'Alarms & Pressure',
              reasoningFeedback: 'Heightening alarm ("everyone noticed") adds anxiety rather than relief.',
            },
          ],
        },
      ],
    },
  },
  {
    puzzleId: 'wing-3-level-5',
    wingId: 3,
    levelNumber: 5,
    code: 'III-05',
    title: 'The Balanced Heart',
    subtitle: 'Compassion that honors both another’s pain and your honest capacity.',
    mechanic: 'scenario-branch',
    environmentTheme: 'pendulum-gallery',
    contentReadiness: 'published',
    architecturalCaption: 'Crystal Pendulum Gallery · Wing III, Finale (III-05)',
    instructions:
      'Inspect the twin pans of the crystal pendulum—Care for Another and Honest Capacity—then navigate a nuanced dilemma requiring both.',
    hotspots: [
      {
        id: 'iii05-pan-care',
        label: 'Care-for-Another Pan',
        xPct: 26,
        yPct: 48,
        objectType: 'relic',
        inspectTitle: 'Left Pan · Empathy',
        inspectSummary: 'Someone close asks for three hours of urgent late-night conversation.',
        inspectDetail:
          '"They are genuinely hurting tonight and turn to you as a trusted voice—not to manipulate, simply overwhelmed."',
        evidenceTitle: 'Real Need',
        evidenceExcerpt: 'Genuine distress deserves warmth, presence, and clear reassurance.',
      },
      {
        id: 'iii05-pan-capacity',
        label: 'Honest-Capacity Pan',
        xPct: 74,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Right Pan · Sustainability',
        inspectSummary: 'You have an exhausting early responsibility tomorrow and are already spent.',
        inspectDetail:
          '"Overpromising beyond real stamina either breeds hidden resentment or leaves you burned out tomorrow. Caring limits spoken gently keep warmth real."',
        evidenceTitle: 'Balanced Compassion',
        evidenceExcerpt: 'Focused present window now + concrete morning anchor tomorrow.',
      },
    ],
    hints: [
      'True empathy does not force self-erasure, and healthy boundaries do not require cold rejection.',
      'Combine immediate focused care (e.g., 25–30 unhurried minutes tonight) with an explicit follow-up time tomorrow.',
      'Speak clearly without blaming them for needing support.',
    ],
    completionReflection:
      'The crystal pendulum steadies along the center axis. The Seal of Listening Glass awakens.',
    companionAnchor: {
      anchorId: 'wing3-level5-hearth',
      recommendedCompanion: 'both',
      moodCue: 'gentle',
    },
    scenarioConfig: {
      framingNote: 'Empathy endures longest when paired with truthful personal stewardship.',
      nuancePromise: 'Honors distinct healthy ways to hold warmth alongside real limits.',
      stages: [
        {
          stageId: 'iii05-s1',
          prompt:
            'It is 11:30 PM. You have an essential early morning, yet someone dear is hurting and wants to talk at length right now.',
          options: [
            {
              id: 'bounded-warm-anchor',
              label: '"I care deeply about what you’re carrying. I have a solid, focused 30 minutes for you right now before sleep—and let’s pick back up at 5 PM tomorrow so I’m fully present."',
              toneTag: 'Warmth + Clear Limit',
              reasoningFeedback: 'Offers undivided empathy tonight AND protects real sustainability with a concrete promise tomorrow.',
            },
            {
              id: 'calm-bridge-next-day',
              label: '"I want to hear all of this properly without half-sleeping on you—can I hear the heart of it for 15 minutes now and meet tomorrow evening with a fresh mind?"',
              toneTag: 'Honest Presence',
              reasoningFeedback: 'Frames the limit around giving them genuine quality presence rather than rejection.',
            },
            {
              id: 'push-past-empty',
              label: 'Say nothing about your fatigue and force yourself awake until 3 AM even though you will resent tomorrow.',
              toneTag: 'Unsustainable Self-Erasure',
              reasoningFeedback: 'Martyrdom erodes patience and honesty over time.',
            },
            {
              id: 'abrupt-shutoff',
              label: '"It’s way too late—please don’t bring heavy stuff up right before bed."',
              toneTag: 'Sharp Dismissal',
              reasoningFeedback: 'Scolding someone for reaching out adds shame onto their existing pain.',
            },
          ],
        },
        {
          stageId: 'iii05-s2',
          prompt: 'If they worry aloud: "Sorry—I shouldn’t have bothered you so late," what completes the balanced response?',
          options: [
            {
              id: 'reassure-and-keep-limit',
              label: '"You never bother me by reaching out. Having an honest bedtime just keeps me strong enough to actually show up for you."',
              toneTag: 'Reassuring Integrity',
              reasoningFeedback: 'Disarms guilt cleanly while keeping the healthy boundary intact.',
            },
            {
              id: 'affirm-value-and-sleep',
              label: '"I’m really glad you texted instead of sitting alone with it—get some rest too, and I’ll check in right after morning."',
              toneTag: 'Steady Follow-Through',
              reasoningFeedback: 'Validates connection and models restful boundaries.',
            },
          ],
        },
      ],
    },
  },

  // =========================================================================
  // WING IV — THE IRFAN TRIALS (5 Chapters × 20 Typed Questions = 100 Marks)
  // SECURITY: Zero questions, reference answers, or rubrics exist in shared/.
  // All examination content and evaluation live strictly on the backend.
  // =========================================================================
  {
    puzzleId: 'wing-4-level-1',
    wingId: 4,
    levelNumber: 1,
    code: 'IV-01',
    title: 'The Past',
    subtitle: 'Chapter I · 20 typed questions · No hints · 100/100 required across all five chapters.',
    mechanic: 'irfan-exam',
    environmentTheme: 'irfan-parlor',
    contentReadiness: 'published',
    architecturalCaption: 'Chapter I — The Past · Wing IV, Trial 01',
    instructions:
      'Answer all 20 questions manually in your own words. No choices, no hints, and no individual marks will be revealed. Complete all five chapters to receive your final percentage.',
    hotspots: [],
    hints: ['', '', ''],
    completionReflection: 'All five chapters evaluated at 100/100. The Architect recognises you.',
    companionAnchor: {
      anchorId: 'wing4-level1-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'attentive',
    },
  },
  {
    puzzleId: 'wing-4-level-2',
    wingId: 4,
    levelNumber: 2,
    code: 'IV-02',
    title: 'The Making',
    subtitle: 'Chapter II · 20 typed questions · No hints · 100/100 required across all five chapters.',
    mechanic: 'irfan-exam',
    environmentTheme: 'irfan-scales',
    contentReadiness: 'published',
    architecturalCaption: 'Chapter II — The Making · Wing IV, Trial 02',
    instructions:
      'Answer all 20 questions manually in your own words. No choices, no hints, and no individual marks will be revealed. Complete all five chapters to receive your final percentage.',
    hotspots: [],
    hints: ['', '', ''],
    completionReflection: 'All five chapters evaluated at 100/100. The Architect recognises you.',
    companionAnchor: {
      anchorId: 'wing4-level2-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
  },
  {
    puzzleId: 'wing-4-level-3',
    wingId: 4,
    levelNumber: 3,
    code: 'IV-03',
    title: 'The Person',
    subtitle: 'Chapter III · 20 typed questions · No hints · 100/100 required across all five chapters.',
    mechanic: 'irfan-exam',
    environmentTheme: 'irfan-nocturne',
    contentReadiness: 'published',
    architecturalCaption: 'Chapter III — The Person · Wing IV, Trial 03',
    instructions:
      'Answer all 20 questions manually in your own words. No choices, no hints, and no individual marks will be revealed. Complete all five chapters to receive your final percentage.',
    hotspots: [],
    hints: ['', '', ''],
    completionReflection: 'All five chapters evaluated at 100/100. The Architect recognises you.',
    companionAnchor: {
      anchorId: 'wing4-level3-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'analytical',
    },
  },
  {
    puzzleId: 'wing-4-level-4',
    wingId: 4,
    levelNumber: 4,
    code: 'IV-04',
    title: 'The Ambition',
    subtitle: 'Chapter IV · 20 typed questions · No hints · 100/100 required across all five chapters.',
    mechanic: 'irfan-exam',
    environmentTheme: 'irfan-curio',
    contentReadiness: 'published',
    architecturalCaption: 'Chapter IV — The Ambition · Wing IV, Trial 04',
    instructions:
      'Answer all 20 questions manually in your own words. No choices, no hints, and no individual marks will be revealed. Complete all five chapters to receive your final percentage.',
    hotspots: [],
    hints: ['', '', ''],
    completionReflection: 'All five chapters evaluated at 100/100. The Architect recognises you.',
    companionAnchor: {
      anchorId: 'wing4-level4-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
  },
  {
    puzzleId: 'wing-4-level-5',
    wingId: 4,
    levelNumber: 5,
    code: 'IV-05',
    title: 'The Future',
    subtitle: 'Chapter V · 20 typed questions · No hints · 100/100 required across all five chapters.',
    mechanic: 'irfan-exam',
    environmentTheme: 'irfan-ledger',
    contentReadiness: 'published',
    architecturalCaption: 'Chapter V — The Future · Wing IV, Finale (IV-05)',
    instructions:
      'Answer all 20 questions manually in your own words. No choices, no hints, and no individual marks will be revealed. Complete all five chapters to receive your final percentage.',
    hotspots: [],
    hints: ['', '', ''],
    completionReflection: 'All five chapters evaluated at 100/100. The Architect recognises you.',
    companionAnchor: {
      anchorId: 'wing4-level5-hearth',
      recommendedCompanion: 'both',
      moodCue: 'attentive',
    },
  },

  // =========================================================================
  // WING V — THE CHRONICLE OF US (7 Main Levels · Server-Locked Until 4 Seals)
  // V-01..V-04, V-06, V-07: Structural environments & mechanisms (awaiting_owner_content).
  // V-05: Preserves original approved Witnesses Material verbatim + Chronicle extensions.
  // ZERO invented personal memories, quotes, dates, or canonical answers!
  // =========================================================================
  {
    puzzleId: 'wing-5-level-1',
    wingId: 5,
    levelNumber: 1,
    code: 'V-01',
    title: 'Six Hours in the Dark',
    subtitle: 'The Midnight Conversation Archive — extended conversation fragments & annotations.',
    mechanic: 'chronicle-structural',
    environmentTheme: 'midnight-conversation-archive',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'The Midnight Conversation Archive · Wing V, Trial V-01',
    instructions:
      'Inspect the mahogany ledger compartments, brass horology dials, and reserved annotation slots prepared for Irfan’s approved Midnight Conversation memory. Personal dialogue and answers stay sealed until supplied by Irfan.',
    hotspots: [
      {
        id: 'v01-midnight-ledger',
        label: 'Mahogany Transcript Vault',
        xPct: 26,
        yPct: 48,
        objectType: 'relic',
        inspectTitle: 'Conversation Fragment Receptacle',
        inspectSummary: 'Concealed mahogany drawer lined in crimson felt and illuminated brass margins.',
        inspectDetail:
          'Prepared to hold verified dialogue excerpts and sequential annotations from Irfan without inventing a single word or detail.',
        evidenceTitle: 'Chronicle Node · ev-v01-midnight-thread',
        evidenceExcerpt: 'Feeds upstream evidence into V-04 (Before It Had a Name) and V-07 (The Final Fragment).',
      },
      {
        id: 'v01-brass-horology',
        label: 'Midnight Dial Lock',
        xPct: 72,
        yPct: 46,
        objectType: 'mechanism',
        inspectTitle: 'Multi-Stage Reconstruction Lock',
        inspectSummary: 'Six concentric midnight notches cut in dark brass.',
        inspectDetail:
          'Architecture supports multi-stage fragment ordering, hidden annotation inspection, and cross-wing verification once owner content is published.',
        evidenceTitle: 'Readiness Record · V-01',
        evidenceExcerpt: 'Status: awaiting_owner_content · Zero invented dialogue.',
      },
    ],
    hints: [
      'Wing V cannot be entered permanently until Seals I–IV are earned on PostgreSQL.',
      'This Midnight Conversation Archive exposes its architectural frame and clue linkage without guessing personal memories.',
      'Verified evidence recovered here unlocks downstream conduits into V-04 and V-07.',
    ],
    completionReflection: 'Awaiting Irfan-approved personal memory content before V-01 can be completed.',
    companionAnchor: {
      anchorId: 'wing5-level1-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'attentive',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Midnight Conversation Archive',
      aestheticNotes: 'Dark mahogany paneling, crimson ledger ribbons, obsidian shadows, brass timepieces.',
      ownerPromptSlotSummary: 'Extended nocturnal conversation fragments & hidden margin annotations approved by Irfan.',
      connectedClueIds: ['ev-v01-midnight-thread'],
      architecturalStations: [
        {
          stationId: 'v01-st-fragments',
          title: 'Concealed Transcript Alcove',
          role: 'Holds sequential conversation fragments awaiting Irfan’s wording.',
          category: 'owner-content-slot',
        },
        {
          stationId: 'v01-st-annotations',
          title: 'Illuminated Margin Annotations',
          role: 'Hidden brass-etched notes linking midnight context to V-04.',
          category: 'puzzle-instruction',
        },
        {
          stationId: 'v01-st-lock',
          title: 'Six-Notch Archive Latch',
          role: 'Multi-stage verification housing bound to server secret keys.',
          category: 'progression-meta',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v01-stage-1',
          stageNumber: 1,
          label: 'Fragment Inspection',
          mechanismType: 'Concealed Compartment Ledger',
          structuralDescription: 'Reveal and examine authenticated nocturnal fragment cards inside mahogany drawers.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v01-stage-2',
          stageNumber: 2,
          label: 'Hidden Annotation Alignment',
          mechanismType: 'Marginalia Cross-Reference',
          structuralDescription: 'Match subtle margin notations against verified conversation inflection points.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v01-stage-3',
          stageNumber: 3,
          label: 'Archive Sequence Seal',
          mechanismType: 'Multi-Stage Latch Lock',
          structuralDescription: 'Lock verified order and emit ev-v01-midnight-thread to V-04 and V-07.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-2',
    wingId: 5,
    levelNumber: 2,
    code: 'V-02',
    title: 'The Velvet Rabbit',
    subtitle: 'The Forgotten Gift Gallery — chronology, evolving delivery plan, and morning confirmation.',
    mechanic: 'velvet-rabbit-gallery',
    environmentTheme: 'velvet-rabbit-gallery',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'The Forgotten Gift Gallery · Wing V, Trial V-02',
    instructions:
      'Reconstruct the verified three-day record (9, 11, and 12 August 2026) stage by stage: order the four turning points, trace how the delivery arrangement adapted cleanly from public jest to discreet agreement, and align the morning brass confirmation tiles. Closing gallery narration awaits owner approval.',
    hotspots: [
      {
        id: 'v02-vitrine-pedestal',
        label: 'Symbolic Velvet Rabbit Vitrine',
        xPct: 50,
        yPct: 45,
        objectType: 'relic',
        inspectTitle: 'Minimalist Frosted-Glass Vitrine',
        inspectSummary: 'Deep midnight-velvet alcove framing a delicate antique-gold rabbit silhouette.',
        inspectDetail:
          'A restrained symbolic monument rather than a replica of the physical toy—preserving kindness, mutual boundaries, and the comfort-first arrangement without fabricating physical details.',
        evidenceTitle: 'Chronicle Node · ev-v02-velvet-token',
        evidenceExcerpt:
          'Server-owned verification token logged upon completing Stages I–III; traces into the Chronicle Evidence Web without altering sibling Wing V locks.',
      },
      {
        id: 'v02-compartment-latch',
        label: 'Classroom Desk Compartment',
        xPct: 28,
        yPct: 60,
        objectType: 'mechanism',
        inspectTitle: 'The Quiet Bench Handoff',
        inspectSummary: 'Engraved brass plaque marking the final night arrangement of 11 August 2026.',
        inspectDetail:
          'After declining stage presentation at 21:57 and considering bag placement at 22:08, both settled at 22:21–22:22 on leaving it discreetly under her classroom desk.',
        evidenceTitle: 'Boundary & Readiness Record · V-02',
        evidenceExcerpt:
          'Stages I–III verified from owner-supplied WhatsApp excerpts · Closing exhibit narration status: awaiting_owner_content.',
      },
    ],
    hints: [
      'Stage I follows four dated milestones cleanly: 9 August boundary & respect, 11 August identification, 11 August plan evolution, and 12 August morning collection.',
      'In Stage II, look carefully at 22:08 ("That’s better" / "You can keep it in my bag"): the bag option was discussed as an acceptable possibility before leaving it under her desk became the final agreed plan.',
      'Stage III arranges the three 12 August 2026 brass tiles strictly by morning timestamp: 09:48 bench notice, 10:10 pickup confirmation, and 10:43 reflection.',
    ],
    completionReflection:
      'Stages I–III of the historical record (9, 11, and 12 August 2026) are verified and sealed into archival token ev-v02-velvet-token. Curated closing exhibit narration awaits Irfan’s explicit approval before publication.',
    companionAnchor: {
      anchorId: 'wing5-level2-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Forgotten Gift Gallery',
      aestheticNotes:
        'Midnight blue shadow, burgundy velvet alcoves, frosted glass vitrine, delicate antique-gold rabbit line art.',
      ownerPromptSlotSummary:
        'Stages I–III use verified WhatsApp excerpts; the closing exhibit epilogue narration remains unpublished awaiting Irfan approval.',
      connectedClueIds: ['ev-v02-velvet-token'],
      architecturalStations: [
        {
          stationId: 'v02-st-vitrine',
          title: 'Chronology Gallery Rail',
          role: 'Stage I server-verified ordering of the four verified dated records (9–12 August 2026).',
          category: 'progression-meta',
        },
        {
          stationId: 'v02-st-placards',
          title: 'Classroom Desk Evolution Study',
          role: 'Stage II analysis of public stage refusal, acceptable bag option, and final agreed desk placement.',
          category: 'puzzle-instruction',
        },
        {
          stationId: 'v02-st-vault',
          title: 'Morning Confirmation Brass Lock',
          role: 'Stage III confirmation of 09:48, 10:10, and 10:43 excerpts; closing narration awaits owner approval.',
          category: 'owner-content-slot',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v02-stage-1',
          stageNumber: 1,
          label: 'Stage I · The Four Turning Points',
          mechanismType: 'Dated Chronology Rail',
          structuralDescription: 'Align the four historical cards across 9, 11, and 12 August 2026.',
          ownerSlotStatus: 'original_material_ready',
        },
        {
          stageId: 'v02-stage-2',
          stageNumber: 2,
          label: 'Stage II · Delivery-Plan Evolution',
          mechanismType: 'Classroom Desk Diorama',
          structuralDescription: 'Distinguish declined stage jest, acceptable bag possibility, and agreed desk plan.',
          ownerSlotStatus: 'original_material_ready',
        },
        {
          stageId: 'v02-stage-3',
          stageNumber: 3,
          label: 'Stage III · Next Morning Confirmation & Closing Slot',
          mechanismType: 'Engraved Brass Lock',
          structuralDescription:
            'Align 09:48, 10:10, and 10:43 fragments to seal ev-v02-velvet-token; curated epilogue stays awaiting_owner_content.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-3',
    wingId: 5,
    levelNumber: 3,
    code: 'V-03',
    title: 'Stitched in Leather',
    subtitle: 'The Memory Craft Atelier — craftsmanship mechanisms, inscriptions & binding sequence.',
    mechanic: 'chronicle-structural',
    environmentTheme: 'leather-craft-atelier',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'The Memory Craft Atelier · Wing V, Trial V-03',
    instructions:
      'Explore the bookbinder’s workbench, brass stitching awls, and concealed folio clasps prepared for Irfan’s handmade diary and first-date chapter. Specific personal details remain unpublished until approved.',
    hotspots: [
      {
        id: 'v03-workbench-folio',
        label: 'Unbound Leather Folio',
        xPct: 36,
        yPct: 50,
        objectType: 'letter',
        inspectTitle: 'Artisan Workbench & Binding Frame',
        inspectSummary: 'Crimson waxed thread spools beside dark mahogany bookbinding presses.',
        inspectDetail:
          'Supports tactile material inspection, hidden blind-stamped inscriptions, and chronological assembly once owner facts arrive.',
        evidenceTitle: 'Chronicle Node · ev-v03-leather-stitch',
        evidenceExcerpt: 'Depends on ev-v02-velvet-token and carries craft provenance forward to V-07.',
      },
      {
        id: 'v03-brass-clasp',
        label: 'Engraved Spine Clasp',
        xPct: 70,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Hidden Spine Inscription Plate',
        inspectSummary: 'Recessed brass plate set inside the leather spine.',
        inspectDetail:
          'Only engages once stitching order and verified first-date memory coordinates pass server-side checks.',
        evidenceTitle: 'Readiness Record · V-03',
        evidenceExcerpt: 'Status: awaiting_owner_content · Zero fabricated inscriptions.',
      },
    ],
    hints: [
      'Review the three craft-atelier puzzle stages in the workspace below.',
      'No personal diary quotes, leather markings, or outing venues are invented here.',
      'Verified completion adds ev-v03-leather-stitch to the Final Fragment graph.',
    ],
    completionReflection: 'Awaiting Irfan-approved craft and memory details before V-03 can be completed.',
    companionAnchor: {
      anchorId: 'wing5-level3-hearth',
      recommendedCompanion: 'zara',
      moodCue: 'analytical',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Memory Craft Atelier',
      aestheticNotes: 'Dark saddle leather, crimson bookbinding cord, brass clasps, warm drafting lamp glow.',
      ownerPromptSlotSummary: 'Handmade diary craftsmanship clues, hidden inscriptions, and first-date milestones.',
      connectedClueIds: ['ev-v03-leather-stitch'],
      architecturalStations: [
        {
          stationId: 'v03-st-materials',
          title: 'Material Inspection Tray',
          role: 'Inspect leather grain, waxed cord patterns, and foil-stamped tool impressions.',
          category: 'puzzle-instruction',
        },
        {
          stationId: 'v03-st-inscriptions',
          title: 'Concealed Spine Inscriptions',
          role: 'Reserved slot for authentic owner-written lines and memory coordinates.',
          category: 'owner-content-slot',
        },
        {
          stationId: 'v03-st-sequence',
          title: 'Signature Binding Sequence',
          role: 'Reconstruct binding order to lock ev-v03-leather-stitch.',
          category: 'progression-meta',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v03-stage-1',
          stageNumber: 1,
          label: 'Craft Material Inspection',
          mechanismType: 'Workbench Specimen Tray',
          structuralDescription: 'Catalog tactile binding clues across paper, crimson thread, and brass corners.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v03-stage-2',
          stageNumber: 2,
          label: 'Hidden Inscription Decode',
          mechanismType: 'Brass Spine Reveal',
          structuralDescription: 'Surface concealed embossing aligned to Irfan-approved first-date memory anchors.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v03-stage-3',
          stageNumber: 3,
          label: 'Sequential Clasp Binding',
          mechanismType: 'Ordered Brass Folio Lock',
          structuralDescription: 'Assemble verified sequence and release ev-v03-leather-stitch to V-07.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-4',
    wingId: 5,
    levelNumber: 4,
    code: 'V-04',
    title: 'Before It Had a Name',
    subtitle: 'The Turning Point Chamber — reconstructed conversations & chronological evidence.',
    mechanic: 'chronicle-structural',
    environmentTheme: 'turning-point-chamber',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'The Turning Point Chamber · Wing V, Trial V-04',
    instructions:
      'Survey the twin reading lecterns and obsidian timeline rail built for the truth-or-dare turning point memory. All personal confessions, prompts, and timestamps await Irfan’s explicit authorship.',
    hotspots: [
      {
        id: 'v04-twin-lecterns',
        label: 'Twin Obsidian Lecterns',
        xPct: 30,
        yPct: 48,
        objectType: 'plaque',
        inspectTitle: 'Dual Perspective Dialogue Rail',
        inspectSummary: 'Two brass-edged parchment tracks running side-by-side.',
        inspectDetail:
          'Built to align turning-point turns chronologically while referencing upstream V-01 Midnight Archive evidence.',
        evidenceTitle: 'Chronicle Node · ev-v04-unspoken-turn',
        evidenceExcerpt: 'Links V-01 midnight context forward into V-06 and V-07.',
      },
      {
        id: 'v04-pivot-seal',
        label: 'Crimson Pivot Mechanism',
        xPct: 74,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Chronological Pivot Dial',
        inspectSummary: 'Weighted crimson pendulum paused midway along an engraved track.',
        inspectDetail:
          'Interconnected multi-stage puzzle lock awaits owner-supplied turning-point details.',
        evidenceTitle: 'Readiness Record · V-04',
        evidenceExcerpt: 'Status: awaiting_owner_content · Zero invented confessions.',
      },
    ],
    hints: [
      'Trace the structural connection linking V-01 into V-04 and onward to V-06 and V-07.',
      'No personal truth-or-dare prompts or private turning-point quotes are stored here.',
      'Authoring unlocks the interactive timeline rail during final content publication.',
    ],
    completionReflection: 'Awaiting Irfan-approved turning-point memory details before V-04 can be completed.',
    companionAnchor: {
      anchorId: 'wing5-level4-hearth',
      recommendedCompanion: 'both',
      moodCue: 'gentle',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Turning Point Chamber',
      aestheticNotes: 'Split mahogany gallery, crimson pendulum pivot, twin lit lecterns in deep shadow.',
      ownerPromptSlotSummary: 'Truth-or-dare turning point chronology, turning prompts, and unspoken realizations.',
      connectedClueIds: ['ev-v04-unspoken-turn'],
      architecturalStations: [
        {
          stationId: 'v04-st-dialogue',
          title: 'Reconstructed Conversation Track',
          role: 'Parallel turn slots reserved for owner-approved dialogue.',
          category: 'owner-content-slot',
        },
        {
          stationId: 'v04-st-timeline',
          title: 'Chronological Evidence Board',
          role: 'Bridges ev-v01-midnight-thread into the turning point sequence.',
          category: 'puzzle-instruction',
        },
        {
          stationId: 'v04-st-pivot',
          title: 'Crimson Pivot Escapement',
          role: 'Emits ev-v04-unspoken-turn toward V-06 and V-07.',
          category: 'progression-meta',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v04-stage-1',
          stageNumber: 1,
          label: 'Upstream Thread Alignment',
          mechanismType: 'Chronicle Cross-Link Check',
          structuralDescription: 'Bind ev-v01-midnight-thread context into the Turning Point frame.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v04-stage-2',
          stageNumber: 2,
          label: 'Dialogue & Prompt Chronology',
          mechanismType: 'Dual-Track Timeline Rail',
          structuralDescription: 'Arrange authentic conversation moments across before/during/after states.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v04-stage-3',
          stageNumber: 3,
          label: 'Pivot Chamber Seal',
          mechanismType: 'Pendulum Lock Engagement',
          structuralDescription: 'Verify multi-stage chronology and publish ev-v04-unspoken-turn.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-5',
    wingId: 5,
    levelNumber: 5,
    code: 'V-05',
    title: "The Witnesses' Archive",
    subtitle: 'The Four Witness Dossiers — Snigdha, Eva, Oggy & Sheersh preserved inside the Chronicle.',
    mechanic: 'witnesses-archive',
    environmentTheme: 'witness-dossiers-study',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: "The Witnesses' Archive · Wing V, Trial V-05",
    instructions:
      'Inspect all four preserved witness dossiers (Snigdha, Eva, Oggy, Sheersh), compare evidence side-by-side, trace the four cross-reference clues, and reconstruct the canonical 4-drawer seal to recover KEYS. Newly added Chronicle owner questions remain awaiting Irfan approval.',
    hotspots: [
      {
        id: 'v05-mahogany-desk',
        label: 'Four-Drawer Archive Desk',
        xPct: 30,
        yPct: 54,
        objectType: 'mechanism',
        inspectTitle: 'Original Witnesses Material · Desk Drawers 1–4',
        inspectSummary: 'Crimson wax marks: Crescent, Quill, Compass, and Keyhole.',
        inspectDetail:
          'Preserves the approved Level 1 Witness Dossiers verbatim (Snigdha, Eva, Oggy, Sheersh) with their four logical ordering clues and hidden letters (K, E, Y, S).',
        evidenceTitle: 'Original Witness Material · PUZZLE_01',
        evidenceExcerpt: 'Recovered cipher word KEYS bridges directly into V-06 and V-07.',
      },
      {
        id: 'v05-evidence-table',
        label: 'Cross-Reference Evidence Table',
        xPct: 72,
        yPct: 48,
        objectType: 'letter',
        inspectTitle: 'Chronicle Cross-Reference & Final Slot',
        inspectSummary: 'Interactive witness comparison ledger plus Stage 3 owner synthesis slot.',
        inspectDetail:
          'Separates original approved witness dossiers from new Chronicle instructions and owner-authored personal prompts (status: awaiting_owner_content).',
        evidenceTitle: 'Chronicle Node · ev-v05-witness-cipher-keys',
        evidenceExcerpt: 'Feeds verified KEYS evidence downstream to V-06 and V-07.',
      },
    ],
    hints: [
      'Inspect each witness dossier carefully and read all four verbatim clues in the Evidence Table.',
      'Clue 3 locks Eva immediately before Oggy; Clues 1, 2, and 4 determine where Snigdha and Sheersh sit.',
      'Reconstructing Drawers 1–4 unseals KEYS, while the newly added owner Chronicle synthesis prompt waits for Irfan.',
    ],
    completionReflection:
      'Original Witnesses Archive verified (KEYS). Personal owner Chronicle synthesis lock awaits Irfan approval before contributing to the Wing V Seal.',
    companionAnchor: {
      anchorId: 'wing5-level5-hearth',
      recommendedCompanion: 'both',
      moodCue: 'analytical',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Four Witness Dossiers Study',
      aestheticNotes: 'Dark mahogany evidence table, crimson wax impressions (Crescent, Quill, Compass, Keyhole), illuminated parchment folios.',
      ownerPromptSlotSummary:
        'Preserves original Snigdha, Eva, Oggy, Sheersh dossiers verbatim; newly added personal Chronicle reflection question awaits Irfan approval.',
      connectedClueIds: ['ev-v05-witness-cipher-keys'],
      architecturalStations: [
        {
          stationId: 'v05-st-dossiers',
          title: 'Four Inspectable Witness Dossiers',
          role: 'Exact preserved witnesses: Snigdha (Crescent), Eva (Quill), Oggy (Compass), Sheersh (Keyhole).',
          category: 'original-witness-material',
        },
        {
          stationId: 'v05-st-compare',
          title: 'Side-by-Side Comparison & Clue Matrix',
          role: 'New Chronicle investigation mechanics linking the 4 verbatim clues across witnesses.',
          category: 'puzzle-instruction',
        },
        {
          stationId: 'v05-st-owner-lock',
          title: 'Stage 3 Owner Chronicle Lock',
          role: 'Newly added personal question slot awaiting Irfan approval (never auto-grants Wing Seal).',
          category: 'owner-content-slot',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v05-stage-1',
          stageNumber: 1,
          label: 'Dossier & Evidence Inspection',
          mechanismType: 'Original Witness Folios + Side-by-Side Table',
          structuralDescription: 'Inspect all 4 original dossiers and compare wax marks & epigraphs cleanly.',
          ownerSlotStatus: 'original_material_ready',
        },
        {
          stageId: 'v05-stage-2',
          stageNumber: 2,
          label: 'Cross-Reference & Drawer Reconstruction',
          mechanismType: '4-Drawer Assignment & Relation Lock',
          structuralDescription: 'Confirm all 4 witness ordering constraints and place Snigdha–Eva–Oggy–Sheersh to recover KEYS.',
          ownerSlotStatus: 'original_material_ready',
        },
        {
          stageId: 'v05-stage-3',
          stageNumber: 3,
          label: 'Final Archive Chronicle Seal',
          mechanismType: 'Multi-Stage Lock + Owner Reflection',
          structuralDescription: 'Combines recovered KEYS token with Irfan’s upcoming personal Chronicle question.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-6',
    wingId: 5,
    levelNumber: 6,
    code: 'V-06',
    title: 'Chronicle Fragment VI',
    subtitle: 'Complete architectural chamber & interconnected clue conduit awaiting owner content.',
    mechanic: 'chronicle-structural',
    environmentTheme: 'chronicle-fragment-vi',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'Chronicle Conduit Vault · Wing V, Trial V-06',
    instructions:
      'Inspect the brass conduit channels connecting V-04 and V-05 toward the Final Fragment. No fictional event, memory, or answer is supplied prior to Irfan’s explicit authoring.',
    hotspots: [
      {
        id: 'v06-conduit-pillar',
        label: 'Twin-Conduit Archive Pillar',
        xPct: 50,
        yPct: 48,
        objectType: 'mechanism',
        inspectTitle: 'Reserved Fragment VI Vessel',
        inspectSummary: 'Mahogany pillar inlaid with two crimson-and-brass channels.',
        inspectDetail:
          'Receives upstream outputs from V-04 (Before It Had a Name) and V-05 (The Witnesses’ Archive) and projects into V-07.',
        evidenceTitle: 'Chronicle Node · ev-v06-chronicle-shard',
        evidenceExcerpt: 'Bridges V-04 + V-05 evidence directly into V-07.',
      },
    ],
    hints: [
      'Fragment VI stands structurally complete and wired into the Chronicle dependency graph.',
      'Zero fictional shared events or answers exist here until Irfan supplies verified material.',
      'Feeds ev-v06-chronicle-shard directly into V-07 (The Final Fragment).',
    ],
    completionReflection: 'Awaiting Irfan-approved content for Fragment VI before completion.',
    companionAnchor: {
      anchorId: 'wing5-level6-hearth',
      recommendedCompanion: 'ash',
      moodCue: 'observant',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · Chronicle Conduit Vault',
      aestheticNotes: 'Obsidian archway, twin crimson light traces, suspended brass astrolabe plinth.',
      ownerPromptSlotSummary: 'Reserved chapter subject, clue chain, and canonical key awaiting Irfan.',
      connectedClueIds: ['ev-v06-chronicle-shard'],
      architecturalStations: [
        {
          stationId: 'v06-st-intake',
          title: 'Upstream Evidence Intake',
          role: 'Binds ev-v04-unspoken-turn and ev-v05-witness-cipher-keys.',
          category: 'progression-meta',
        },
        {
          stationId: 'v06-st-vessel',
          title: 'Author-Reserved Chamber Core',
          role: 'Holds structural puzzle stages ready for Irfan’s authentic memory prompt.',
          category: 'owner-content-slot',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v06-stage-1',
          stageNumber: 1,
          label: 'Upstream Token Binding',
          mechanismType: 'Cross-Level Intake Socket',
          structuralDescription: 'Receive verified outputs from V-04 and V-05.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v06-stage-2',
          stageNumber: 2,
          label: 'Reserved Chapter Synthesis',
          mechanismType: 'Multi-Stage Brass Conduit',
          structuralDescription: 'Execute owner-supplied chapter puzzle once published.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
  {
    puzzleId: 'wing-5-level-7',
    wingId: 5,
    levelNumber: 7,
    code: 'V-07',
    title: 'The Final Fragment',
    subtitle: 'Master Chronicle Sanctum — multi-stage synthesis uniting verified clues from V-01 through V-06.',
    mechanic: 'chronicle-final-synthesis',
    environmentTheme: 'final-fragment-sanctum',
    contentReadiness: 'awaiting_owner_content',
    architecturalCaption: 'Master Chronicle Sanctum · Wing V, Finale (V-07)',
    instructions:
      'Inspect the six interconnected Chronicle evidence conduits feeding the Master Sanctum Pedestal from V-01 through V-06. The Final Fragment holds zero fabricated endings or synthetic answers and unlocks the Seal of the Chronicle only after Irfan supplies and approves all Wing V content.',
    hotspots: [
      {
        id: 'v07-master-pedestal',
        label: 'Six-Conduit Synthesis Altar',
        xPct: 50,
        yPct: 46,
        objectType: 'relic',
        inspectTitle: 'The Final Fragment Synthesis Engine',
        inspectSummary: 'Six radial brass tracks converging upon a crimson wax crown.',
        inspectDetail:
          'Synthesizes verified evidence tokens from V-01 through V-06 cleanly via the Chronicle Clue Dependency Graph.',
        evidenceTitle: 'Chronicle Finale · ev-v07-master-synthesis',
        evidenceExcerpt: 'Requires all six upstream Chronicle clues + Irfan-approved finale answer.',
      },
      {
        id: 'v07-crimson-seal-casing',
        label: 'Seal of the Chronicle Housing',
        xPct: 75,
        yPct: 56,
        objectType: 'plaque',
        inspectTitle: 'Protected Seal Receptacle',
        inspectSummary: 'Crimson obsidian casing guarded against premature completion.',
        inspectDetail:
          'Strictly server-locked until Wings I–IV are sealed AND every Wing V trial holds Irfan-verified server keys.',
        evidenceTitle: 'Readiness Record · V-07',
        evidenceExcerpt: 'Status: awaiting_owner_content · Zero fabricated finale.',
      },
    ],
    hints: [
      'Trace each of the six upstream conduits (V-01 through V-06) inside the Synthesis Graph panel.',
      'V-05 (The Witnesses’ Archive) already resolves its original KEYS conduit locally inside the Archive desk.',
      'The final Wing V Seal cannot be awarded until Irfan approves exact personal Chronicle content.',
    ],
    completionReflection:
      'Awaiting Irfan-approved personal Chronicle synthesis content before awarding the Seal of the Chronicle.',
    companionAnchor: {
      anchorId: 'wing5-level7-hearth',
      recommendedCompanion: 'both',
      moodCue: 'attentive',
    },
    chronicleFrame: {
      environmentSubtitle: 'Environment · The Master Chronicle Sanctum',
      aestheticNotes: 'Cathedral-scale dark mahogany vault, six converging crimson-and-brass conduits, obsidian shadow monolith.',
      ownerPromptSlotSummary:
        'Culminating Chronicle synthesis uniting verified clues from V-01..V-06 under Irfan’s explicit authorship.',
      connectedClueIds: [
        'ev-v01-midnight-thread',
        'ev-v02-velvet-token',
        'ev-v03-leather-stitch',
        'ev-v04-unspoken-turn',
        'ev-v05-witness-cipher-keys',
        'ev-v06-chronicle-shard',
        'ev-v07-master-synthesis',
      ],
      architecturalStations: [
        {
          stationId: 'v07-st-graph',
          title: 'Six-Fragment Dependency Ring',
          role: 'Displays live upstream status for ev-v01 through ev-v06.',
          category: 'progression-meta',
        },
        {
          stationId: 'v07-st-witness-bridge',
          title: 'Witnesses Cipher Conduit (KEYS)',
          role: 'Receives verified KEYS archival evidence from original V-05 material.',
          category: 'original-witness-material',
        },
        {
          stationId: 'v07-st-final-lock',
          title: 'Sovereign Chronicle Synthesis Lock',
          role: 'Reserved multi-stage finale awaiting Irfan’s canonical closing key.',
          category: 'owner-content-slot',
        },
      ],
      multiStageArchitecture: [
        {
          stageId: 'v07-stage-1',
          stageNumber: 1,
          label: 'Conduit Verification (V-01..V-06)',
          mechanismType: 'Live Dependency Graph',
          structuralDescription: 'Inspect and bind verified evidence tokens flowing from V-01 through V-06.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v07-stage-2',
          stageNumber: 2,
          label: 'Cross-Memory Synthesis Alignment',
          mechanismType: 'Multi-Stage Brass Ring Matrix',
          structuralDescription: 'Interlock paired memory clues across the entire Chronicle Wing.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
        {
          stageId: 'v07-stage-3',
          stageNumber: 3,
          label: 'Seal of the Chronicle Awakening',
          mechanismType: 'Owner-Authorized Final Lock',
          structuralDescription: 'Verify canonical finale phrase against PostgreSQL secret keys and open Convergence Hall.',
          ownerSlotStatus: 'awaiting_owner_content',
        },
      ],
    },
  },
];

export function getTrialByWingAndLevel(
  wingId: ChamberWingId,
  levelNumber: number
): ChamberPuzzleSpec | undefined {
  return CHAMBER_TRIAL_CATALOG.find(
    (t) => t.wingId === wingId && t.levelNumber === levelNumber
  );
}

export function getTrialByPuzzleId(puzzleId: string): ChamberPuzzleSpec | undefined {
  return CHAMBER_TRIAL_CATALOG.find((t) => t.puzzleId === puzzleId);
}

export function getPublishedTrialsForWingsOneToThree(): ChamberPuzzleSpec[] {
  return CHAMBER_TRIAL_CATALOG.filter(
    (t) => t.wingId >= 1 && t.wingId <= 3 && t.contentReadiness === 'published'
  );
}

export function getWingFourStructuralTrials(): ChamberPuzzleSpec[] {
  return CHAMBER_TRIAL_CATALOG.filter((t) => t.wingId === 4);
}

export function getWingFiveChronicleTrials(): ChamberPuzzleSpec[] {
  return CHAMBER_TRIAL_CATALOG.filter((t) => t.wingId === 5);
}
