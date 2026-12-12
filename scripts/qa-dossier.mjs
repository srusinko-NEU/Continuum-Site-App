import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const indexPath = path.join(ROOT, 'index.html');
const publicIndexPath = path.join(ROOT, 'public', 'index.html');
const outputPath = path.join(ROOT, 'public', 'qa-dossier.md');

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const publicHtml = fs.existsSync(publicIndexPath) ? fs.readFileSync(publicIndexPath, 'utf8') : '';
const isByteSynced = indexHtml === publicHtml;

// 1. Structural & Hygiene Checks
const ids = [...indexHtml.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
const sections = [...indexHtml.matchAll(/<section\s+id="([^"]+)"/g)].map((m) => m[1]);
const placeholderOccurrences = (indexHtml.match(/--\s*\/\s*100/g) || []).filter((_, idx) => idx >= 0);
const visiblePlaceholders = indexHtml
  .split('\n')
  .filter((line) => /--\s*\/\s*100/.test(line) && !line.trim().startsWith('//'));
const pulseOccurrences = indexHtml.match(/animate-(pulse|ping)/g) || [];

// Check 3-field cap inside #triage-booking-form
const triageFormMatch = indexHtml.match(/<form id="triage-booking-form"[\s\S]*?<\/form>/);
const triageInputs = triageFormMatch
  ? [...triageFormMatch[0].matchAll(/<(input|select|textarea)\b/gi)].length
  : -1;

// Extract inline scripts & syntax-check
const inlineScripts = [...indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((m) => !/src=/.test(m[1]) && !/application\/ld\+json/.test(m[1]));

const scriptErrors = [];
inlineScripts.forEach((m, i) => {
  try {
    new vm.Script(m[2], { filename: `inline-script-${i}.js` });
  } catch (err) {
    scriptErrors.push(`Script #${i}: ${err.message}`);
  }
});

// 2. Functional Simulation of Phase 1 Diagnostic, Priority Filter, Triage Modal & One-Pager
function runFunctionalSimulation() {
  const elements = new Map();
  function makeEl(id, init = {}) {
    const obj = {
      id,
      value: init.value || '',
      checked: !!init.checked,
      textContent: init.textContent || '',
      innerHTML: '',
      className: '',
      style: {},
      attrs: new Map(Object.entries(init.attrs || {})),
      classList: {
        set: new Set(init.classes || []),
        add(...c) { c.forEach((x) => this.set.add(x)); },
        remove(...c) { c.forEach((x) => this.set.delete(x)); },
        toggle(c, force) {
          if (force === undefined) {
            this.set.has(c) ? this.set.delete(c) : this.set.add(c);
          } else {
            force ? this.set.add(c) : this.set.delete(c);
          }
        },
        contains(c) { return this.set.has(c); }
      },
      listeners: {},
      addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); },
      setAttribute(k, v) { this.attrs.set(k, String(v)); },
      getAttribute(k) { return this.attrs.get(k) || null; },
      removeAttribute(k) { this.attrs.delete(k); },
      querySelectorAll() { return []; },
      querySelector() { return null; },
      scrollIntoView() {},
      click() {}
    };
    elements.set(id, obj);
    return obj;
  }

  [
    ['gd-dxp-stack', { value: 'SitecoreAI / XM Cloud' }],
    ['gd-pod-count', { value: '3' }],
    ['gd-pod-badge'],
    ['gd-tier-personal', { checked: true }],
    ['gd-tier-process', { checked: true }],
    ['gd-tier-role', { checked: false }],
    ['gd-ctrl-owner', { value: '2' }],
    ['gd-ctrl-finops', { value: '1' }],
    ['gd-ctrl-killswitch', { value: '2' }],
    ['gd-ctrl-perimeter', { value: '2' }],
    ['gd-val-owner'],
    ['gd-val-finops'],
    ['gd-val-killswitch'],
    ['gd-val-perimeter'],
    ['gd-score-stack-label'],
    ['gd-score-total'],
    ['gd-maturity-stage'],
    ['gd-moat-val'],
    ['gd-spine-val'],
    ['gd-model-val'],
    ['gd-moat-bar'],
    ['gd-spine-bar'],
    ['gd-model-bar'],
    ['gd-exposure-amount'],
    ['gd-exposure-formula'],
    ['gd-risk-flags'],
    ['triage-booking-modal', { classes: ['hidden'] }],
    ['triage-booking-form'],
    ['triage-confirmation', { classes: ['hidden'] }],
    ['triage-diag-preview', { classes: ['hidden'] }],
    ['triage-diag-summary-line'],
    ['triage-prev-stack'],
    ['triage-prev-score'],
    ['triage-prev-risks'],
    ['triage-email', { value: 'cio@enterprise.com' }],
    ['triage-role', { value: 'CIO' }],
    ['triage-window', { value: 'Next 30 Days' }],
    ['triage-conf-meta'],
    ['triage-mailto-fallback'],
    ['onepager-modal', { classes: ['hidden'] }],
    ['onepager-diag-stamp', { classes: ['hidden'] }],
    ['onepager-stamp-text'],
    ['onepager-stamp-sub']
  ].forEach(([id, init]) => makeEl(id, init));

  const gpBtns = [
    makeEl('gp-all', { attrs: { 'data-gp-filter': 'all' } }),
    makeEl('gp-finops', { attrs: { 'data-gp-filter': 'finops' } })
  ];
  const gpRows = [
    makeEl('gpr-role', { attrs: { 'data-gp-row': 'role' } }),
    makeEl('gpr-finops', { attrs: { 'data-gp-row': 'finops' } }),
    makeEl('gpr-control', { attrs: { 'data-gp-row': 'control' } })
  ];

  let printed = false;
  let capturedPayload = null;
  const sandbox = {
    window: null,
    document: {
      body: { style: {}, classList: makeEl('body').classList },
      documentElement: { scrollHeight: 5000 },
      getElementById: (id) => elements.get(id) || null,
      querySelectorAll: (sel) => (sel === '.gp-filter-btn' ? gpBtns : sel === '.gp-row' ? gpRows : []),
      createElement: () => makeEl('tmp'),
      addEventListener() {}
    },
    fetch: async (_url, opts) => {
      capturedPayload = JSON.parse(opts.body);
      return { ok: true, json: async () => ({ success: true }) };
    },
    setTimeout,
    clearTimeout,
    console,
    encodeURIComponent
  };
  sandbox.window = sandbox;
  sandbox.window.print = () => { printed = true; };
  sandbox.window.addEventListener = () => {};

  const targetScript = inlineScripts.find((m) => m[2].includes('updateGartnerDiagnostic'));
  const sliceEnd = targetScript[2].indexOf('// Prefill Intake from Platform Card');
  vm.runInNewContext(targetScript[2].slice(0, sliceEnd), sandbox);

  const baseline = {
    score: elements.get('gd-score-total').textContent,
    stage: elements.get('gd-maturity-stage').textContent,
    moat: elements.get('gd-moat-val').textContent,
    spine: elements.get('gd-spine-val').textContent,
    model: elements.get('gd-model-val').textContent,
    exposure: elements.get('gd-exposure-amount').textContent
  };

  // Mutate to worst-case Shadow Pilot Sprawl
  elements.get('gd-dxp-stack').value = 'Multi-DXP / Other';
  elements.get('gd-pod-count').value = '8';
  elements.get('gd-tier-role').checked = true;
  elements.get('gd-ctrl-owner').value = '1';
  elements.get('gd-ctrl-finops').value = '1';
  elements.get('gd-ctrl-killswitch').value = '1';
  elements.get('gd-ctrl-perimeter').value = '1';
  sandbox.window.updateGartnerDiagnostic(true);
  const worstCase = {
    score: elements.get('gd-score-total').textContent,
    stage: elements.get('gd-maturity-stage').textContent,
    exposure: elements.get('gd-exposure-amount').textContent
  };

  // Mutate to Governed Enterprise
  elements.get('gd-dxp-stack').value = 'Contentful';
  elements.get('gd-pod-count').value = '4';
  elements.get('gd-ctrl-owner').value = '5';
  elements.get('gd-ctrl-finops').value = '5';
  elements.get('gd-ctrl-killswitch').value = '4';
  elements.get('gd-ctrl-perimeter').value = '5';
  sandbox.window.updateGartnerDiagnostic(true);
  const highCase = {
    score: elements.get('gd-score-total').textContent,
    stage: elements.get('gd-maturity-stage').textContent,
    exposure: elements.get('gd-exposure-amount').textContent
  };

  sandbox.window.filterGartnerPriorities('finops');
  const filterPass =
    gpRows[0].classList.contains('hidden') &&
    !gpRows[1].classList.contains('hidden') &&
    gpRows[2].classList.contains('hidden');

  sandbox.window.prefillTriageFromDiagnostic();
  const triagePreviewAttached = !elements.get('triage-diag-preview').classList.contains('hidden');

  elements.get('triage-booking-form').listeners.submit[0]({ preventDefault() {} });
  sandbox.window.openExecutiveOnePager();
  const stampShown = !elements.get('onepager-diag-stamp').classList.contains('hidden');
  const stampText = elements.get('onepager-stamp-text').textContent;
  sandbox.window.printExecutiveOnePager();

  return {
    baseline,
    worstCase,
    highCase,
    filterPass,
    triagePreviewAttached,
    stampShown,
    stampText,
    printed,
    capturedPayloadSample: capturedPayload
  };
}

