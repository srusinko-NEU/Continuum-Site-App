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

const deadIdsRemoved = ['whitepaper-modal', 'sample-artifact-modal', 'framework-deepdive-view', 'field-lightbox-modal', 'diagnostic-intake', 'sync-cues-panel', 'sync-cues-toggle-btn']
  .filter((id) => ids.includes(id));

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

// 2. Functional Simulation of Diagnostic, Drawers, S-Curve, Triage Modal & One-Pager
function runFunctionalSimulation() {
  const elements = new Map();
  function makeEl(id, init = {}) {
    const obj = {
      id,
      value: init.value || '',
      checked: !!init.checked,
      paused: false,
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
      click() {},
      play() { this.paused = false; return Promise.resolve(); },
      pause() { this.paused = true; }
    };
    elements.set(id, obj);
    return obj;
  }

  [
    ['hero-ambient-video'],
    ['hero-motion-toggle'],
    ['hero-motion-label', { textContent: 'Pause Motion' }],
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
    ['gd-exec-brief'],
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
    ['onepager-stamp-sub'],
    ['arch-spec-drawer', { classes: ['hidden'] }],
    ['arch-spec-panel', { classes: ['translate-x-full'] }],
    ['arch-drawer-panel-blueprint'],
    ['arch-drawer-panel-dxmm', { classes: ['hidden'] }],
    ['arch-drawer-tab-blueprint'],
    ['arch-drawer-tab-dxmm'],
    ['arch-tab-cto'],
    ['arch-tab-cmo'],
    ['arch-70-badge'], ['arch-70-title'], ['arch-70-desc'], ['arch-70-tags'],
    ['arch-20-badge'], ['arch-20-title'], ['arch-20-desc'], ['arch-20-tags'],
    ['arch-10-badge'], ['arch-10-title'], ['arch-10-desc'], ['arch-10-tags'],
    ['detail-stage-badge'], ['detail-stage-title'], ['detail-stage-metric'],
    ['detail-stage-op'], ['detail-stage-stack'], ['detail-stage-risk'],
    ['stage-btn-1'], ['stage-btn-2'], ['stage-btn-3'], ['stage-btn-4'], ['stage-btn-5'],
    ['stage-node-halo-1'], ['stage-node-halo-2'], ['stage-node-halo-3'], ['stage-node-halo-4'], ['stage-node-halo-5'],
    ['stage-node-ring-1'], ['stage-node-ring-2'], ['stage-node-ring-3'], ['stage-node-ring-4'], ['stage-node-ring-5'],
    ['stage-node-num-1'], ['stage-node-num-2'], ['stage-node-num-3'], ['stage-node-num-4'], ['stage-node-num-5'],
    ['stage-mob-1'], ['stage-mob-2'], ['stage-mob-3'], ['stage-mob-4'], ['stage-mob-5'],
    ['stage-row-1'], ['stage-row-2'], ['stage-row-3'], ['stage-row-4'], ['stage-row-5'],
    ['scurve-seg-1'], ['scurve-seg-2'], ['scurve-seg-3'], ['scurve-seg-4'],
    ['commercial-scope-drawer', { classes: ['hidden'] }],
    ['commercial-scope-panel', { classes: ['translate-x-full'] }],
    ['comm-drawer-panel-phases'],
    ['comm-drawer-panel-matrix', { classes: ['hidden'] }],
    ['comm-drawer-tab-phases'],
    ['comm-drawer-tab-matrix'],
    ['section-tracker-pill', { classes: ['opacity-0', 'pointer-events-none'] }],
    ['section-tracker-text']
  ].forEach(([id, init]) => makeEl(id, init));

  let printed = false;
  let capturedPayload = null;
  const sandbox = {
    window: null,
    document: {
      body: { style: {}, classList: makeEl('body').classList },
      documentElement: { scrollHeight: 5000 },
      getElementById: (id) => elements.get(id) || null,
      querySelectorAll: () => [],
      createElement: () => makeEl('tmp'),
      addEventListener() {}
    },
    fetch: async (_url, opts) => {
      capturedPayload = JSON.parse(opts.body);
      return { ok: true, json: async () => ({ success: true }) };
    },
    requestAnimationFrame: (cb) => cb(),
    setTimeout,
    clearTimeout,
    console,
    encodeURIComponent
  };
  sandbox.window = sandbox;
  sandbox.window.print = () => { printed = true; };
  sandbox.window.addEventListener = () => {};
  sandbox.window.matchMedia = () => ({ matches: false });

  const targetScript = inlineScripts.find((m) => m[2].includes('updateGartnerDiagnostic'));
  vm.runInNewContext(targetScript[2], sandbox);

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

  // Slide-Over Drawers + CTO/CMO Switcher + S-Curve
  sandbox.window.openDrawer('arch', 'blueprint');
  const archDrawerOpened = !elements.get('arch-spec-drawer').classList.contains('hidden');
  sandbox.window.setArchPersona('cmo');
  const cmoPersonaSwitched = elements.get('arch-70-title').textContent.includes('Global Brand Guardrails');
  sandbox.window.switchArchDrawerTab('dxmm');
  sandbox.window.selectDxmmStage(5);
  const stage5Selected = elements.get('detail-stage-badge').textContent.includes('STAGE 05');
  sandbox.window.openDrawer('commercial', 'matrix');
  const commDrawerOpened = !elements.get('commercial-scope-drawer').classList.contains('hidden');
  const matrixTabActive = !elements.get('comm-drawer-panel-matrix').classList.contains('hidden');
  sandbox.window.closeDrawers(true);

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
    archDrawerOpened,
    cmoPersonaSwitched,
    stage5Selected,
    commDrawerOpened,
    matrixTabActive,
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
  window.openDrawer?.('arch', 'dxmm');
  const archOpen = !document.getElementById('arch-spec-drawer')?.classList.contains('hidden');
  window.openDrawer?.('commercial', 'phases');
  const commOpen = !document.getElementById('commercial-scope-drawer')?.classList.contains('hidden');
  window.closeDrawers?.(true);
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
    sections: [...document.querySelectorAll('section[id]')].map(s => s.id),
    archOpen,
    commOpen,
    triageFieldCount,
    scoreReactive: scoreBefore !== scoreAfter ? scoreBefore + ' -> ' + scoreAfter : 'UNCHANGED (' + scoreBefore + ')',
    triageAttached,
    onePagerStamp
  };
  console.table(report);
  console.log(JSON.stringify(report, null, 2));
  return report;
})();`;

const dossier = `# Continuum DX Advisory — QA Handoff Dossier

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
- **Retired Bloat & Dev Controls Removed**: ${deadIdsRemoved.length === 0 ? 'PASS (0 legacy modals or calibrator controls)' : 'FAIL: ' + deadIdsRemoved.join(', ')}
- **Scoping Modal Field Cap (<= 3 user inputs)**: ${triageInputs <= 3 ? 'PASS (' + triageInputs + ' fields: Email, Role, Start Window)' : 'FAIL (' + triageInputs + ' fields)'}
- **6-Section Conversion Funnel (${sections.length} sections)**: ${sections.join(' -> ')}

