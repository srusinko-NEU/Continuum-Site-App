# Continuum DX Advisory — QA Handoff Dossier

Generated: 2026-12-25T00:12:49.151Z
Shared App URL: https://ais-pre-d2gxd5ycv6eiwamu4xayfb-309353613922.us-east5.run.app
Dev App URL: https://ais-dev-d2gxd5ycv6eiwamu4xayfb-309353613922.us-east5.run.app
Live QA Dossier URL: /qa-dossier.md

---

## 1. Automated Static & Functional Verification Results
- **index.html === public/index.html byte-sync**: PASS
- **Duplicate DOM IDs**: PASS (0 duplicates across 176 IDs)
- **Inline Script Syntax Checks**: PASS (2 scripts clean)
- **Visible "-- / 100" Placeholders**: PASS (0 found)
- **Animated Status Dots (animate-pulse/ping)**: PASS (0 found)
- **Retired Bloat & Dev Controls Removed**: PASS (0 legacy modals or calibrator controls)
- **Scoping Modal Field Cap (<= 3 user inputs)**: PASS (3 fields: Email, Role, Start Window)
- **6-Section Conversion Funnel (6 sections)**: hero -> reality -> manifesto -> diagnostic -> offer -> scoping-closer

### Diagnostic, Drawer & Conversion Simulation
- **Default Baseline**: Score `33/100` (Stage 2: Fragmented Departmental Pilots) | 70/20/10: `25 / 70`, `5 / 20`, `3 / 10` | Exposure: `$350K – $475K / yr`
- **Worst-Case (Multi-DXP, 8 Pods, Role Agents ON, Controls=1)**: Score `10/100` (Stage 1: Shadow Pilot Sprawl) | Exposure: `$1915K – $2590K / yr`
- **High-Maturity (Contentful, 4 Pods, Controls=4-5)**: Score `93/100` (Stage 5: Governed Autonomous Edge Mesh) | Exposure: `$150K – $200K / yr`
- **Slide-Over Architecture Spec Drawer + CTO/CMO + S-Curve Stage 05**: PASS
- **Slide-Over Commercial Scope Drawer + Matrix Tab**: PASS
- **Scoping Modal Diagnostic Auto-Attach**: PASS
- **Printable 1-Page Executive Brief Dynamic Stamp**: PASS (Prepared for Contentful — Readiness Score: 93/100)
- **Print Handler Trigger**: PASS

---

## 2. Architecture & Feature Map (6-Section Funnel + 2 Proof Drawers)
1. **Top Bar & Nav Spacing (768px–1440px & <768px)**:
   - `CONTINUUM-DX` brand wordmark has `flex-shrink-0 whitespace-nowrap` moat + `gap-x-8` spacing.
   - 4 concise links (`The Reality`, `Manifesto`, `Readiness Diagnostic`, `3-Week Audit`) + `Book Scoping Triage` CTA.
2. **Section 01 — Editorial Hero (`#hero`)**:
   - Commercial hook headline, ambient cinema video w/ `Pause Motion` toggle & `prefers-reduced-motion`, primary `Take 90-Second Readiness Diagnostic`, secondary `Watch the 2-Min Manifesto`, and `View Printable 1-Page Executive Brief (For CIO / CFO Sharing)`.
3. **Section 02 — The Executive Reality (`#reality`)**:
   - Compact 4-stat Gartner December 2026 Benchmark Bar + 3-column Friction Strip (`Pilot Sprawl`, `Integration Silos`, `Margin Rework`) + 6-tile DXP & Foundation Stack trust strip.
4. **Section 03 — Manifesto & Founder Lineage (`#manifesto`)**:
   - Clean 2:07 *The Space Between* interactive Keynote stage (zero tap-calibrator dev controls) alongside Sean Rusinko founder credential badge (17 years enterprise delivery, Sitecore SBOS leadership).
5. **Section 04 — Interactive 90-Second Readiness Diagnostic (`#diagnostic`)**:
   - Live client-side scoring engine -> 0–100 score, Maturity Stage 1–5 badge, 70/20/10 bars, Modeled Annual Exposure formula, Top 3 dynamic Risk Flags, `Pre-Fill 30-Min Scoping Call with My Results`, `Generate Tailored 1-Page CIO/CFO Brief`, and trigger link for Architecture Proof Drawer.
6. **Section 05 — Phase 1: 3-Week AI DXMM Readiness Audit (`#offer`)**:
   - Commercial anchor (`$45,000 Fixed Fee · 3 Weeks · Up to 3 Delivery Pods`), compact 3-priority Gartner Audit matrix, 3-week cadence strip, and trigger link for Commercial Scope Drawer.
7. **Section 06 — High-Trust Scoping Closer (`#scoping-closer`)**:
   - Final `Book 30-Min Scoping & Exposure Triage` + `View Printable 1-Page Executive Brief` actions + Mutual NDA / direct-to-principal commitment.
8. **Slide-Over Proof Drawers**:
   - **Drawer 1 (`#arch-spec-drawer`)**: Tab A (70/20/10 CTO vs CMO switcher, Edge Control Plane SVG, JSON registry) & Tab B (5-Stage AI DXMM S-Curve + matrix table).
   - **Drawer 2 (`#commercial-scope-drawer`)**: Tab A (Full 3-Phase Roadmap $45K–$240K + Verified Enterprise Outcomes) & Tab B (5-column Competitive Overlay Comparison Matrix).
9. **Modals (`#triage-booking-modal`, `#onepager-modal`, `#legal-modal`)**:
   - 3-field Scoping Modal w/ auto-attached diagnostic preview & 3-step confirmation; Printable US Letter 1-Page Executive Brief w/ dynamic readiness stamp.

---

## 3. Browser DevTools Console Smoke Test (Run on Live Site)
Open Chrome DevTools Console on the live Shared App URL, paste and press Enter, then paste the JSON output into Gemini:

```js
(() => {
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
})();
```