const sim = runFunctionalSimulation();

const consoleQaSnippet = `(() => {
  const vw = window.innerWidth;
  const overflowX = document.documentElement.scrollWidth > window.innerWidth;
  const header = document.querySelector('header');
  const brand = document.querySelector('header a');
  const nav = document.querySelector('header nav');
  const brandBox = brand?.getBoundingClientRect();
  const navBox = nav?.getBoundingClientRect();
  const headerCollision = !!(brandBox && navBox && navBox.width > 0 && brandBox.right > navBox.left);
  const brokenImages = [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src);
  const triageFieldCount = document.querySelectorAll('#triage-booking-form input, #triage-booking-form select, #triage-booking-form textarea').length;
  const scoreBefore = document.getElementById('gd-score-total')?.textContent;
  const slider = document.getElementById('gd-ctrl-finops');
  if (slider) { slider.value = '5'; slider.dispatchEvent(new Event('input')); }
  const scoreAfter = document.getElementById('gd-score-total')?.textContent;
  if (slider) { slider.value = '1'; slider.dispatchEvent(new Event('input')); }
  window.prefillTriageFromDiagnostic?.();
  const triageAttached = !document.getElementById('triage-diag-preview')?.classList.contains('hidden');
  window.closeTriageModal?.();
  window.openExecutiveOnePager?.(true);
  const onePagerStamp = document.getElementById('onepager-stamp-text')?.textContent;
  window.closeExecutiveOnePager?.();
  const report = {
    viewportWidth: vw,
    overflowX,
    headerCollision,
    brokenImagesCount: brokenImages.length,
    brokenImages,
    sectionCount: document.querySelectorAll('section[id]').length,
    triageFieldCount,
    scoreReactive: scoreBefore !== scoreAfter ? scoreBefore + ' -> ' + scoreAfter : 'UNCHANGED (' + scoreBefore + ')',
    triageAttached,
    onePagerStamp
  };
  console.table(report);
  console.log(JSON.stringify(report, null, 2));
  return report;
})();`;