### Diagnostic, Drawer & Conversion Simulation
- **Default Baseline**: Score \`${sim.baseline.score}/100\` (${sim.baseline.stage}) | 70/20/10: \`${sim.baseline.moat}\`, \`${sim.baseline.spine}\`, \`${sim.baseline.model}\` | Exposure: \`${sim.baseline.exposure}\`
- **Worst-Case (Multi-DXP, 8 Pods, Role Agents ON, Controls=1)**: Score \`${sim.worstCase.score}/100\` (${sim.worstCase.stage}) | Exposure: \`${sim.worstCase.exposure}\`
- **High-Maturity (Contentful, 4 Pods, Controls=4-5)**: Score \`${sim.highCase.score}/100\` (${sim.highCase.stage}) | Exposure: \`${sim.highCase.exposure}\`
- **Slide-Over Architecture Spec Drawer + CTO/CMO + S-Curve Stage 05**: ${sim.archDrawerOpened && sim.cmoPersonaSwitched && sim.stage5Selected ? 'PASS' : 'FAIL'}
- **Slide-Over Commercial Scope Drawer + Matrix Tab**: ${sim.commDrawerOpened && sim.matrixTabActive ? 'PASS' : 'FAIL'}
- **Scoping Modal Diagnostic Auto-Attach**: ${sim.triagePreviewAttached ? 'PASS' : 'FAIL'}
- **Printable 1-Page Executive Brief Dynamic Stamp**: ${sim.stampShown ? 'PASS (' + sim.stampText + ')' : 'FAIL'}
- **Print Handler Trigger**: ${sim.printed ? 'PASS' : 'FAIL'}

---

## 2. Architecture & Feature Map (6-Section Funnel + 2 Proof Drawers)
1. **Top Bar & Nav Spacing (768px–1440px & <768px)**:
   - \`CONTINUUM-DX\` brand wordmark has \`flex-shrink-0 whitespace-nowrap\` moat + \`gap-x-8\` spacing.
   - 4 concise links (\`The Reality\`, \`Manifesto\`, \`Readiness Diagnostic\`, \`3-Week Audit\`) + \`Book Scoping Triage\` CTA.
2. **Section 01 — Editorial Hero (\`#hero\`)**:
   - Commercial hook headline, ambient cinema video w/ \`Pause Motion\` toggle & \`prefers-reduced-motion\`, primary \`Take 90-Second Readiness Diagnostic\`, secondary \`Watch the 2-Min Manifesto\`, and \`View Printable 1-Page Executive Brief (For CIO / CFO Sharing)\`.
3. **Section 02 — The Executive Reality (\`#reality\`)**:
   - Compact 4-stat Gartner December 2026 Benchmark Bar + 3-column Friction Strip (\`Pilot Sprawl\`, \`Integration Silos\`, \`Margin Rework\`) + 6-tile DXP & Foundation Stack trust strip.
4. **Section 03 — Manifesto & Founder Lineage (\`#manifesto\`)**:
   - Clean 2:07 *The Space Between* interactive Keynote stage (zero tap-calibrator dev controls) alongside Sean Rusinko founder credential badge (17 years enterprise delivery, Sitecore SBOS leadership).
5. **Section 04 — Interactive 90-Second Readiness Diagnostic (\`#diagnostic\`)**:
   - Live client-side scoring engine -> 0–100 score, Maturity Stage 1–5 badge, 70/20/10 bars, Modeled Annual Exposure formula, Top 3 dynamic Risk Flags, \`Pre-Fill 30-Min Scoping Call with My Results\`, \`Generate Tailored 1-Page CIO/CFO Brief\`, and trigger link for Architecture Proof Drawer.
6. **Section 05 — Phase 1: 3-Week AI DXMM Readiness Audit (\`#offer\`)**:
   - Commercial anchor (\`$45,000 Fixed Fee · 3 Weeks · Up to 3 Delivery Pods\`), compact 3-priority Gartner Audit matrix, 3-week cadence strip, and trigger link for Commercial Scope Drawer.
7. **Section 06 — High-Trust Scoping Closer (\`#scoping-closer\`)**:
   - Final \`Book 30-Min Scoping & Exposure Triage\` + \`View Printable 1-Page Executive Brief\` actions + Mutual NDA / direct-to-principal commitment.
8. **Slide-Over Proof Drawers**:
   - **Drawer 1 (\`#arch-spec-drawer\`)**: Tab A (70/20/10 CTO vs CMO switcher, Edge Control Plane SVG, JSON registry) & Tab B (5-Stage AI DXMM S-Curve + matrix table).
   - **Drawer 2 (\`#commercial-scope-drawer\`)**: Tab A (Full 3-Phase Roadmap $45K–$240K + Verified Enterprise Outcomes) & Tab B (5-column Competitive Overlay Comparison Matrix).
9. **Modals (\`#triage-booking-modal\`, \`#onepager-modal\`, \`#legal-modal\`)**:
   - 3-field Scoping Modal w/ auto-attached diagnostic preview & 3-step confirmation; Printable US Letter 1-Page Executive Brief w/ dynamic readiness stamp.

---

## 3. Browser DevTools Console Smoke Test (Run on Live Site)
Open Chrome DevTools Console on the live Shared App URL, paste and press Enter, then paste the JSON output into Gemini:

\`\`\`js
${consoleQaSnippet}
\`\`\`
`;

fs.writeFileSync(outputPath, dossier, 'utf8');
console.log('Generated QA dossier:', outputPath);
console.log('Byte sync:', isByteSynced, '| Duplicate IDs:', duplicateIds.length, '| Script errors:', scriptErrors.length, '| Sections:', sections.length);
console.log('Simulation baseline:', sim.baseline.score, '| High:', sim.highCase.score, '| Worst:', sim.worstCase.score);
