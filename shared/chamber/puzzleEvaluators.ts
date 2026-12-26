import type {
  AstrolabeRingTarget,
  ChamberSubmissionPayload,
  ChamberWingId,
  PuzzleValidationOutcome,
  WingOneRelicFragment,
} from './puzzleTypes.ts';
import { getTrialByWingAndLevel } from './trialCatalog.ts';
import {
  validateOriginalWitnessDrawerOrder,
  WITNESS_CROSS_REFERENCE_RELATIONS,
} from './chronicleClues.ts';

export function evaluateWitnessesArchiveMechanics(
  drawers: Array<'snigdha' | 'eva' | 'oggy' | 'sheersh' | null>,
  confirmedRelations: string[]
): {
  archiveResolved: boolean;
  recoveredWord: string | null;
  missingRelations: number;
  feedback: string;
} {
  const requiredRelIds = WITNESS_CROSS_REFERENCE_RELATIONS.map((r) => r.id);
  const confirmedSet = new Set(confirmedRelations);
  const missing = requiredRelIds.filter((id) => !confirmedSet.has(id));

  if (drawers.length !== 4 || drawers.some((d) => d === null)) {
    return {
      archiveResolved: false,
      recoveredWord: null,
      missingRelations: missing.length,
      feedback: 'Every mahogany drawer (1–4) must hold one witness dossier before turning the brass latch.',
    };
  }

  if (missing.length > 0) {
    return {
      archiveResolved: false,
      recoveredWord: null,
      missingRelations: missing.length,
      feedback: `Confirm all ${requiredRelIds.length} cross-reference clues in the Archive Matrix before unsealing (${missing.length} remaining).`,
    };
  }

  const orderOk = validateOriginalWitnessDrawerOrder([
    drawers[0] ?? null,
    drawers[1] ?? null,
    drawers[2] ?? null,
    drawers[3] ?? null,
  ]);

  if (!orderOk) {
    return {
      archiveResolved: false,
      recoveredWord: null,
      missingRelations: 0,
      feedback:
        'The four brass latches resist. Re-check the side-by-side witness comparison against all four clues.',
    };
  }

  return {
    archiveResolved: true,
    recoveredWord: 'KEYS',
    missingRelations: 0,
    feedback:
      'Original Witnesses Archive reconstructed (Snigdha · Eva · Oggy · Sheersh → KEYS). Archival evidence ev-v05-witness-cipher-keys logged; Stage 3 owner Chronicle question awaits Irfan approval.',
  };
}

export function computeAstrolabeStepAfterRotate(
  current: { outer: number; middle: number; inner: number },
  ringId: AstrolabeRingTarget['ringId'],
  deltaSteps: 1 | -1
): { outer: number; middle: number; inner: number } {
  const wrap = (n: number) => ((n % 8) + 8) % 8;
  if (ringId === 'outer') {
    return { ...current, outer: wrap(current.outer + deltaSteps) };
  }
  if (ringId === 'middle') {
    // Coupled brass pinion: rotating Middle Ring shifts Inner Ring by the same step delta.
    return {
      ...current,
      middle: wrap(current.middle + deltaSteps),
      inner: wrap(current.inner + deltaSteps),
    };
  }
  return { ...current, inner: wrap(current.inner + deltaSteps) };
}

export function evaluateClockmakerCircuit(
  switches: { A: boolean; B: boolean; C: boolean; D: boolean },
  elbows: { E1: string; E2: string }
): {
  alphaGate: boolean;
  betaGate: boolean;
  gammaGate: boolean;
  alphaEnergized: boolean;
  betaEnergized: boolean;
  gammaEnergized: boolean;
  allEnergized: boolean;
} {
  const alphaGate = switches.A && switches.B;
  const betaGate = switches.B !== switches.C; // XOR
  const gammaGate = !switches.C && switches.D;

  const alphaEnergized = alphaGate && elbows.E1 === 'east-south';
  const betaEnergized = betaGate;
  const gammaEnergized = gammaGate && elbows.E2 === 'west-north';

  return {
    alphaGate,
    betaGate,
    gammaGate,
    alphaEnergized,
    betaEnergized,
    gammaEnergized,
    allEnergized: alphaEnergized && betaEnergized && gammaEnergized,
  };
}

