/**
 * Chemistry module — chemical calculations for 8th-grade level.
 *
 * Three submodules:
 *   1. Látková koncentrace (molar concentration)
 *   2. Molární hmotnost (molar mass)
 *   3. Hmotnost prvků ve sloučeninách (element mass in compounds)
 */
(function () {
  'use strict';

  // ── Atomic masses (standard for 8th grade, rounded) ──────────────────────
  const Ar = {
    H: 1, C: 12, N: 14, O: 16, F: 19,
    Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5,
    K: 39, Ca: 40, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137
  };

  // ── Compounds with element composition ───────────────────────────────────
  const COMPOUNDS = [
    { formula: 'H\u2082O',        name: 'voda',                   els: [['H',2],['O',1]] },
    { formula: 'CO\u2082',        name: 'oxid uhli\u010dit\u00fd', els: [['C',1],['O',2]] },
    { formula: 'NaCl',            name: 'chlorid sodn\u00fd',      els: [['Na',1],['Cl',1]] },
    { formula: 'HCl',             name: 'chlorovodík',             els: [['H',1],['Cl',1]] },
    { formula: 'NaOH',            name: 'hydroxid sodn\u00fd',     els: [['Na',1],['O',1],['H',1]] },
    { formula: 'CaCO\u2083',      name: 'uhli\u010ditan v\u00e1penat\u00fd', els: [['Ca',1],['C',1],['O',3]] },
    { formula: 'H\u2082SO\u2084', name: 'kyselina s\u00edrová',    els: [['H',2],['S',1],['O',4]] },
    { formula: 'NH\u2083',        name: 'amoniak',                 els: [['N',1],['H',3]] },
    { formula: 'MgO',             name: 'oxid ho\u0159e\u010dnat\u00fd', els: [['Mg',1],['O',1]] },
    { formula: 'Al\u2082O\u2083', name: 'oxid hlinit\u00fd',       els: [['Al',2],['O',3]] },
    { formula: 'KOH',             name: 'hydroxid draselný',       els: [['K',1],['O',1],['H',1]] },
    { formula: 'HNO\u2083',       name: 'kyselina dusi\u010dná',   els: [['H',1],['N',1],['O',3]] },
    { formula: 'Fe\u2082O\u2083', name: 'oxid \u017eelezit\u00fd',  els: [['Fe',2],['O',3]] },
    { formula: 'CuO',             name: 'oxid m\u011b\u010fnat\u00fd', els: [['Cu',1],['O',1]] },
    { formula: 'Ca(OH)\u2082',    name: 'hydroxid v\u00e1penat\u00fd', els: [['Ca',1],['O',2],['H',2]] },
    { formula: 'ZnO',             name: 'oxid zine\u010dnat\u00fd', els: [['Zn',1],['O',1]] },
  ];

  // Pre-compute molar masses
  COMPOUNDS.forEach(c => {
    c.M = c.els.reduce((s, [sym, n]) => s + Ar[sym] * n, 0);
  });

  // ── Helper utilities ──────────────────────────────────────────────────────

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  /**
   * Random decimal in [min, max] with given step (rounded to avoid fp noise).
   */
  function randStep(min, max, step) {
    const steps = Math.floor((max - min) / step);
    return roundTo(min + randInt(0, steps) * step, 4);
  }

  function roundTo(value, decimals) {
    const f = Math.pow(10, decimals);
    return Math.round(value * f) / f;
  }

  /**
   * Values whose denominator (in lowest terms) has ONLY factors 2 and 5.
   * Dividing any terminating decimal by one of these always yields
   * another terminating decimal (max 5 decimal places).
   */
  const NICE = [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.0, 1.25, 1.6, 2.0, 2.5];

  /**
   * "Nice" mole amounts (multiples of 0.5) — when multiplied or divided
   * by molar masses (integers or x.5), the result always terminates.
   */
  const NICE_MOL = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];

  // ── 1. Látková koncentrace ────────────────────────────────────────────────

  /** c = n / V  →  find c */
  function genConcentrationC() {
    // n has 1 decimal place; V from NICE → n/V always terminates
    const n = randStep(0.1, 2.0, 0.1);
    const V = pick(NICE);
    const c = roundTo(n / V, 5);
    return {
      question: `Vypočítej látkovou koncentraci roztoku, který obsahuje ${n} mol látky v ${V} litrech roztoku.`,
      unit: 'mol/L',
      answer: c,
      formula: 'c = n / V',
      steps: [
        'Vzorec: c = n / V',
        `c = ${n} mol / ${V} L`,
        `c = ${c} mol/L`,
      ],
    };
  }

  /** n = c · V  →  find n */
  function genConcentrationN() {
    // Both from NICE → product always terminates
    const c = pick(NICE);
    const V = pick(NICE);
    const n = roundTo(c * V, 5);
    return {
      question: `Kolik molů látky je obsaženo v ${V} litrech roztoku o látkové koncentraci ${c} mol/L?`,
      unit: 'mol',
      answer: n,
      formula: 'n = c · V',
      steps: [
        'Vzorec: n = c · V',
        `n = ${c} mol/L · ${V} L`,
        `n = ${n} mol`,
      ],
    };
  }

  /** V = n / c  →  find V */
  function genConcentrationV() {
    // n has 1 decimal place; c from NICE → n/c always terminates
    const n = randStep(0.1, 2.0, 0.1);
    const c = pick(NICE);
    const V = roundTo(n / c, 5);
    return {
      question: `Jaký objem roztoku o látkové koncentraci ${c} mol/L obsahuje ${n} mol látky?`,
      unit: 'L',
      answer: V,
      formula: 'V = n / c',
      steps: [
        'Vzorec: V = n / c',
        `V = ${n} mol / ${c} mol/L`,
        `V = ${V} L`,
      ],
    };
  }

  // ── 2. Molární hmotnost ───────────────────────────────────────────────────

  /** M = Σ(Ar · počet)  →  find M from formula */
  function genMolarMassM() {
    const c = pick(COMPOUNDS);
    const breakdown = c.els.map(([sym, n]) => `${n} × Ar(${sym}) = ${n} × ${Ar[sym]} = ${n * Ar[sym]} g/mol`);
    const sumStr    = c.els.map(([sym, n]) => n * Ar[sym]).join(' + ');
    return {
      question: `Vypočítej molární hmotnost sloučeniny ${c.formula} (${c.name}).`,
      unit: 'g/mol',
      answer: c.M,
      formula: 'M = Σ(Ar · počet atomů)',
      steps: [
        `M(${c.formula}) = ${c.els.map(([sym, n]) => `${n} × Ar(${sym})`).join(' + ')}`,
        ...breakdown,
        `M = ${sumStr} = ${c.M} g/mol`,
      ],
    };
  }

  /** m = M · n  →  find m */
  function genMolarMassLittleM() {
    const c = pick(COMPOUNDS);
    const n = pick(NICE_MOL);
    const m = roundTo(c.M * n, 5);
    return {
      question: `Jaká je hmotnost ${n} mol sloučeniny ${c.formula} (${c.name})? M(${c.formula}) = ${c.M} g/mol`,
      unit: 'g',
      answer: m,
      formula: 'm = M · n',
      steps: [
        'Vzorec: m = M · n',
        `m = ${c.M} g/mol · ${n} mol`,
        `m = ${m} g`,
      ],
    };
  }

  /** n = m / M  →  find n */
  function genMolarMassN() {
    const c  = pick(COMPOUNDS);
    const n  = pick(NICE_MOL);
    const m  = roundTo(c.M * n, 5);  // derived so n = m/M is exact
    return {
      question: `Kolik molů tvoří ${m} g sloučeniny ${c.formula} (${c.name})? M(${c.formula}) = ${c.M} g/mol`,
      unit: 'mol',
      answer: n,
      formula: 'n = m / M',
      steps: [
        'Vzorec: n = m / M',
        `n = ${m} g / ${c.M} g/mol`,
        `n = ${n} mol`,
      ],
    };
  }

  /** M = m / n  →  find M */
  function genMolarMassMFromMN() {
    const c  = pick(COMPOUNDS);
    const n  = pick(NICE_MOL);
    const m  = roundTo(c.M * n, 5);
    return {
      question: `Vypočítej molární hmotnost látky, jejíž vzorek o hmotnosti ${m} g tvoří ${n} mol.`,
      unit: 'g/mol',
      answer: c.M,
      formula: 'M = m / n',
      steps: [
        'Vzorec: M = m / n',
        `M = ${m} g / ${n} mol`,
        `M = ${c.M} g/mol`,
      ],
    };
  }

  // ── 3. Hmotnost prvků ve sloučeninách ─────────────────────────────────────

  /** w(X) = m(X v 1 mol) / M · 100 %  →  find w */
  function genElementFraction() {
    const c        = pick(COMPOUNDS);
    const [sym, n] = pick(c.els);
    const mEl      = Ar[sym] * n;
    const w        = roundTo((mEl / c.M) * 100, 2);
    return {
      question: `Vypočítej hmotnostní zlomek (v %) prvku ${sym} ve sloučenině ${c.formula} (${c.name}).`,
      hint: `M(${c.formula}) = ${c.M} g/mol`,
      unit: '%',
      answer: w,
      formula: 'w(X) = m(X) / M · 100 %',
      steps: [
        `Vzorec: w(${sym}) = m(${sym} v 1 mol) / M(${c.formula}) · 100 %`,
        `m(${sym}) v 1 mol ${c.formula} = ${n} × ${Ar[sym]} = ${mEl} g/mol`,
        `w(${sym}) = ${mEl} / ${c.M} · 100 % = ${w} %`,
      ],
    };
  }

  /** m(X) = w · m(sloučeniny)  →  find m(X) */
  function genElementMassFromCompound() {
    const c        = pick(COMPOUNDS);
    const [sym, n] = pick(c.els);
    const mEl      = Ar[sym] * n;
    const w        = mEl / c.M;
    // mCpd = k · M  →  m(X) = k · mEl  (always terminates, never periodic)
    const k        = randInt(1, 8);
    const mCpd     = roundTo(k * c.M, 5);
    const mElRes   = roundTo(k * mEl, 5);
    return {
      question: `Kolik gramů prvku ${sym} je obsaženo v ${mCpd} g sloučeniny ${c.formula} (${c.name})?`,
      hint: `M(${c.formula}) = ${c.M} g/mol`,
      unit: 'g',
      answer: mElRes,
      formula: 'm(X) = w(X) · m(sloučeniny)',
      steps: [
        `Hmotnostní zlomek: w(${sym}) = ${mEl} / ${c.M} = ${roundTo(w, 5)}`,
        `Vzorec: m(${sym}) = w(${sym}) · m(${c.formula})`,
        `m(${sym}) = ${roundTo(w, 5)} · ${mCpd} g = ${mElRes} g`,
      ],
    };
  }

  /** m(sloučeniny) = m(X) / w(X)  →  find m(sloučeniny) */
  function genCompoundMassFromElement() {
    const c        = pick(COMPOUNDS);
    const [sym, n] = pick(c.els);
    const mEl      = Ar[sym] * n;
    const w        = mEl / c.M;
    // Choose element mass as integer multiple of mEl → compound mass = k · M (clean)
    const k        = randInt(1, 8);
    const mElGiven = roundTo(k * mEl, 2);
    const mCpdRes  = roundTo(k * c.M, 2);
    return {
      question: `Jaká hmotnost sloučeniny ${c.formula} (${c.name}) obsahuje ${mElGiven} g prvku ${sym}?`,
      hint: `M(${c.formula}) = ${c.M} g/mol`,
      unit: 'g',
      answer: mCpdRes,
      formula: 'm(sloučeniny) = m(X) / w(X)',
      steps: [
        `Hmotnostní zlomek: w(${sym}) = ${mEl} / ${c.M} = ${roundTo(w, 4)}`,
        `Vzorec: m(${c.formula}) = m(${sym}) / w(${sym})`,
        `m(${c.formula}) = ${mElGiven} g / ${roundTo(w, 4)} = ${mCpdRes} g`,
      ],
    };
  }

  // ── Register module ───────────────────────────────────────────────────────

  AppModules.register({
    id: 'chemistry',
    name: 'Chemie \u2014 Chemické výpočty',
    submodules: [
      {
        id: 'concentration',
        name: 'Látková koncentrace',
        generators: [genConcentrationC, genConcentrationN, genConcentrationV],
      },
      {
        id: 'molarmass',
        name: 'Molární hmotnost',
        generators: [genMolarMassM, genMolarMassLittleM, genMolarMassN, genMolarMassMFromMN],
      },
      {
        id: 'elements',
        name: 'Hmotnost prvků ve sloučeninách',
        generators: [genElementFraction, genElementMassFromCompound, genCompoundMassFromElement],
      },
    ],
  });
})();