const dossier = `# Continuum-DX Phase 1 Audit — QA Handoff Dossier

Generated: ${new Date().toISOString()}
Shared App URL: https://ais-pre-d2gxd5ycv6eiwamu4xayfb-309353613922.us-east5.run.app
Dev App URL: https://ais-dev-d2gxd5ycv6eiwamu4xayfb-309353613922.us-east5.run.app
Live QA Dossier URL: /qa-dossier.md

---

## 1. Automated Static & Functional Verification Results
- **index.html === public/index.html byte-sync**: ${isByteSynced ? 'PASS' : 'FAIL'}
- **Duplicate DOM IDs**: ${duplicateIds.length === 0 ? 'PASS (0 duplicates across ' + ids.length + ' IDs)' : 'FAIL: ' + duplicateIds.join(', ')}
- **Inline Script Syntax Checks**: ${scriptErrors.length === 0 ? 'PASS (' + inlineScripts.length + ' scripts clean)' : 'FAIL: ' + scriptErrors.join('; ')}
- **Visible "-- / 100" Placeholders**: ${visiblePlaceholders.length === 0 ? 'PASS (0 found)' : 'FAIL (' + visiblePlaceholders.length + ' found)'}
- **Animated Status Dots (animate-pulse/ping)**: ${pulseOccurrences.length === 0 ? 'PASS (0 found)' : 'FAIL (' + pulseOccurrences.length + ' found)'}
- **Scoping Modal Field Cap (<= 3 user inputs)**: ${triageInputs <= 3 ? 'PASS (' + triageInputs + ' fields: Email, Role, Start Window)' : 'FAIL (' + triageInputs + ' fields)'}
- **Sequential Sections (${sections.length} total)**: ${sections.join(' -> ')}

### Diagnostic Engine & Conversion Simulation
- **Default Baseline**: Score \`${sim.baseline.score}/100\` (${sim.baseline.stage}) | 70/20/10: \`${sim.baseline.moat}\`, \`${sim.baseline.spine}\`, \`${sim.baseline.model}\` | Exposure: \`${sim.baseline.exposure}\`
- **Worst-Case (Multi-DXP, 8 Pods, Role Agents ON, Controls=1)**: Score \`${sim.worstCase.score}/100\` (${sim.worstCase.stage}) | Exposure: \`${sim.worstCase.exposure}\`
- **High-Maturity (Contentful, 4 Pods, Controls=4-5)**: Score \`${sim.highCase.score}/100\` (${sim.highCase.stage}) | Exposure: \`${sim.highCase.exposure}\`
- **Priority Filter (finops)**: ${sim.filterPass ? 'PASS' : 'FAIL'}
- **Scoping Modal Diagnostic Auto-Attach**: ${sim.triagePreviewAttached ? 'PASS' : 'FAIL'}
- **Printable 1-Page Executive Brief Dynamic Stamp**: ${sim.stampShown ? 'PASS (' + sim.stampText + ')' : 'FAIL'}
- **Print Handler Trigger**: ${sim.printed ? 'PASS' : 'FAIL'}

---

## 2. Architecture & Feature Map to Verify
1. **Top Bar & Nav Spacing (768px–1440px & <768px)**:
   - \`CONTINUUM-DX\` brand wordmark has \`flex-shrink-0 whitespace-nowrap\` moat + \`gap-x-8\` spacing.
   - 4 concise links (\`Priorities\`, \`Diagnostic\`, \`Cadence\`, \`Scope\`) + primary \`Book Scoping Triage\` CTA.
2. **Hero Section (\`#hero\`)**:
   - Eyebrow: \`PHASE 1: 3-WEEK AI DXMM READINESS AUDIT\`
   - 3-column fact strip: \`$45,000 Fixed Fee\`, \`3 Weeks\`, \`VP / Director DXP Budget\`.
   - Primary CTA (\`Book 30-Min Scoping & Exposure Triage\`), Secondary CTA (\`Run 90-Second Readiness Diagnostic\`), and \`View Printable 1-Page Executive Brief (For CIO / CFO Sharing)\`.
3. **Section 01 — Gartner Dec 2 Priority Mapping (\`#gartner-priorities\`)**:
   - Interactive filter tabs (\`All 3 Priorities\`, \`1. Govern by Role\`, \`2. AI FinOps\`, \`3. Control Layer\`) + 3-column matrix (\`Priority | What We Audit | Decision You Unlock\`).
4. **Section 02 — AI DXMM & Gartner Readiness Diagnostic (\`#gartner-diagnostic\`)**:
   - Inputs: Primary DXP Stack select, Pods slider (1–10), Gartner 3 Agent Tier checkboxes, 4 Control Maturity sliders (1–5).
   - Live outputs: 0–100 Score + Maturity Stage 1–5 badge, 70/20/10 bars, Modeled Annual Exposure with formula breakdown, Top 3 dynamic Risk Flags, \`Pre-Fill 30-Min Scoping Call with My Diagnostic Results\`, and \`Stamp Score onto 1-Page Executive Brief\`.
5. **Section 03 — 3-Week Execution Cadence + Authority + Alignment Note (\`#audit-cadence\`)**:
   - Week 1–3 timeline, Sean Rusinko authority strip, and Gartner alignment note (also in \`<footer>\`).
6. **Sections 04–12**:
   - Sequential numbering across \`#dilemma\` (04), \`#space-between\` (05), \`#methodology\` S-Curve (06), \`#overlay-model\` (07), \`#verified-outcomes\` (08), \`#keynote\` 15-beat player (09), \`#platforms\` (10), \`#leadership\` Field Practice + lightbox (11), \`#diagnostic-intake\` (12).
7. **Low-Friction Scoping Modal (\`#triage-booking-modal\`)**:
   - Strictly 3 user fields (Work Email, Role/Title, Preferred Start Window).
   - Collapsible \`<details id="triage-diag-preview">\` auto-attached if diagnostic ran.
   - Confirmation view shows 3-step \`What Happens Next\` summary + \`POST /api/partner-inquiry\` + \`mailto:sean@continuum-dx.com\` fallback.
8. **Printable 1-Page Executive Brief (\`#onepager-modal\`)**:
   - Triggered from Hero, Mobile Menu, Footer, and Diagnostic CTA.
   - Single US Letter print stylesheet (\`@media print\` \`body.printing-onepager\`), zero nav chrome, dynamic \`Prepared for [DXP Stack] — Readiness Score: [XX]/100\` stamp.

---

## 3. Browser DevTools Console Smoke Test (Run on Live Site)
Open Chrome DevTools Console on the live Shared App URL, paste and press Enter, then paste the JSON output into Gemini:

\`\`\`js
${consoleQaSnippet}
\`\`\`
`;

fs.writeFileSync(outputPath, dossier, 'utf8');
console.log('Generated QA dossier:', outputPath);
console.log('Byte sync:', isByteSynced, '| Duplicate IDs:', duplicateIds.length, '| Script errors:', scriptErrors.length);
console.log('Simulation baseline:', sim.baseline.score, '| High:', sim.highCase.score, '| Worst:', sim.worstCase.score);