export function encodeVigenereUpper(plain: string, key: string): string {
  const pClean = plain.toUpperCase().replace(/[^A-Z]/g, '');
  const kClean = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!kClean) return pClean;
  let out = '';
  for (let i = 0; i < pClean.length; i++) {
    const pCode = pClean.charCodeAt(i) - 65;
    const kCode = kClean.charCodeAt(i % kClean.length) - 65;
    out += String.fromCharCode(((pCode + kCode) % 26) + 65);
  }
  return out;
}

export function decodeVigenereUpper(cipher: string, key: string): string {
  const cClean = cipher.toUpperCase().replace(/[^A-Z]/g, '');
  const kClean = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!kClean) return cClean;
  let out = '';
  for (let i = 0; i < cClean.length; i++) {
    const cCode = cClean.charCodeAt(i) - 65;
    const kCode = kClean.charCodeAt(i % kClean.length) - 65;
    out += String.fromCharCode((((cCode - kCode) % 26) + 26) % 26 + 65);
  }
  return out;
}

export const WING_ONE_RELICS_BY_LEVEL: Record<number, WingOneRelicFragment> = {
  1: { fragmentId: 'relic-i01', fromLevel: 1, label: 'Obsidian Owl Axis', value: '4' },
  2: { fragmentId: 'relic-i02', fromLevel: 2, label: 'Matrix Center Stone', value: '5' },
  3: { fragmentId: 'relic-i03', fromLevel: 3, label: 'Crescent Azimuth', value: '90°' },
  4: { fragmentId: 'relic-i04', fromLevel: 4, label: 'True Star Count', value: '7' },
  5: { fragmentId: 'relic-i05', fromLevel: 5, label: 'Horology Mask', value: '1101' },
  6: { fragmentId: 'relic-i06', fromLevel: 6, label: 'Decoded Seal Word', value: 'LUCID' },
};

const WING2_AND_WING3_ACCEPTED_PATHS: Record<
  string,
  Record<string, string[]>
> = {
  'wing-2-level-1': {
    'ii01-s1': ['fold-without-reading', 'stay-until-return'],
    'ii01-s2': ['reassure-privately', 'hand-back-casually'],
  },
  'wing-2-level-2': {
    'ii02-s1': ['balanced-honest-context', 'encourage-direct-talk'],
    'ii02-s2': ['own-the-silence', 'explain-calmly'],
  },
  'wing-2-level-3': {
    'ii03-s1': ['firm-gentle-boundary', 'redirect-without-hinting'],
    'ii03-s2': ['ask-consent-first', 'let-friend-lead'],
  },
  'wing-2-level-4': {
    'ii04-s1': ['honor-quietly', 'renegotiate-early'],
    'ii04-s2': ['admit-and-fix'],
  },
  'wing-2-level-5': {
    'ii05-s1': ['stop-rumor-keep-vault', 'redirect-firmly'],
    'ii05-s2': ['calm-transparent-heads-up', 'offer-presence-choice'],
  },
  'wing-3-level-1': {
    'iii01-s1': ['depleted-protective', 'quiet-overwhelm'],
    'iii01-s2': ['low-pressure-warmth', 'gentle-check-door-open'],
  },
  'wing-3-level-2': {
    'iii02-s1': ['hold-both-realities', 'ask-mode-mismatch'],
    'iii02-s2': ['ask-listen-or-solve', 'acknowledge-before-ideas'],
  },
  'wing-3-level-3': {
    'iii03-s1': ['acknowledge-impact', 'curious-empathy'],
    'iii03-s2': ['reassure-and-step', 'gentle-clarify-no-excuse'],
  },
  'wing-3-level-4': {
    'iii04-s1': ['quiet-cover-and-air', 'calm-companionship'],
    'iii04-s2': ['zero-demand-offer', 'gentle-practical-care'],
  },
  'wing-3-level-5': {
    'iii05-s1': ['bounded-warm-anchor', 'calm-bridge-next-day'],
    'iii05-s2': ['reassure-and-keep-limit', 'affirm-value-and-sleep'],
  },
};

export function validateChamberSubmission(
  wingId: ChamberWingId,
  levelNumber: number,
  submission: ChamberSubmissionPayload
): PuzzleValidationOutcome {
  // Wing V-05 — Original Witnesses Archive Mechanics Verification
  // (Verifies preserved archival drawer & clue mechanics into KEYS; Wing V Seal itself remains strictly awaiting owner approval.)
  if (wingId === 5 && levelNumber === 5 && submission.mechanic === 'witnesses-archive') {
    const res = evaluateWitnessesArchiveMechanics(
      submission.drawers,
      submission.confirmedRelations
    );
    return {
      correct: res.archiveResolved,
      feedback: res.feedback,
      insight: res.archiveResolved
        ? 'Preserved original Witnesses cipher word: KEYS. Stage 3 owner question remains awaiting_owner_content.'
        : undefined,
    };
  }

  if (wingId === 4 || wingId === 5) {
    return {
      correct: false,
      feedback:
        'This Wing awaits owner-approved content before submissions can be validated or Seals awarded.',
    };
  }

  const trial = getTrialByWingAndLevel(wingId, levelNumber);
  if (!trial || trial.contentReadiness !== 'published') {
    return {
      correct: false,
      feedback: 'Trial definition is not available for validation.',
    };
  }

  if (submission.mechanic !== trial.mechanic) {
    return {
      correct: false,
      feedback: 'Submission payload does not match this chamber’s active mechanism.',
    };
  }

  // Wing I Level 1 — The Deductive Scale
  if (trial.puzzleId === 'wing-1-level-1' && submission.mechanic === 'logic-scale') {
    const w = submission.weights;
    const vals = [w.prism, w.vial, w.key, w.owl];
    if (vals.some((v) => !Number.isInteger(v) || v < 1 || v > 4) || new Set(vals).size !== 4) {
      return {
        correct: false,
        feedback: 'Each relic must hold a distinct stone weight from 1 to 4.',
      };
    }
    if (w.prism !== 1) {
      return {
        correct: false,
        feedback: 'Re-check the North Ledger: the Brass Prism is anchored at 1 stone.',
      };
    }
    if (w.owl + w.prism !== w.vial + w.key) {
      return {
        correct: false,
        feedback: 'The Equilibrium Crossbar tips unevenly: (Owl + Prism) must equal (Vial + Key).',
      };
    }
    if (!(w.vial < w.key)) {
      return {
        correct: false,
        feedback: 'Check Tablet I again: Amber Vial weighs strictly less than Silver Key.',
      };
    }
    return {
      correct: true,
      feedback: trial.completionReflection,
      grantedRelic: WING_ONE_RELICS_BY_LEVEL[1],
    };
  }

  // Wing I Level 2 — Matrix of Nine
  if (trial.puzzleId === 'wing-1-level-2' && submission.mechanic === 'magic-matrix') {
    const expectedGrid: Array<Array<{ value: number; glyph: 'triangle' | 'circle' | 'hexagon' }>> = [
      [
        { value: 8, glyph: 'triangle' },
        { value: 1, glyph: 'circle' },
        { value: 6, glyph: 'hexagon' },
      ],
      [
        { value: 3, glyph: 'hexagon' },
        { value: 5, glyph: 'triangle' },
        { value: 7, glyph: 'circle' },
      ],
      [
        { value: 4, glyph: 'circle' },
        { value: 9, glyph: 'hexagon' },
        { value: 2, glyph: 'triangle' },
      ],
    ];

    if (submission.cells.length !== 9) {
      return { correct: false, feedback: 'All nine sockets in the 3×3 matrix must be populated.' };
    }

    const usedNums = new Set<number>();
    const grid: Array<Array<{ value: number; glyph: string }>> = [[], [], []];
    for (const c of submission.cells) {
      if (c.row < 0 || c.row > 2 || c.col < 0 || c.col > 2) {
        return { correct: false, feedback: 'Invalid matrix coordinates.' };
      }
      if (!Number.isInteger(c.value) || c.value < 1 || c.value > 9) {
        return { correct: false, feedback: 'Each socket requires a numeral from 1 to 9.' };
      }
      usedNums.add(c.value);
      grid[c.row][c.col] = { value: c.value, glyph: c.glyph };
    }
    if (usedNums.size !== 9) {
      return {
        correct: false,
        feedback: 'Every numeral from 1 through 9 must appear exactly once across the lattice.',
      };
    }

    // Verify sums = 15 for rows, columns, and both diagonals + Latin square glyphs per row & col
    for (let i = 0; i < 3; i++) {
      const rowSum = grid[i][0].value + grid[i][1].value + grid[i][2].value;
      const colSum = grid[0][i].value + grid[1][i].value + grid[2][i].value;
      if (rowSum !== 15 || colSum !== 15) {
        return {
          correct: false,
          feedback: `Row or Column ${i + 1} does not sum to 15 yet.`,
        };
      }
      const rowGlyphs = new Set([grid[i][0].glyph, grid[i][1].glyph, grid[i][2].glyph]);
      const colGlyphs = new Set([grid[0][i].glyph, grid[1][i].glyph, grid[2][i].glyph]);
      if (rowGlyphs.size !== 3 || colGlyphs.size !== 3) {
        return {
          correct: false,
          feedback: `Row or Column ${i + 1} repeats a geometric glyph—every line needs △, ○, and ⬡ once.`,
        };
      }
    }
    const diag1 = grid[0][0].value + grid[1][1].value + grid[2][2].value;
    const diag2 = grid[0][2].value + grid[1][1].value + grid[2][0].value;
    if (diag1 !== 15 || diag2 !== 15) {
      return { correct: false, feedback: 'Check both diagonals—each must also sum to 15.' };
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (grid[r][c].value !== expectedGrid[r][c].value) {
          return {
            correct: false,
            feedback: 'Anchor corners are mismatched with the 15-sum diagonal constraints.',
          };
        }
      }
    }
    return {
      correct: true,
      feedback: trial.completionReflection,
      grantedRelic: WING_ONE_RELICS_BY_LEVEL[2],
    };
  }

  // Wing I Level 3 — The Astrolabe Vault
  if (trial.puzzleId === 'wing-1-level-3' && submission.mechanic === 'astrolabe-rings') {
    const { outer, middle, inner } = submission.steps;
    if (outer === 0 && middle === 2 && inner === 5) {
      return {
        correct: true,
        feedback: trial.completionReflection,
        grantedRelic: WING_ONE_RELICS_BY_LEVEL[3],
      };
    }
    return {
      correct: false,
      feedback: `Astrolabe misaligned (${outer * 45}° / ${middle * 45}° / ${inner * 45}°). Target bearings are Outer 0° N, Middle 90° E, Inner 225° SW.`,
    };
  }

  // Wing I Level 4 — Echoes in Obsidian
  if (trial.puzzleId === 'wing-1-level-4' && submission.mechanic === 'obsidian-echoes') {
    const targetSeq = trial.echoesConfig?.sequenceToObserve ?? [];
    const seqMatches =
      submission.sequence.length === targetSeq.length &&
      targetSeq.every((id, idx) => submission.sequence[idx] === id);

    if (!seqMatches) {
      return {
        correct: false,
        feedback:
          'The five obsidian pillar echoes do not match the illuminated lantern sequence. Replay the pulse and trace each pillar carefully.',
      };
    }
    const chosen = [...new Set(submission.discrepancies)].sort();
    const expected = ['inverted-hourglass', 'missing-seventh-star'].sort();
    if (chosen.length !== 2 || chosen[0] !== expected[0] || chosen[1] !== expected[1]) {
      return {
        correct: false,
        feedback:
          'Sequence matched, but check the East Mirror Relief against the West Blueprint—exactly two differences exist.',
      };
    }
    return {
      correct: true,
      feedback: trial.completionReflection,
      grantedRelic: WING_ONE_RELICS_BY_LEVEL[4],
    };
  }

  // Wing I Level 5 — The Clockmaker's Circuit
  if (trial.puzzleId === 'wing-1-level-5' && submission.mechanic === 'clockmaker-circuit') {
    const evalRes = evaluateClockmakerCircuit(submission.switches, submission.elbows);
    if (evalRes.allEnergized) {
      return {
        correct: true,
        feedback: trial.completionReflection,
        grantedRelic: WING_ONE_RELICS_BY_LEVEL[5],
      };
    }
    const missingRelays = [
      !evalRes.alphaEnergized ? 'Alpha' : null,
      !evalRes.betaEnergized ? 'Beta' : null,
      !evalRes.gammaEnergized ? 'Gamma' : null,
    ].filter(Boolean);
    return {
      correct: false,
      feedback: `Relay ${missingRelays.join(', ')} still unpowered. Check both logic gates and bridge elbow orientations.`,
    };
  }

  // Wing I Level 6 — The Polyalphabetic Seal
  if (trial.puzzleId === 'wing-1-level-6' && submission.mechanic === 'polyalphabetic-seal') {
    const keyClean = submission.keyInput.trim().toUpperCase();
    const wordClean = submission.decodedWord.trim().toUpperCase();
    if (keyClean !== 'OWL') {
      return {
        correct: false,
        feedback: 'Check the talon laurel plaque for the three-letter sovereign keyword.',
      };
    }
    if (wordClean !== 'LUCID') {
      return {
        correct: false,
        feedback: 'Keyword OWL is right, though the decoded 5-letter passphrase needs another pass on the brass dial.',
      };
    }
    return {
      correct: true,
      feedback: trial.completionReflection,
      grantedRelic: WING_ONE_RELICS_BY_LEVEL[6],
    };
  }

  // Wing I Level 7 — The Architect's Gambit (Synthesis Lock)
  if (trial.puzzleId === 'wing-1-level-7' && submission.mechanic === 'architect-gambit') {
    const errs: string[] = [];
    if (submission.owlWeight !== 4) errs.push('Obsidian Owl weight (I-01)');
    if (submission.matrixCenter !== 5) errs.push('Matrix Center value (I-02)');
    if (submission.astrolabeDeg !== 90) errs.push('Astrolabe Middle Azimuth degrees (I-03)');
    if (submission.starCount !== 7) errs.push('True Star Count (I-04)');
    if (submission.circuitBits.trim() !== '1101') errs.push('Circuit 4-bit Mask (I-05)');
    if (submission.cipherWord.trim().toUpperCase() !== 'LUCID') errs.push('Decoded Passphrase (I-06)');

    if (errs.length > 0) {
      return {
        correct: false,
        feedback: `Grand Codex still misses calibrated tokens: ${errs.join(', ')}. Inspect the two plinth plaques or your earlier relics.`,
      };
    }
    return {
      correct: true,
      feedback: trial.completionReflection,
    };
  }

  // Wings II & III — Nuanced Scenario Reflection Trials (Multi-Path Accepted)
  if (
    (wingId === 2 || wingId === 3) &&
    submission.mechanic === 'scenario-branch' &&
    trial.scenarioConfig
  ) {
    const acceptedMap = WING2_AND_WING3_ACCEPTED_PATHS[trial.puzzleId];
    if (!acceptedMap) {
      return { correct: false, feedback: 'Scenario configuration missing.' };
    }

    const stages = trial.scenarioConfig.stages;
    for (const stage of stages) {
      const chosenId = submission.selectedByStage[stage.stageId];
      if (!chosenId) {
        return {
          correct: false,
          feedback: 'Complete all moments of this scenario before sealing your reflection.',
        };
      }
      const chosenOpt = stage.options.find((o) => o.id === chosenId);
      if (!chosenOpt) {
        return { correct: false, feedback: 'Invalid scenario selection.' };
      }
      const validIds = acceptedMap[stage.stageId] ?? [];
      if (!validIds.includes(chosenId)) {
        return {
          correct: false,
          feedback: `${chosenOpt.reasoningFeedback} Revisit the evidence cards and consider an approach that preserves trust and empathy more cleanly.`,
        };
      }
    }

    const chosenSummary = stages
      .map((s) => {
        const opt = s.options.find((o) => o.id === submission.selectedByStage[s.stageId]);
        return opt ? `${opt.toneTag}: ${opt.reasoningFeedback}` : null;
      })
      .filter(Boolean)
      .join(' ');

    return {
      correct: true,
      feedback: trial.completionReflection,
      insight: chosenSummary,
    };
  }

  return {
    correct: false,
    feedback: 'Unable to verify trial submission.',
  };
}
