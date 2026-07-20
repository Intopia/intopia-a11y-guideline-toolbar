/**
 * Intopia Accessibility Widget
 *
 * A floating toolbar that annotates the current page with accessibility
 * information: headings, images, and accessible names of interactive elements.
 *
 * Self-contained: injects its own styles and DOM. No external dependencies.
 *
 * Usage (plain HTML):
 *   <script src="https://cdn.jsdelivr.net/gh/Intopia/intopia-a11y-guideline-toolbar@main/intopia-accessibility-toolbar.js"></script>
 *
 * Usage (React / Vite / bundled projects):
 *   import './path/to/intopia-accessibility-toolbar.js';
 */
(function () {
  "use strict";
  // Prevent double-init
  if (window.__intopiaA11yWidget) return;
  window.__intopiaA11yWidget = true;
  // ---------- CSS injection ----------
  var CSS = `
  /* ===== Intopia Accessibility Widget ===== */
  :root {
    --aw-surface: #ffffff;
    --aw-surface-2: #f4f1f8;
    --aw-ink: #1c1326;
    --aw-line: #e6e1ee;
    --aw-active: #1c1326;
    --aw-active-ink: #ffffff;
    --aw-primary: #6d3ad0;
    --aw-accent: #1d4ed8;
    --aw-accent-ink: #ffffff;
    --aw-issue: #b42318;
    --aw-issue-ink: #ffffff;
    --aw-success: #15803d;
    --aw-success-ink: #ffffff;
  }
  .aw-widget {
    position: fixed;
    z-index: 10000;
    background: var(--aw-surface);
    border-radius: 16px;
    box-shadow:
      0 1px 2px rgba(20, 13, 35, 0.08),
      0 12px 32px rgba(20, 13, 35, 0.18),
      0 0 0 1px rgba(20, 13, 35, 0.04);
    padding: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
    user-select: none;
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 16px;
    line-height: 1.5;
    color: var(--aw-ink);
    box-sizing: border-box;
  }
  .aw-widget *, .aw-widget *::before, .aw-widget *::after,
  .aw-overlay *, .aw-overlay *::before, .aw-overlay *::after,
  .aw-modal *, .aw-modal *::before, .aw-modal *::after {
    box-sizing: border-box;
  }
  .aw-widget.is-vertical { flex-direction: column; }
  .aw-btn-remove {
    width: 44px; height: 44px;
    border: 1px solid #f5c6c1;
    border-radius: 10px;
    background: #fef3f2;
    color: var(--aw-issue);
    cursor: pointer;
    display: grid; place-items: center;
    position: relative;
    transition: background 0.12s ease, border-color 0.12s ease;
    padding: 0;
    font: inherit;
  }
  .aw-btn-remove:hover { background: #fee4e2; border-color: #f2a9a1; }
  .aw-btn-remove:focus-visible {
    outline: 2px solid var(--aw-issue);
    outline-offset: 2px;
  }
  .aw-btn-remove .aw-tooltip { background: var(--aw-issue); }
  .aw-brand {
    width: 40px; height: 40px;
    display: grid; place-items: center;
    flex-shrink: 0;
    margin: 0 2px 0 4px;
    border-radius: 8px;
    overflow: hidden;
  }
  .aw-brand img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .aw-widget.is-vertical .aw-brand { margin: 4px 0 2px; }
  .aw-grip {
    width: 44px; height: 44px;
    display: grid; place-items: center;
    cursor: grab;
    color: #8f84a0; /* 3.51:1 on the white toolbar (WCAG 1.4.11) */
    flex-shrink: 0;
    border-radius: 10px;
    background: transparent;
    border: 0;
    padding: 0;
    font: inherit;
    position: relative;
  }
  .aw-grip:hover { background: var(--aw-surface-2); color: var(--aw-ink); }
  .aw-grip:focus-visible {
    outline: 2px solid var(--aw-primary);
    outline-offset: 2px;
    color: var(--aw-ink);
  }
  .aw-grip:active { cursor: grabbing; }
  .aw-divider {
    width: 1px; height: 28px;
    background: var(--aw-line);
    flex-shrink: 0;
  }
  .aw-widget.is-vertical .aw-divider { width: 28px; height: 1px; }
  .aw-btn {
    width: 44px; height: 44px;
    border: 0;
    border-radius: 10px;
    background: var(--aw-surface);
    color: var(--aw-ink);
    cursor: pointer;
    display: grid; place-items: center;
    position: relative;
    transition: background 0.12s ease, color 0.12s ease;
    padding: 0;
    font: inherit;
  }
  .aw-btn:hover { background: var(--aw-surface-2); }
  .aw-btn:focus-visible {
    outline: 2px solid var(--aw-primary);
    outline-offset: 2px;
  }
  .aw-btn.is-active { background: var(--aw-active); color: var(--aw-active-ink); }
  .aw-btn[data-tool] { border: 1px solid var(--aw-line); }
  .aw-btn[data-tool].is-active { border-color: var(--aw-active); }
  .aw-tooltip {
    position: absolute;
    bottom: calc(100% + 10px);
    left: 50%; transform: translateX(-50%);
    background: #1c1326; color: #fff;
    font-size: 12px; font-weight: 500;
    padding: 6px 10px; border-radius: 6px;
    white-space: nowrap;
    opacity: 0; pointer-events: none;
    transition: opacity 0.15s ease;
  }
  .aw-btn:hover .aw-tooltip,
  .aw-btn:focus-visible .aw-tooltip,
  .aw-grip:hover .aw-tooltip,
  .aw-grip:focus-visible .aw-tooltip,
  .aw-btn-remove:hover .aw-tooltip,
  .aw-btn-remove:focus-visible .aw-tooltip,
  .aw-panel-iconbtn:hover .aw-tooltip,
  .aw-panel-iconbtn:focus-visible .aw-tooltip { opacity: 1; }
  .aw-panel-iconbtn .aw-tooltip {
    bottom: auto; left: auto;
    top: calc(100% + 6px);
    right: 0;
    transform: none;
  }
  .aw-widget.is-vertical .aw-tooltip {
    bottom: auto; left: calc(100% + 10px);
    top: 50%; transform: translateY(-50%);
  }
  .aw-count {
    position: absolute; top: -4px; right: -4px;
    background: var(--aw-primary); color: #fff;
    border-radius: 999px;
    font-size: 11px; font-weight: 700; line-height: 1;
    min-width: 18px; height: 18px;
    padding: 0 5px;
    display: grid; place-items: center;
    font-family: 'Geist Mono', ui-monospace, monospace;
  }
  .aw-check-badge {
    position: absolute; bottom: -4px; right: -4px;
    background: var(--aw-success); color: var(--aw-success-ink);
    border-radius: 999px;
    width: 16px; height: 16px;
    display: grid; place-items: center;
    box-shadow: 0 0 0 2px var(--aw-surface);
    pointer-events: none;
  }
  .aw-check-badge svg { width: 10px; height: 10px; }
  .aw-check-badge[hidden] { display: none; }
  /* ===== Annotations ===== */
  #aw-overlay-root { position: absolute; top: 0; left: 0; pointer-events: none; z-index: 9000; }
  .aw-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 9000; }
  .aw-outline {
    position: absolute;
    border: 2px solid var(--aw-accent);
    border-radius: 2px;
    box-shadow: 0 0 0 2px rgba(29, 78, 216, 0.12);
    pointer-events: none;
  }
  .aw-outline.is-issue,
  .aw-outline.is-error {
    border-color: var(--aw-issue);
    box-shadow: 0 0 0 2px rgba(180, 35, 24, 0.15);
  }
  .aw-outline.is-warning {
    border-color: #b26a00;
    box-shadow: 0 0 0 2px rgba(178, 106, 0, 0.18);
  }
  .aw-outline.is-success {
    border-color: #2E7D32;
    box-shadow: 0 0 0 2px rgba(46,125,50,0.18);
  }
  .aw-label {
    position: absolute;
    display: inline-flex; align-items: stretch;
    background: var(--aw-accent); color: var(--aw-accent-ink);
    font-family: 'Geist Mono', ui-monospace, monospace;
    font-size: 12px; font-weight: 600; line-height: 1;
    border-radius: 5px; white-space: nowrap;
    width: max-content; max-width: 460px;
    pointer-events: auto;
    box-shadow: 0 2px 6px rgba(0,0,0,0.22);
    overflow: hidden;
  }
  .aw-label.is-issue,
  .aw-label.is-error { background: var(--aw-issue); color: var(--aw-issue-ink); }
  .aw-label.is-warning { background: #b26a00; color: #fff; }
  .aw-label.is-success { background: #2E7D32; color: #fff; }
  .aw-label.is-dragging { box-shadow: 0 8px 24px rgba(0,0,0,0.35); z-index: 1; }
  .aw-label .lbl-drag,
  .aw-label .lbl-copy {
    background: transparent; border: 0;
    color: rgba(255,255,255,0.7);
    padding: 0 7px;
    display: grid; place-items: center;
    font: inherit;
    transition: background 0.12s ease, color 0.12s ease;
  }
  .aw-label .lbl-drag { cursor: grab; touch-action: none; }
  .aw-label.is-dragging .lbl-drag { cursor: grabbing; }
  .aw-label .lbl-copy { cursor: pointer; }
  .aw-label .lbl-drag:hover, .aw-label .lbl-copy:hover { background: rgba(255,255,255,0.18); color: #fff; }
  .aw-label .lbl-copy:focus-visible, .aw-label .lbl-drag:focus-visible {
    outline: 2px solid #fff; outline-offset: -2px;
  }
  .aw-label .lbl-copy.is-copied { color: #fff; background: rgba(255,255,255,0.22); }
  .aw-label .lbl-tag {
    align-self: center;
    background: rgba(255,255,255,0.22);
    border-radius: 3px;
    padding: 3px 6px;
    margin: 4px 0 4px 2px;
    font-weight: 700; letter-spacing: 0.02em;
  }
  .aw-label .lbl-txt {
    align-self: center;
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-weight: 500;
    padding: 5px 4px 5px 6px;
    max-width: 360px;
    white-space: normal; overflow-wrap: anywhere;
  }
  .aw-label .lbl-hex { white-space: nowrap; overflow-wrap: normal; }
  .aw-label .lbl-sep { width: 1px; background: rgba(255,255,255,0.22); margin: 3px 0; }
  .aw-toast {
    position: fixed;
    bottom: 144px; left: 50%; transform: translateX(-50%);
    background: #1c1326; color: #fff;
    padding: 10px 16px; border-radius: 10px;
    font-size: 13px; font-weight: 500;
    box-shadow: 0 6px 18px rgba(20,13,35,0.25);
    z-index: 10001;
    display: flex; align-items: center; gap: 10px;
    pointer-events: none;
    animation: aw-toast-in 0.18s ease;
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
  .aw-toast svg { color: #6cf2a4; }
  .aw-toast.has-close { pointer-events: auto; }
  .aw-toast .aw-toast-close {
    pointer-events: auto;
    margin-left: 4px; flex-shrink: 0;
    width: 26px; height: 26px;
    display: grid; place-items: center;
    border: 0; border-radius: 6px; padding: 0;
    background: rgba(255,255,255,0.12); color: #fff; cursor: pointer;
    font: inherit;
  }
  .aw-toast .aw-toast-close svg { color: #fff; width: 12px; height: 12px; }
  .aw-toast .aw-toast-close:hover { background: rgba(255,255,255,0.24); }
  .aw-toast .aw-toast-close:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  @keyframes aw-toast-in {
    from { opacity: 0; transform: translate(-50%, 8px); }
    to   { opacity: 1; transform: translate(-50%, 0); }
  }
  /* ===== Help modal ===== */
  .aw-modal-backdrop {
    position: fixed; inset: 0;
    background: rgba(20, 13, 35, 0.55);
    z-index: 10100;
    display: flex; align-items: center; justify-content: center;
    padding: 16px;
  }
  .aw-modal-backdrop[hidden] { display: none; }
  .aw-modal {
    background: var(--aw-surface); color: var(--aw-ink);
    border-radius: 12px;
    max-width: 520px; width: 100%;
    max-height: 90vh; overflow: auto;
    padding: 24px 28px;
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 15px; line-height: 1.5;
    position: relative;
    box-shadow: 0 12px 40px rgba(20, 13, 35, 0.35);
  }
  .aw-modal h1 { margin: 0 0 12px; font-size: 20px; font-weight: 700; padding-right: 40px; }
  .aw-modal h1:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 4px; border-radius: 4px; }
  .aw-modal h1:focus:not(:focus-visible) { outline: none; }
  .aw-modal h2 { margin: 18px 0 8px; font-size: 16px; font-weight: 700; }
  .aw-modal p { margin: 0 0 12px; }
  .aw-modal ul { margin: 0 0 12px; padding-left: 22px; list-style: disc outside; }
  .aw-modal li { margin: 6px 0; }
  .aw-modal strong { font-weight: 700; }
  .aw-modal a { color: var(--aw-accent); }
  .aw-modal a:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; border-radius: 2px; }
  .aw-modal-close {
    position: absolute; top: 14px; right: 14px;
    width: 36px; height: 36px;
    border: 0; border-radius: 8px;
    background: transparent;
    color: var(--aw-ink);
    cursor: pointer;
    display: grid; place-items: center;
    font: inherit;
  }
  .aw-modal-close:hover { background: var(--aw-surface-2); }
  .aw-modal-close:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-modal kbd {
    font-family: 'Geist Mono', ui-monospace, monospace;
    font-size: 0.85em;
    background: var(--aw-surface-2); border: 1px solid var(--aw-border, rgba(0,0,0,0.18));
    border-radius: 4px; padding: 1px 6px;
  }
  /* ===== Settings shortcut control ===== */
  .aw-setting { margin: 0 0 14px; }
  .aw-setting-label { display: block; font-weight: 600; margin-bottom: 8px; }
  .aw-setting-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .aw-shortcut-input {
    font: inherit; font-weight: 600; min-height: 32px;
    padding: 5px 10px; border-radius: 8px;
    border: 1px solid var(--aw-border, rgba(0,0,0,0.18));
    background: var(--aw-surface); color: var(--aw-ink);
    min-width: 12em;
  }
  .aw-shortcut-input:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-setting-btn {
    font: inherit; font-weight: 600; cursor: pointer;
    border: 1px solid var(--aw-border, rgba(0,0,0,0.18));
    background: var(--aw-surface); color: var(--aw-ink);
    border-radius: 8px; padding: 6px 12px;
  }
  .aw-setting-btn:hover { background: var(--aw-surface-2); }
  .aw-setting-btn:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-setting-hint { margin: 8px 0 0; font-size: 13px; opacity: 0.8; }
  .aw-setting-suffix { font-weight: 600; }
  .aw-setting input[type="number"] {
    font: inherit; width: 4.5em;
    padding: 5px 8px; border-radius: 8px;
    border: 1px solid var(--aw-border, rgba(0,0,0,0.18));
    background: var(--aw-surface); color: var(--aw-ink);
  }
  .aw-setting input[type="number"]:disabled { opacity: 0.5; }
  .aw-setting input[type="number"]:focus-visible,
  .aw-setting input[type="checkbox"]:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-setting input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--aw-primary); vertical-align: -2px; margin-right: 6px; }
  /* ===== Visually-hidden live region ===== */
  .aw-sr-only {
    position: absolute !important; width: 1px; height: 1px;
    padding: 0; margin: -1px; overflow: hidden;
    clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0;
  }
  /* ===== Results panel focus + shortcut hint ===== */
  .aw-panel-title:focus-visible { outline: 3px solid var(--aw-accent); outline-offset: 2px; border-radius: 4px; }
  .aw-panel-title:focus:not(:focus-visible) { outline: none; }
  .aw-panel-hint {
    padding: 6px 14px; font-size: 12px; opacity: 0.75;
    border-bottom: 1px solid var(--aw-border, rgba(0,0,0,0.1));
  }
  /* ===== Multi-line label slots ===== */
  .aw-label .lbl-txt-wrap {
    display: flex; flex-direction: column;
    white-space: normal; min-width: 0;
    gap: 2px;
    padding: 5px 4px 5px 6px;
    max-width: 400px;
    align-self: center;
  }
  .aw-label .lbl-txt-wrap .lbl-main {
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-weight: 500;
    white-space: normal; overflow-wrap: anywhere;
  }
  .aw-label .lbl-sub {
    font-family: 'Geist Mono', ui-monospace, monospace;
    font-size: 11px; font-weight: 500; line-height: 1.3;
    opacity: 0.85;
    white-space: normal; overflow-wrap: anywhere;
  }
  .aw-label .lbl-issue {
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 11px; font-weight: 500; line-height: 1.3;
    opacity: 0.95;
  }
  .aw-label .lbl-markup {
    font-family: 'Geist Mono', ui-monospace, monospace;
    font-size: 11px; line-height: 1.3;
    opacity: 0.7;
    word-break: break-all;
  }
  /* ===== Touch target circle ===== */
  .aw-tt-circle {
    position: absolute;
    pointer-events: none;
    overflow: visible;
  }
  /* ===== Leader-line drag handle ===== */
  .aw-line-grip {
    cursor: grab; touch-action: none;
    pointer-events: auto;
    transition: r 0.1s ease;
  }
  .aw-line-grip:hover { r: 7; }
  .aw-line-grip.is-dragging { cursor: grabbing; }
  /* ===== Results panel ===== */
  .aw-panel {
    position: fixed;
    background: var(--aw-surface); color: var(--aw-ink);
    border-radius: 12px;
    box-shadow:
      0 1px 2px rgba(20, 13, 35, 0.08),
      0 12px 32px rgba(20, 13, 35, 0.18),
      0 0 0 1px rgba(20, 13, 35, 0.04);
    font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 13px; line-height: 1.45;
    z-index: 9998;
    display: flex; flex-direction: column;
    max-width: 420px; min-width: 320px;
    max-height: 70vh;
    overflow: hidden;
  }
  .aw-panel[hidden] { display: none; }
  .aw-panel-header {
    display: flex; align-items: center; gap: 8px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--aw-line);
    background: var(--aw-surface-2);
    border-radius: 12px 12px 0 0;
  }
  .aw-panel-grip {
    width: 22px; height: 26px;
    border: 0; border-radius: 6px;
    background: transparent; color: #6b6276;
    cursor: grab; touch-action: none;
    display: grid; place-items: center;
    font: inherit;
    flex-shrink: 0;
  }
  .aw-panel-grip:hover { background: rgba(20,13,35,0.08); color: var(--aw-ink); }
  .aw-panel-grip:focus-visible {
    outline: 2px solid var(--aw-primary); outline-offset: 2px;
  }
  .aw-panel.is-dragging { box-shadow: 0 1px 2px rgba(20,13,35,0.08), 0 18px 44px rgba(20,13,35,0.28), 0 0 0 1px rgba(20,13,35,0.06); }
  .aw-panel.is-dragging .aw-panel-grip { cursor: grabbing; }
  .aw-panel-title {
    flex: 1;
    font-weight: 600; font-size: 13px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .aw-panel-actions { display: flex; gap: 4px; align-items: center; }
  .aw-panel-iconbtn {
    width: 30px; height: 30px;
    border: 0; border-radius: 7px;
    background: transparent; color: var(--aw-ink);
    cursor: pointer;
    display: grid; place-items: center;
    font: inherit;
    position: relative;
  }
  .aw-panel-iconbtn:hover { background: rgba(20,13,35,0.06); }
  .aw-panel-iconbtn:focus-visible {
    outline: 2px solid var(--aw-primary); outline-offset: 2px;
  }
  /* Render header icons as uniformly-sized centred blocks: the source SVGs
     declare varied sizes (13/14/16px) and non-square viewBoxes, which left
     them looking off-centre within the button's hover background. */
  .aw-panel-iconbtn svg { display: block; width: 15px; height: 15px; }
  .aw-panel-iconbtn.is-copied { color: var(--aw-primary); }
  .aw-panel-iconbtn.is-completed { color: var(--aw-success); background: var(--aw-surface-2); }
  /* Minimised state: collapse the panel to a single corner pill. */
  .aw-panel.is-minimized {
    min-width: auto; max-width: none; width: auto;
    max-height: none; overflow: visible;
  }
  .aw-panel.is-minimized .aw-panel-header,
  .aw-panel.is-minimized .aw-panel-hint,
  .aw-panel.is-minimized .aw-panel-body,
  .aw-panel.is-minimized .aw-panel-footer { display: none; }
  .aw-panel-mini { display: none; }
  .aw-panel.is-minimized .aw-panel-mini {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 12px;
    border: 0; border-radius: 12px;
    background: var(--aw-surface-2); color: var(--aw-ink);
    font: inherit; cursor: pointer;
  }
  .aw-panel.is-minimized .aw-panel-mini:hover { background: rgba(20,13,35,0.06); }
  .aw-panel.is-minimized .aw-panel-mini:focus-visible {
    outline: 2px solid var(--aw-primary); outline-offset: 2px;
  }
  .aw-panel-mini-icon { display: inline-flex; }
  .aw-panel-mini-icon svg, .aw-panel-mini-icon img { width: 20px; height: 20px; }
  .aw-panel-mini-expand { display: inline-flex; color: #6b6276; }
  .aw-panel-mini-expand svg { width: 16px; height: 16px; }
  .aw-panel-mini-count {
    display: inline-grid; place-items: center;
    min-width: 20px; height: 20px; padding: 0 6px;
    border-radius: 10px;
    background: var(--aw-primary); color: #fff;
    font-size: 12px; font-weight: 600; line-height: 1;
  }
  .aw-panel-mini-count.is-issue { background: var(--aw-issue); color: var(--aw-issue-ink); }
  .aw-panel-mini-count.is-warning { background: #b26a00; color: #fff; }
  .aw-panel-intro {
    margin: 0 0 8px;
    padding: 8px 10px;
    background: var(--aw-surface-2);
    border-radius: 6px;
    font-size: 12px; line-height: 1.45;
    color: var(--aw-ink);
  }
  .aw-panel-instructions { padding: 4px 4px 8px; }
  .aw-panel-instructions h3 { margin: 0 0 8px; font-size: 14px; font-weight: 600; }
  .aw-panel-instructions ol { margin: 0; padding-left: 20px; list-style: decimal outside; }
  .aw-panel-instructions li { margin-bottom: 6px; line-height: 1.45; font-size: 13px; }
  .aw-panel-body {
    overflow-y: auto;
    padding: 8px 12px 12px;
    display: flex; flex-direction: column; gap: 6px;
  }
  .aw-panel-footer {
    padding: 8px 12px;
    border-top: 1px solid var(--aw-line);
    font-size: 11px; color: #6b6276;
    background: var(--aw-surface-2);
    border-radius: 0 0 12px 12px;
  }
  .aw-panel-section {
    display: flex; flex-direction: column; gap: 2px;
    padding-top: 6px; margin-top: 4px;
    border-top: 1px solid var(--aw-line);
  }
  .aw-panel-section:first-of-type { border-top: 0; margin-top: 0; padding-top: 0; }
  .aw-panel-section-title {
    font-weight: 600; font-size: 11px;
    text-transform: uppercase; letter-spacing: 0.04em;
    color: #6b6276;
    margin: 0 0 4px;
    line-height: 1.45;
  }
  .aw-panel-cat-title {
    font-weight: 500; font-size: 12px;
    color: var(--aw-ink);
    margin: 4px 0 0;
    padding-top: 2px;
    line-height: 1.45;
  }
  .aw-panel-section-header {
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 4px;
  }
  .aw-panel-section-header .aw-panel-section-title { margin-bottom: 0; }
  .aw-panel-section-controls {
    display: flex; gap: 6px; align-items: center;
    margin-left: auto;
    font-size: 11px; color: #6b6276;
    cursor: pointer;
    user-select: none;
  }
  .aw-panel-section-controls input[type="checkbox"] {
    width: 14px; height: 14px;
    accent-color: var(--aw-primary);
    cursor: pointer;
    margin: 0;
  }
  .aw-panel-tier { color: var(--aw-issue); }
  .aw-panel-tier--review { color: #AD4E00; }
  .aw-panel-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .aw-panel-list li {
    margin: 0;
    padding: 0;
  }
  .aw-panel-row {
    display: flex; align-items: flex-start; gap: 8px;
    padding: 3px 0;
    cursor: pointer;
    font-size: 12px;
    position: relative;
    border-radius: 4px;
  }
  .aw-panel-row:hover { background: rgba(20,13,35,0.04); }
  .aw-panel-row > input[type="checkbox"] {
    width: 14px; height: 14px; cursor: pointer; flex-shrink: 0;
    margin-top: 2px;
    accent-color: var(--aw-primary);
  }
  .aw-panel-row-text {
    flex: 1; min-width: 0;
    overflow-wrap: anywhere;
  }
  .aw-panel-row-text.is-issue { color: var(--aw-issue); font-weight: 500; }
  /* Amber panel text. #AD4E00 is 5.43:1 on the white surface and 4.99:1 on the
     row hover background, so it clears 4.5:1 in both states. */
  .aw-panel-row-text.is-warning { color: #AD4E00; font-weight: 500; }
  .aw-row-highlight {
    flex-shrink: 0;
    width: 22px; height: 22px;
    border: 0; border-radius: 5px;
    background: transparent;
    color: #6b6276;
    cursor: pointer;
    display: grid; place-items: center;
    font: inherit;
    padding: 0;
  }
  .aw-row-highlight:hover { background: rgba(20,13,35,0.08); color: var(--aw-primary); }
  .aw-row-highlight:focus-visible {
    outline: 2px solid var(--aw-primary); outline-offset: 2px;
  }
  .aw-flash-outline {
    position: absolute;
    pointer-events: none;
    border: 3px solid var(--aw-primary);
    border-radius: 6px;
    z-index: 9500;
    animation:
      aw-flash-life 2.8s ease-out forwards,
      aw-flash-pulse 0.7s ease-in-out 4;
  }
  @keyframes aw-flash-life {
    0%   { opacity: 0; }
    8%   { opacity: 1; }
    85%  { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes aw-flash-pulse {
    0%, 100% { box-shadow: 0 0 0 3px rgba(109, 58, 208, 0.45); }
    50%      { box-shadow: 0 0 0 12px rgba(109, 58, 208, 0); }
  }
  .aw-panel-controls {
    display: flex; gap: 6px;
    padding-bottom: 4px;
  }
  .aw-panel-ctlbtn {
    border: 1px solid var(--aw-line);
    background: var(--aw-surface);
    color: var(--aw-ink);
    font: inherit;
    font-size: 11px;
    padding: 4px 8px;
    border-radius: 6px;
    cursor: pointer;
  }
  .aw-panel-ctlbtn:hover { background: var(--aw-surface-2); }
  .aw-panel-ctlbtn:focus-visible {
    outline: 2px solid var(--aw-primary); outline-offset: 2px;
  }
  /* Colour-contrast inline toolbar */
  .aw-panel--contrast { min-width: 400px; max-width: 480px; }
  .aw-contrast-row { display: flex; align-items: center; gap: 8px; }
  .aw-contrast-clear-row { justify-content: flex-end; margin-top: 4px; }
  .aw-contrast-heading {
    margin: 6px 0 4px;
    font-size: 13px; font-weight: 600;
  }
  .aw-color-swatch {
    width: 36px; height: 36px;
    border-radius: 8px; border: 1px solid var(--aw-line);
    padding: 0; background: transparent; cursor: pointer;
  }
  .aw-color-swatch:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-color-hex {
    font-family: 'Geist Mono', ui-monospace, monospace;
    font-weight: 700; font-size: 12px;
    min-width: 64px;
  }
  .aw-pick-btn {
    border: 1px solid var(--aw-line);
    background: var(--aw-surface); color: var(--aw-ink);
    border-radius: 8px;
    padding: 6px 10px;
    font: inherit; font-size: 12px; font-weight: 500;
    cursor: pointer;
  }
  .aw-pick-btn:hover { background: var(--aw-surface-2); }
  .aw-pick-btn:focus-visible { outline: 2px solid var(--aw-primary); outline-offset: 2px; }
  .aw-contrast-result {
    display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    font-size: 12px;
  }
  .aw-contrast-pill {
    padding: 3px 8px;
    border-radius: 999px;
    font-weight: 600; font-size: 11px;
  }
  .aw-contrast-pill.is-pass { background: #e6f4ea; color: #1f6a36; }
  .aw-contrast-pill.is-fail { background: #fee4e2; color: var(--aw-issue); }
  .aw-contrast-status {
    flex-basis: 100%;
    color: #6b6276; font-size: 11px;
    min-height: 14px;
  }
  /* Row tooltip (panel rows) */
  .aw-row-tooltip {
    position: fixed;
    background: #1c1326; color: #fff;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 12px; line-height: 1.4;
    max-width: 360px;
    z-index: 10050;
    pointer-events: auto;
    box-shadow: 0 6px 18px rgba(20,13,35,0.25);
  }
  .aw-row-tooltip[hidden] { display: none; }
  `;
  var styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);
  // ---------- SVG Icons ----------
  // Font Awesome Free 6 (Icons: CC BY 4.0, Code: MIT) — https://fontawesome.com/license/free
  var ICONS = {
    swirl:
      '<img src="https://cdn.jsdelivr.net/gh/Intopia/intopia-a11y-guideline-toolbar@main/assets/intopia-swirl.jpg" alt="" width="40" height="40" aria-hidden="true">',
    headings:
      '<svg width="22" height="22" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M0 64C0 46.3 14.3 32 32 32l48 0 48 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 112 224 0 0-112-16 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l48 0 48 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-16 0 0 144 0 176 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-48 0-48 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-144-224 0 0 144 16 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-48 0-48 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l16 0 0-176L48 96 32 96C14.3 96 0 81.7 0 64z"/></svg>',
    images:
      '<svg width="22" height="22" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M0 96C0 60.7 28.7 32 64 32l384 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zM323.8 202.5c-4.5-6.6-11.9-10.5-19.8-10.5s-15.4 3.9-19.8 10.5l-87 127.6L170.7 297c-4.6-5.7-11.5-9-18.7-9s-14.2 3.3-18.7 9l-64 80c-5.8 7.2-6.9 17.1-2.9 25.4s12.4 13.6 21.6 13.6l96 0 32 0 208 0c8.9 0 17.1-4.9 21.2-12.8s3.6-17.4-1.4-24.7l-120-176zM112 192a48 48 0 1 0 0-96 48 48 0 1 0 0 96z"/></svg>',
    names:
      '<svg width="22" height="22" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M0 80L0 229.5c0 17 6.7 33.3 18.7 45.3l176 176c25 25 65.5 25 90.5 0L418.7 317.3c25-25 25-65.5 0-90.5l-176-176c-12-12-28.3-18.7-45.3-18.7L48 32C21.5 32 0 53.5 0 80zm112 32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"/></svg>',
    contrast:
      '<svg width="22" height="22" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M448 256c0-106-86-192-192-192l0 384c106 0 192-86 192-192zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z"/></svg>',
    touch:
      '<svg width="22" height="22" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M448 256A192 192 0 1 0 64 256a192 192 0 1 0 384 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256zm256 80a80 80 0 1 0 0-160 80 80 0 1 0 0 160zm0-224a144 144 0 1 1 0 288 144 144 0 1 1 0-288zM224 256a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',
    keyboard:
      '<svg width="22" height="22" viewBox="0 0 576 512" fill="currentColor" aria-hidden="true"><path d="M64 64C28.7 64 0 92.7 0 128L0 384c0 35.3 28.7 64 64 64l448 0c35.3 0 64-28.7 64-64l0-256c0-35.3-28.7-64-64-64L64 64zM176 320l224 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-224 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm-72-72c0-8.8 7.2-16 16-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16zm88-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16c0-8.8 7.2-16 16-16zm72 16c0-8.8 7.2-16 16-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16zm88-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16c0-8.8 7.2-16 16-16zm72 16c0-8.8 7.2-16 16-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16zM120 144l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16c0-8.8 7.2-16 16-16zm72 16c0-8.8 7.2-16 16-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16zm88-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16c0-8.8 7.2-16 16-16zm72 16c0-8.8 7.2-16 16-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16zm88-16l16 0c8.8 0 16 7.2 16 16l0 16c0 8.8-7.2 16-16 16l-16 0c-8.8 0-16-7.2-16-16l0-16c0-8.8 7.2-16 16-16z"/></svg>',
    responsive:
      '<svg width="22" height="22" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M16 64C16 28.7 44.7 0 80 0L304 0c35.3 0 64 28.7 64 64l0 384c0 35.3-28.7 64-64 64L80 512c-35.3 0-64-28.7-64-64L16 64zM144 448c0 8.8 7.2 16 16 16l64 0c8.8 0 16-7.2 16-16s-7.2-16-16-16l-64 0c-8.8 0-16 7.2-16 16zM304 64L80 64l0 320 224 0 0-320z"/></svg>',
    panel:
      '<svg width="20" height="20" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-320c0-35.3-28.7-64-64-64L64 32zM96 96l320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L96 160c-17.7 0-32-14.3-32-32s14.3-32 32-32z"/></svg>',
    copyMd:
      '<svg width="14" height="14" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M192 0c-41.8 0-77.4 26.7-90.5 64L64 64C28.7 64 0 92.7 0 128L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-320c0-35.3-28.7-64-64-64l-37.5 0C269.4 26.7 233.8 0 192 0zm0 64a32 32 0 1 1 0 64 32 32 0 1 1 0-64zM112 192l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z"/></svg>',
    gripH:
      '<svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M128 136c0-22.1-17.9-40-40-40L40 96C17.9 96 0 113.9 0 136l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm32-192l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM288 328c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm32-192l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM448 328c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',
    gripV:
      '<svg width="14" height="14" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" style="transform:rotate(90deg)"><path d="M128 136c0-22.1-17.9-40-40-40L40 96C17.9 96 0 113.9 0 136l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm32-192l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM288 328c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm32-192l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM448 328c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',
    toVertical:
      '<svg width="20" height="20" viewBox="0 0 192 512" fill="currentColor" aria-hidden="true"><path d="M64 64c0-17.7-14.3-32-32-32S0 46.3 0 64L0 448c0 17.7 14.3 32 32 32s32-14.3 32-32L64 64zm128 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 384c0 17.7 14.3 32 32 32s32-14.3 32-32l0-384z"/></svg>',
    toHorizontal:
      '<svg width="20" height="20" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M32 288c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 288zm0-128c-17.7 0-32 14.3-32 32s14.3 32 32 32l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 160z"/></svg>',
    dragDots:
      '<svg width="10" height="14" viewBox="0 0 320 512" fill="currentColor" aria-hidden="true"><path d="M40 352l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0c-22.1 0-40-17.9-40-40l0-48c0-22.1 17.9-40 40-40zm192 0l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0c-22.1 0-40-17.9-40-40l0-48c0-22.1 17.9-40 40-40zM40 320c-22.1 0-40-17.9-40-40l0-48c0-22.1 17.9-40 40-40l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0zM232 192l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0c-22.1 0-40-17.9-40-40l0-48c0-22.1 17.9-40 40-40zM40 160c-22.1 0-40-17.9-40-40L0 72C0 49.9 17.9 32 40 32l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0zM232 32l48 0c22.1 0 40 17.9 40 40l0 48c0 22.1-17.9 40-40 40l-48 0c-22.1 0-40-17.9-40-40l0-48c0-22.1 17.9-40 40-40z"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M208 0L332.1 0c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9L448 336c0 26.5-21.5 48-48 48l-192 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48zM48 128l80 0 0 64-64 0 0 256 192 0 0-32 64 0 0 48c0 26.5-21.5 48-48 48L48 512c-26.5 0-48-21.5-48-48L0 176c0-26.5 21.5-48 48-48z"/></svg>',
    check:
      '<svg width="13" height="13" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/></svg>',
    checkLg:
      '<svg width="16" height="16" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true"><path d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/></svg>',
    remove:
      '<svg width="16" height="16" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"/></svg>',
    minimize:
      '<svg width="16" height="16" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M32 416c-17.7 0-32 14.3-32 32s14.3 32 32 32l448 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 416z"/></svg>',
    target:
      '<svg width="13" height="13" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M448 256A192 192 0 1 0 64 256a192 192 0 1 0 384 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256zm256 80a80 80 0 1 0 0-160 80 80 0 1 0 0 160zm0-224a144 144 0 1 1 0 288 144 144 0 1 1 0-288zM224 256a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',
    help: '<svg width="20" height="20" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM169.8 165.3c7.9-22.3 29.1-37.3 52.8-37.3l58.3 0c34.9 0 63.1 28.3 63.1 63.1c0 22.6-12.1 43.5-31.7 54.8L280 264.4c-.2 13-10.9 23.6-24 23.6c-13.3 0-24-10.7-24-24l0-13.5c0-8.6 4.6-16.5 12.1-20.8l44.3-25.4c4.7-2.7 7.6-7.7 7.6-13.1c0-8.4-6.8-15.1-15.1-15.1l-58.3 0c-3.4 0-6.4 2.1-7.5 5.3l-.4 1.2c-4.4 12.5-18.2 19-30.6 14.6s-19-18.2-14.6-30.6l.4-1.2zM224 352a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',
    settings:
      '<svg width="18" height="18" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M495.9 166.6c3.2 8.7 .5 18.4-6.4 24.6l-43.3 39.4c1.1 8.3 1.7 16.8 1.7 25.4s-.6 17.1-1.7 25.4l43.3 39.4c6.9 6.2 9.6 15.9 6.4 24.6c-4.4 11.9-9.7 23.3-15.8 34.3l-4.7 8.1c-6.6 11-14 21.4-22.1 31.2c-5.9 7.2-15.7 9.6-24.5 6.8l-55.7-17.7c-13.4 10.3-28.2 18.9-44 25.4l-12.5 57.1c-2 9.1-9 16.3-18.2 17.8c-13.8 2.3-28 3.5-42.5 3.5s-28.7-1.2-42.5-3.5c-9.2-1.5-16.2-8.7-18.2-17.8l-12.5-57.1c-15.8-6.5-30.6-15.1-44-25.4L83.1 425.9c-8.8 2.8-18.6 .3-24.5-6.8c-8.1-9.8-15.5-20.2-22.1-31.2l-4.7-8.1c-6.1-11-11.4-22.4-15.8-34.3c-3.2-8.7-.5-18.4 6.4-24.6l43.3-39.4C64.6 273.1 64 264.6 64 256s.6-17.1 1.7-25.4L22.4 191.2c-6.9-6.2-9.6-15.9-6.4-24.6c4.4-11.9 9.7-23.3 15.8-34.3l4.7-8.1c6.6-11 14-21.4 22.1-31.2c5.9-7.2 15.7-9.6 24.5-6.8l55.7 17.7c13.4-10.3 28.2-18.9 44-25.4l12.5-57.1c2-9.1 9-16.3 18.2-17.8C227.3 1.2 241.5 0 256 0s28.7 1.2 42.5 3.5c9.2 1.5 16.2 8.7 18.2 17.8l12.5 57.1c15.8 6.5 30.6 15.1 44 25.4l55.7-17.7c8.8-2.8 18.6-.3 24.5 6.8c8.1 9.8 15.5 20.2 22.1 31.2l4.7 8.1c6.1 11 11.4 22.4 15.8 34.3zM256 336a80 80 0 1 0 0-160 80 80 0 1 0 0 160z"/></svg>',
  };
  var TOOLS = [
    {
      id: "headings",
      label: "Headings",
      icon: ICONS.headings,
      wcag: "1.3.1 / 2.4.6",
      countNoun: "headings",
    },
    {
      id: "names",
      label: "Name, Role, Value",
      icon: ICONS.names,
      wcag: "4.1.2",
      countNoun: "name, role, value items",
    },
    {
      id: "images",
      label: "Images / Alt Text",
      icon: ICONS.images,
      wcag: "1.1.1",
      countNoun: "images",
    },
    {
      id: "contrast",
      label: "Colour Contrast",
      icon: ICONS.contrast,
      wcag: "1.4.3 / 1.4.11",
      interactive: true,
    },
    {
      id: "touch",
      label: "Touch Target",
      icon: ICONS.touch,
      wcag: "2.5.8",
      countNoun: "touch targets",
    },
    {
      id: "keyboard",
      label: "Keyboard",
      icon: ICONS.keyboard,
      wcag: "2.1.1 / 2.4.7",
      manual: true,
    },
    {
      id: "responsive",
      label: "Responsive",
      icon: ICONS.responsive,
      wcag: "1.4.10",
      manual: true,
    },
  ];
  // ---------- Helpers ----------
  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    var cs = window.getComputedStyle(el);
    if (
      cs.display === "none" ||
      cs.visibility === "hidden" ||
      cs.opacity === "0"
    )
      return false;
    if (r.width <= 1 && r.height <= 1) return false;
    var p = el.parentElement;
    while (p) {
      if (p.getAttribute && p.getAttribute("aria-hidden") === "true")
        return false;
      p = p.parentElement;
    }
    return true;
  }
  function pageRect(el) {
    var r = el.getBoundingClientRect();
    return {
      top: r.top + window.scrollY,
      left: r.left + window.scrollX,
      width: r.width,
      height: r.height,
    };
  }
  var WIDGET_SEL =
    ".aw-widget,.aw-overlay,.aw-toast,.aw-modal-backdrop,.aw-panel,.aw-row-tooltip";
  function isWidget(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest && el.closest(WIDGET_SEL)) return true;
    var root = el.getRootNode && el.getRootNode();
    if (
      root &&
      root.host &&
      root.host.classList &&
      root.host.classList.contains("aw-widget")
    )
      return true;
    return false;
  }
  function clip(s, n) {
    n = n || 80;
    if (!s) return "";
    s = s.replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  }
  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }
  // ---------- Deep DOM (shadow roots + same-origin iframes) ----------
  function querySelectorAllDeep(selector, root) {
    root = root || document;
    var out = [];
    function walk(node) {
      if (!node) return;
      // Skip the widget's own subtree
      if (
        node.host &&
        node.host.classList &&
        node.host.classList.contains("aw-widget")
      )
        return;
      var matches;
      try {
        matches = node.querySelectorAll ? node.querySelectorAll(selector) : [];
      } catch (e) {
        matches = [];
      }
      for (var i = 0; i < matches.length; i++) {
        var m = matches[i];
        if (!isWidget(m)) out.push(m);
      }
      var descendants;
      try {
        descendants = node.querySelectorAll ? node.querySelectorAll("*") : [];
      } catch (e) {
        descendants = [];
      }
      for (var j = 0; j < descendants.length; j++) {
        var d = descendants[j];
        if (isWidget(d)) continue;
        if (d.shadowRoot) walk(d.shadowRoot);
      }
      if (node.querySelectorAll) {
        var iframes;
        try {
          iframes = node.querySelectorAll("iframe");
        } catch (e) {
          iframes = [];
        }
        for (var k = 0; k < iframes.length; k++) {
          try {
            var doc = iframes[k].contentDocument;
            if (doc) walk(doc);
          } catch (e) {}
        }
      }
    }
    walk(root);
    return out;
  }
  var dom = {
    querySelectorAllDeep: querySelectorAllDeep,
    isVisible: isVisible,
    isElementVisible: isVisible,
    isWidget: isWidget,
    pageRect: pageRect,
  };
  // ---------- Accessible name + role ----------
  var INTERACTIVE_ROLES = [
    "button",
    "link",
    "checkbox",
    "radio",
    "switch",
    "tab",
    "menuitem",
    "menuitemcheckbox",
    "menuitemradio",
    "option",
    "treeitem",
    "combobox",
    "listbox",
    "slider",
    "spinbutton",
    "searchbox",
    "textbox",
    "scrollbar",
  ];
  var STATE_ATTRS = [
    "aria-expanded",
    "aria-checked",
    "aria-pressed",
    "aria-selected",
    "aria-current",
    "aria-disabled",
    "aria-invalid",
    "aria-busy",
    "aria-required",
    "aria-readonly",
    "aria-haspopup",
    "aria-controls",
  ];
  // aria-* attributes already reflected in the computed accessible name, so not repeated as states.
  var STATE_SKIP_ATTRS = { "aria-label": 1, "aria-labelledby": 1 };
  var TEXT_INPUT_TYPES = {
    text: 1,
    email: 1,
    search: 1,
    tel: 1,
    url: 1,
    number: 1,
    date: 1,
    time: 1,
    "datetime-local": 1,
    month: 1,
    week: 1,
  };
  function getImplicitRole(el) {
    if (!el || el.nodeType !== 1) return null;
    var tag = el.tagName.toLowerCase();
    if (tag === "a") return el.hasAttribute("href") ? "link" : null;
    if (tag === "button" || tag === "summary") return "button";
    if (tag === "select") {
      if (el.multiple) return "listbox";
      var size = parseInt(el.getAttribute("size") || "0", 10);
      return size > 1 ? "listbox" : "combobox";
    }
    if (tag === "textarea") return "textbox";
    if (tag === "input") {
      var type = (el.getAttribute("type") || "text").toLowerCase();
      switch (type) {
        case "button":
        case "submit":
        case "reset":
        case "image":
          return "button";
        case "checkbox":
          return "checkbox";
        case "radio":
          return "radio";
        case "range":
          return "slider";
        case "number":
          return "spinbutton";
        case "search":
          return "searchbox";
        default:
          return "textbox";
      }
    }
    return null;
  }
  function getRole(el) {
    if (!el || el.nodeType !== 1) return null;
    var explicit = (el.getAttribute("role") || "").trim().split(/\s+/)[0];
    if (explicit) return explicit;
    return getImplicitRole(el);
  }
  function isInteractive(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName.toLowerCase();
    if (tag === "a" && el.hasAttribute("href")) return true;
    if (tag === "button" || tag === "summary") return true;
    if (
      tag === "input" &&
      (el.getAttribute("type") || "text").toLowerCase() !== "hidden"
    )
      return true;
    if (tag === "select" || tag === "textarea") return true;
    var role = (el.getAttribute("role") || "").trim();
    if (role && INTERACTIVE_ROLES.indexOf(role) >= 0) return true;
    if (el.hasAttribute("tabindex") && el.getAttribute("tabindex") !== "-1")
      return true;
    return false;
  }
  function textFromIdrefs(ids, refDoc) {
    refDoc = refDoc || document;
    return ids
      .split(/\s+/)
      .map(function (id) {
        var n = refDoc.getElementById ? refDoc.getElementById(id) : null;
        return n ? n.textContent || "" : "";
      })
      .join(" ")
      .trim();
  }
  function computeAccessibleName(el) {
    if (!el || el.nodeType !== 1) return { name: "", technique: "none" };
    var lb = el.getAttribute("aria-labelledby");
    if (lb) {
      var ownerDoc = el.ownerDocument || document;
      var t = textFromIdrefs(lb, ownerDoc);
      if (t) return { name: t, technique: "aria-labelledby" };
    }
    var al = el.getAttribute("aria-label");
    if (al && al.trim()) return { name: al.trim(), technique: "aria-label" };
    var tag = el.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
      if (el.labels && el.labels.length) {
        var lt = Array.from(el.labels)
          .map(function (l) {
            return (l.textContent || "").replace(/\s+/g, " ").trim();
          })
          .filter(Boolean)
          .join(" ")
          .trim();
        if (lt) return { name: lt, technique: "label" };
      }
      var ttl = el.getAttribute("title");
      if (ttl) return { name: ttl, technique: "title" };
      if (
        tag === "INPUT" &&
        /^(submit|button|reset)$/i.test(el.type) &&
        el.value
      )
        return { name: el.value, technique: "value" };
      var ph = el.getAttribute("placeholder");
      if (ph) return { name: ph, technique: "placeholder" };
      return { name: "", technique: "none" };
    }
    if (tag === "IMG") {
      var alt = el.getAttribute("alt");
      if (alt) return { name: alt, technique: "alt" };
      var imgTitle = el.getAttribute("title");
      if (imgTitle) return { name: imgTitle, technique: "title" };
      return { name: "", technique: "none" };
    }
    if (tag === "FIELDSET") {
      var lg = el.querySelector(":scope > legend");
      if (lg && lg.textContent.trim())
        return { name: lg.textContent.trim(), technique: "legend" };
    }
    if (tag === "TABLE") {
      var cap = el.querySelector(":scope > caption");
      if (cap && cap.textContent.trim())
        return { name: cap.textContent.trim(), technique: "caption" };
    }
    if (tag === "svg" || tag === "SVG") {
      var svgTitle = el.querySelector(":scope > title");
      if (svgTitle && svgTitle.textContent.trim())
        return { name: svgTitle.textContent.trim(), technique: "svg-title" };
    }
    if (isInteractive(el)) {
      var clone = el.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach(function (n) {
        n.remove();
      });
      var txt = (clone.textContent || "").replace(/\s+/g, " ").trim();
      if (txt) return { name: txt, technique: "contents" };
    }
    var elTitle = el.getAttribute("title");
    if (elTitle) return { name: elTitle, technique: "title" };
    return { name: "", technique: "none" };
  }
  function findNamedContainer(el) {
    var cur = el && el.parentElement;
    var depth = 0;
    while (cur && depth < 6) {
      var r = computeAccessibleName(cur);
      if (r.name) {
        return {
          el: cur,
          role: getRole(cur),
          tag: cur.tagName.toLowerCase(),
          name: r.name,
          technique: r.technique,
        };
      }
      cur = cur.parentElement;
      depth++;
    }
    return null;
  }
  function findNamedInteractiveAncestor(el) {
    var cur = el && el.parentElement;
    var depth = 0;
    while (cur && depth < 6) {
      if (isInteractive(cur)) {
        var r = computeAccessibleName(cur);
        if (r.name) return cur;
      }
      cur = cur.parentElement;
      depth++;
    }
    return null;
  }
  var accname = {
    compute: computeAccessibleName,
    getRole: getRole,
    getImplicitRole: getImplicitRole,
    isInteractive: isInteractive,
    findNamedContainer: findNamedContainer,
    findNamedInteractiveAncestor: findNamedInteractiveAncestor,
  };
  // Legacy aliases kept for buildPrompt and any external callers
  function accName(el) {
    return computeAccessibleName(el).name;
  }
  function accRole(el) {
    return getRole(el) || "generic";
  }
  // ---------- Contrast (WCAG sRGB → relative luminance → ratio) ----------
  function parseColor(c) {
    if (!c) return null;
    var s = String(c).trim();
    if (s.charAt(0) === "#") {
      var hex = s.slice(1);
      if (hex.length === 3)
        hex = hex
          .split("")
          .map(function (h) {
            return h + h;
          })
          .join("");
      if (hex.length !== 6) return null;
      var r = parseInt(hex.slice(0, 2), 16),
        g = parseInt(hex.slice(2, 4), 16),
        b = parseInt(hex.slice(4, 6), 16);
      if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
      return [r, g, b];
    }
    var m = s.match(/^rgba?\(([^)]+)\)$/i);
    if (m) {
      var parts = m[1].split(",").map(function (p) {
        return parseFloat(p);
      });
      if (parts.length < 3) return null;
      return [parts[0] | 0, parts[1] | 0, parts[2] | 0];
    }
    return null;
  }
  function relativeLuminance(rgb) {
    var s = rgb.map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
  }
  var contrast = {
    check: function (c1, c2) {
      var rgb1 = parseColor(c1),
        rgb2 = parseColor(c2);
      if (!rgb1 || !rgb2)
        return {
          ratio: 1,
          "AA Normal": false,
          "AA Large": false,
          "AAA Normal": false,
          "AAA Large": false,
        };
      var l1 = relativeLuminance(rgb1),
        l2 = relativeLuminance(rgb2);
      var lighter = Math.max(l1, l2),
        darker = Math.min(l1, l2);
      var ratio = (lighter + 0.05) / (darker + 0.05);
      return {
        ratio: ratio,
        "AA Normal": ratio >= 4.5,
        "AA Large": ratio >= 3,
        "AAA Normal": ratio >= 7,
        "AAA Large": ratio >= 4.5,
      };
    },
  };
  // ---------- Font icon detection (used by Images tool) ----------
  var FONT_ICON_PATTERNS = [
    /\bfa[srlbd]?\b/,
    /\bfa-[a-z]/,
    /\bmaterial-icons\b/,
    /\bmi\b/,
    /\bbi\b/,
    /\bbi-[a-z]/,
    /\bglyphicon\b/,
    /\bicon-[a-z]/,
    /\bionicon\b/,
    /\bion-[a-z]/,
    /\btk-[a-z]/,
    /\bflaticon-[a-z]/,
  ];
  function isFontIcon(el) {
    var cls = "";
    if (typeof el.className === "string") cls = el.className;
    else if (el.classList) {
      try {
        cls = Array.from(el.classList).join(" ");
      } catch (e) {
        cls = "";
      }
    }
    for (var i = 0; i < FONT_ICON_PATTERNS.length; i++) {
      if (FONT_ICON_PATTERNS[i].test(cls)) return true;
    }
    try {
      var c = window.getComputedStyle(el, "::before");
      var p = c && c.content;
      if (p && p !== "none" && p !== "normal" && p !== '""' && p !== "''")
        return true;
    } catch (e) {}
    return false;
  }
  // ---------- Selectors ----------
  // Comprehensive interactive selector matching the extension. Excludes <label>
  // (the touch-target scanner re-adds it because labels are real click targets).
  var INTERACTIVE = [
    "a[href]",
    "button",
    "summary",
    "input:not([type=hidden])",
    "select",
    "textarea",
    '[tabindex]:not([tabindex="-1"])',
    "[role=button]",
    "[role=link]",
    "[role=checkbox]",
    "[role=radio]",
    "[role=switch]",
    "[role=tab]",
    "[role=menuitem]",
    "[role=menuitemcheckbox]",
    "[role=menuitemradio]",
    "[role=option]",
    "[role=treeitem]",
    "[role=combobox]",
    "[role=listbox]",
    "[role=slider]",
    "[role=spinbutton]",
    "[role=searchbox]",
    "[role=textbox]",
    "[role=scrollbar]",
  ].join(",");
  // ---------- Scanners ----------
  // Each scanner returns an array of items shaped like:
  //   { el, rect, tag, label, isIssue, type?, subText?, issueText?, markupText?,
  //     circle?, dims?, category?, tier? }
  // Where type is 'error'|'warning'|'success'|'info' (drives outline/label colour).
  function scanHeadings() {
    var nodes = querySelectorAllDeep('h1,h2,h3,h4,h5,h6,[role="heading"]');
    var records = [];
    nodes.forEach(function (el) {
      if (!isVisible(el)) return;
      var role = el.getAttribute("role");
      var ariaLevelAttr = el.getAttribute("aria-level");
      var parsed = ariaLevelAttr != null ? parseInt(ariaLevelAttr, 10) : NaN;
      var hasValidAriaLevel = isFinite(parsed) && parsed >= 1;
      var level,
        isAriaLevel,
        isMissingAriaLevel = false;
      if (role === "heading") {
        level = hasValidAriaLevel ? parsed : 2;
        isAriaLevel = hasValidAriaLevel;
        isMissingAriaLevel = !hasValidAriaLevel;
      } else if (hasValidAriaLevel) {
        level = parsed;
        isAriaLevel = true;
      } else {
        level = parseInt(el.tagName.charAt(1), 10);
        isAriaLevel = false;
      }
      var text = (el.textContent || "").replace(/\s+/g, " ").trim();
      records.push({
        el: el,
        level: level,
        text: text,
        isAriaLevel: isAriaLevel,
        isMissingAriaLevel: isMissingAriaLevel,
        role: role,
      });
    });
    var h1Count = records.filter(function (r) {
      return r.level === 1;
    }).length;
    var prevLevel = 0;
    var out = [];
    records.forEach(function (r) {
      var issues = [];
      if (!r.text) issues.push("Empty heading");
      if (prevLevel > 0 && r.level > prevLevel + 1)
        issues.push("Skipped level (H" + prevLevel + " → H" + r.level + ")");
      if (r.level === 1 && h1Count > 1)
        issues.push("Multiple H1 elements (" + h1Count + " found)");
      if (r.isMissingAriaLevel)
        issues.push('role="heading" missing aria-level (defaults to H2)');
      prevLevel = r.level;
      // None of these heading checks (empty, skipped level, multiple H1,
      // role="heading" without aria-level) is a strict WCAG failure — they are
      // structural advisories, so flag them amber ('warning'), not red.
      var hasError = issues.length > 0;
      var type = !hasError ? "info" : "warning";
      var displayText = r.text ? clip(r.text, 60) : "(empty)";
      var pill = "H" + r.level + (r.isAriaLevel ? " (ARIA)" : "");
      // ARIA markup line, when relevant
      var usesAria =
        r.isAriaLevel || r.isMissingAriaLevel || r.role === "heading";
      var markupText = "";
      if (usesAria) {
        var parts = ["<" + r.el.tagName.toLowerCase()];
        if (r.role) parts.push('role="' + r.role + '"');
        var av = r.el.getAttribute("aria-level");
        if (av != null) parts.push('aria-level="' + av + '"');
        markupText = parts.join(" ") + ">";
      }
      out.push({
        el: r.el,
        rect: pageRect(r.el),
        tag: pill,
        label: displayText,
        isIssue: hasError,
        type: type,
        issueText: issues.join("; "),
        markupText: markupText,
        level: r.level,
        issues: issues,
        text: r.text,
      });
    });
    return out;
  }
  function maskPassword(value) {
    if (!value) return null;
    var len = value.length;
    return (
      new Array(Math.min(len, 12) + 1).join("•") +
      " (" +
      len +
      " char" +
      (len === 1 ? "" : "s") +
      ")"
    );
  }
  function optionLabel(opt) {
    if (!opt) return "";
    var lab = opt.getAttribute && opt.getAttribute("label");
    if (lab && lab.trim()) return lab.trim();
    return (opt.textContent || "").replace(/\s+/g, " ").trim();
  }
  function elementValue(el) {
    var tag = el.tagName.toLowerCase();
    if (tag === "input") {
      var type = (el.getAttribute("type") || "text").toLowerCase();
      if (type === "password") return maskPassword(el.value);
      if (type === "range") return el.value || null;
      if (TEXT_INPUT_TYPES[type]) return el.value || null;
      return null;
    }
    if (tag === "textarea") return el.value || null;
    if (tag === "select") {
      if (el.multiple) {
        var picks = [].map
          .call(el.selectedOptions, optionLabel)
          .filter(Boolean);
        return picks.length ? picks.join(", ") : null;
      }
      return optionLabel(el.options[el.selectedIndex]) || null;
    }
    if (
      el.hasAttribute("aria-valuetext") &&
      el.getAttribute("aria-valuetext").trim()
    )
      return el.getAttribute("aria-valuetext").trim();
    if (
      el.hasAttribute("aria-valuenow") &&
      el.getAttribute("aria-valuenow").trim()
    )
      return el.getAttribute("aria-valuenow").trim();
    return null;
  }
  function collectStates(el) {
    var out = [];
    var seen = {};
    // Known state attributes first, in a readable order, with empty -> true.
    STATE_ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var v = el.getAttribute(a);
      if (v === "") v = "true";
      out.push(a + "=" + v);
      seen[a] = 1;
    });
    // Then every other aria-* attribute on the element (show all), except those
    // that already feed the accessible name. Resolve idref descriptions to text.
    Array.prototype.forEach.call(el.attributes, function (attr) {
      var n = attr.name;
      if (n.indexOf("aria-") !== 0 || seen[n] || STATE_SKIP_ATTRS[n]) return;
      var v = attr.value === "" ? "true" : attr.value;
      var entry = n + "=" + v;
      if (
        (n === "aria-describedby" || n === "aria-errormessage") &&
        attr.value
      ) {
        var t = textFromIdrefs(attr.value, el.ownerDocument || document);
        if (t) entry += ' ("' + t + '")';
      }
      out.push(entry);
      seen[n] = 1;
    });
    if (el.tagName.toLowerCase() === "input") {
      var t = (el.getAttribute("type") || "").toLowerCase();
      if (t === "checkbox" || t === "radio")
        out.push("checked=" + (el.checked ? "true" : "false"));
    }
    if (el.hasAttribute("disabled")) out.push("disabled=true");
    return out;
  }
  function scanNames() {
    var nodes = querySelectorAllDeep(INTERACTIVE);
    var out = [];
    nodes.forEach(function (el) {
      if (el.disabled === true) return;
      if (!isVisible(el)) return;
      var role = getRole(el);
      var explicitOrImplicit = el.getAttribute("role")
        ? el.getAttribute("role").trim().split(/\s+/)[0]
        : getImplicitRole(el);
      var missingRole = !explicitOrImplicit;
      var nameResult = computeAccessibleName(el);
      var name = nameResult.name || "";
      var missingName = !name;
      var value = elementValue(el);
      var states = collectStates(el);
      var type = missingRole || missingName ? "error" : "info";
      var pill = missingRole ? "NO ROLE" : role;
      var displayName = missingName ? "(no accessible name)" : clip(name, 80);
      // Sub-text: value · states · <tag>
      var subParts = [];
      if (value) subParts.push("value=" + clip(value, 40));
      if (states.length) subParts.push(states.join(", "));
      if (missingRole) subParts.push("<" + el.tagName.toLowerCase() + ">");
      out.push({
        el: el,
        rect: pageRect(el),
        tag: pill,
        label: displayName,
        isIssue: missingRole || missingName,
        type: type,
        subText: subParts.join(" · "),
        missingRole: missingRole,
        missingName: missingName,
        name: name,
        value: value,
        states: states,
        role: role,
      });
    });
    return out;
  }
  // ----- Images / Alt Text classification -----
  var IMG_TIERS = [
    { id: "issue", label: "Issues" },
    { id: "review", label: "Needs review" },
  ];
  var IMG_CATEGORIES = [
    { id: "img-missing", label: "Images missing alt", tier: "issue" },
    {
      id: "svg-missing-name",
      label: 'SVGs marked role="img" without a name',
      tier: "issue",
    },
    { id: "svg-no-role", label: "SVGs without role or name", tier: "issue" },
    {
      id: "role-img-missing-name",
      label: 'role="img" without a name',
      tier: "issue",
    },
    {
      id: "font-icon-no-name",
      label: "Font icons missing name",
      tier: "issue",
    },
    {
      id: "img-suspect-alt",
      label: "Images with suspect alt text",
      tier: "review",
    },
    {
      id: "figure-no-name",
      label: "Figures missing description",
      tier: "review",
    },
    { id: "font-icon-text", label: "Font icons with text", tier: "review" },
    { id: "font-icon-title", label: "Font icons using title", tier: "review" },
    {
      id: "bg-undeclared",
      label: "Background images not declared",
      tier: "review",
    },
    { id: "img-alt", label: "Images with alt text", tier: "review" },
    { id: "img-decorative", label: "Decorative images", tier: "review" },
    { id: "svg-named", label: "SVGs with accessible name", tier: "review" },
    { id: "svg-hidden", label: "Hidden SVGs", tier: "review" },
    { id: "role-img-named", label: 'Named role="img"', tier: "review" },
    { id: "figure-named", label: "Figures with description", tier: "review" },
    { id: "font-icon-hidden", label: "Hidden font icons", tier: "review" },
    { id: "font-icon-named", label: "Named font icons", tier: "review" },
    {
      id: "font-icon-decorative",
      label: "Decorative font icons",
      tier: "review",
    },
    { id: "bg-hidden", label: "Hidden background images", tier: "review" },
    { id: "bg-named", label: "Named background images", tier: "review" },
  ];
  var MAX_ALT_LENGTH = 150;
  var SUSPECT_ALT_RE = /^[\w\-. ]+\.(png|jpg|jpeg|gif|webp|svg|bmp|avif)$/i;
  // PUA range for icon-font glyphs. Do NOT replace these with ASCII — they are
  // the actual codepoints icon fonts emit; if you "fix" them, real glyph text
  // gets flagged as content noise.
  var ICON_GLYPH_RE = /^[--�]/;
  function classifyImage(el, kind) {
    var tag = el.tagName.toLowerCase();
    if (tag === "img") {
      var altAttr = el.getAttribute("alt");
      if (altAttr === "") {
        return {
          type: "success",
          tier: "review",
          category: "img-decorative",
          pill: "Decorative image",
          label: "Empty alt — correctly marked decorative",
        };
      }
      var role = (el.getAttribute("role") || "").toLowerCase();
      if (role === "presentation" || role === "none") {
        return {
          type: "success",
          tier: "review",
          category: "img-decorative",
          pill: "Decorative image",
          label: 'role="' + role + '" — correctly marked decorative',
        };
      }
      if (altAttr === null) {
        return {
          type: "error",
          tier: "issue",
          category: "img-missing",
          pill: "Image missing alt",
          label: "No alt attribute — WCAG 1.1.1 failure",
        };
      }
      if (SUSPECT_ALT_RE.test(altAttr.trim())) {
        return {
          type: "warning",
          tier: "review",
          category: "img-suspect-alt",
          pill: "Filename as alt",
          label:
            'alt="' +
            clip(altAttr, 60) +
            '" — likely a filename, not a description',
        };
      }
      if (altAttr.length > MAX_ALT_LENGTH) {
        return {
          type: "warning",
          tier: "review",
          category: "img-suspect-alt",
          pill: "Alt over " + MAX_ALT_LENGTH + " chars",
          label:
            "alt is " +
            altAttr.length +
            " chars — consider a long description instead",
        };
      }
      return {
        type: "info",
        tier: "review",
        category: "img-alt",
        pill: "Image with alt",
        label: 'alt="' + clip(altAttr, 80) + '"',
      };
    }
    if (tag === "svg") {
      var svgRole = (el.getAttribute("role") || "").toLowerCase();
      var ariaLabel = el.getAttribute("aria-label");
      var ariaLabelledby = el.getAttribute("aria-labelledby");
      var titleEl = el.querySelector(":scope > title");
      var titleText = titleEl ? titleEl.textContent.trim() : null;
      if (svgRole === "presentation" || svgRole === "none") {
        return {
          type: "success",
          tier: "review",
          category: "svg-hidden",
          pill: "Hidden SVG",
          label: 'role="' + svgRole + '" — correctly hidden',
        };
      }
      if (el.getAttribute("aria-hidden") === "true") {
        return {
          type: "success",
          tier: "review",
          category: "svg-hidden",
          pill: "Hidden SVG",
          label: 'aria-hidden="true" — correctly hidden from AT',
        };
      }
      if (ariaLabel) {
        return {
          type: "info",
          tier: "review",
          category: "svg-named",
          pill: "SVG with aria-label",
          label: '"' + clip(ariaLabel, 80) + '"',
        };
      }
      if (ariaLabelledby) {
        var resolved = computeAccessibleName(el);
        return {
          type: "info",
          tier: "review",
          category: "svg-named",
          pill: "SVG with aria-labelledby",
          label: '"' + clip(resolved.name || "", 80) + '"',
        };
      }
      if (titleText) {
        return {
          type: "info",
          tier: "review",
          category: "svg-named",
          pill: "SVG with <title>",
          label: '"' + clip(titleText, 80) + '"',
        };
      }
      if (svgRole === "img") {
        return {
          type: "error",
          tier: "issue",
          category: "svg-missing-name",
          pill: "SVG missing name",
          label:
            'role="img" but no accessible name (aria-label, aria-labelledby, or <title>)',
        };
      }
      return {
        type: "error",
        tier: "issue",
        category: "svg-no-role",
        pill: "SVG missing role and name",
        label:
          'No role or accessible name — add role="img" + aria-label, or role="presentation" if decorative',
      };
    }
    if (kind === "role-img") {
      var nr = computeAccessibleName(el);
      if (nr.name) {
        return {
          type: "info",
          tier: "review",
          category: "role-img-named",
          pill: 'Named role="img"',
          label:
            '"' + clip(nr.name, 80) + '" via ' + (nr.technique || "unknown"),
        };
      }
      return {
        type: "error",
        tier: "issue",
        category: "role-img-missing-name",
        pill: 'role="img" without name',
        label: 'role="img" with no accessible name',
      };
    }
    if (tag === "input") {
      var inputAlt = el.getAttribute("alt");
      if (!inputAlt) {
        return {
          type: "error",
          tier: "issue",
          category: "img-missing",
          pill: "Image button missing alt",
          label: "Image button missing alt — WCAG 1.1.1 failure",
        };
      }
      return {
        type: "info",
        tier: "review",
        category: "img-alt",
        pill: "Image button with alt",
        label: 'alt="' + clip(inputAlt, 80) + '"',
      };
    }
    if (tag === "figure") {
      var figcap = el.querySelector(":scope > figcaption");
      var figAL = el.getAttribute("aria-label");
      var figALB = el.getAttribute("aria-labelledby");
      if (figcap) {
        return {
          type: "info",
          tier: "review",
          category: "figure-named",
          pill: "Figure with caption",
          label: 'figcaption: "' + clip(figcap.textContent.trim(), 60) + '"',
        };
      }
      if (figAL) {
        return {
          type: "info",
          tier: "review",
          category: "figure-named",
          pill: "Figure with name",
          label: 'aria-label: "' + clip(figAL, 60) + '"',
        };
      }
      if (figALB) {
        return {
          type: "info",
          tier: "review",
          category: "figure-named",
          pill: "Figure with name",
          label: 'aria-labelledby="' + figALB + '"',
        };
      }
      return {
        type: "warning",
        tier: "review",
        category: "figure-no-name",
        pill: "Figure missing description",
        label:
          "No figcaption or accessible name — add <figcaption> if image is informative",
      };
    }
    if (kind === "font-icon") {
      var fiAriaHidden = el.getAttribute("aria-hidden");
      var fiAriaLabel = el.getAttribute("aria-label");
      var fiRole = (el.getAttribute("role") || "").toLowerCase();
      var fiTitle = el.getAttribute("title");
      if (fiAriaHidden === "true") {
        var c = findNamedContainer(el);
        var suffix = c
          ? " — inside " + (c.role || c.tag) + ' "' + clip(c.name, 40) + '"'
          : "";
        return {
          type: "success",
          tier: "review",
          category: "font-icon-hidden",
          pill: "Hidden font icon",
          label: 'aria-hidden="true" — correctly hidden from AT' + suffix,
        };
      }
      if (fiAriaLabel) {
        return {
          type: "info",
          tier: "review",
          category: "font-icon-named",
          pill: "Font icon with aria-label",
          label: '"' + clip(fiAriaLabel, 60) + '"',
        };
      }
      if (fiRole === "img") {
        var fn = computeAccessibleName(el);
        if (fn.name)
          return {
            type: "info",
            tier: "review",
            category: "font-icon-named",
            pill: "Font icon with " + (fn.technique || "unknown"),
            label: '"' + clip(fn.name, 60) + '"',
          };
        return {
          type: "error",
          tier: "issue",
          category: "font-icon-no-name",
          pill: "Font icon missing name",
          label: 'role="img" with no accessible name — add aria-label',
        };
      }
      if (fiTitle) {
        return {
          type: "warning",
          tier: "review",
          category: "font-icon-title",
          pill: "Font icon using title",
          label:
            'title="' +
            clip(fiTitle, 60) +
            '" — title is unreliable for AT; use aria-label or aria-hidden="true"',
        };
      }
      var iconText = (el.textContent || "").trim();
      if (iconText.length > 0 && !ICON_GLYPH_RE.test(iconText)) {
        return {
          type: "warning",
          tier: "review",
          category: "font-icon-text",
          pill: "Font icon with text",
          label:
            'Has text "' +
            clip(iconText, 40) +
            '" — verify icon is decorative relative to label',
        };
      }
      var nc = findNamedContainer(el);
      if (nc) {
        return {
          type: "success",
          tier: "review",
          category: "font-icon-decorative",
          pill: "Decorative font icon",
          label:
            "Decorative inside named " +
            (nc.role || nc.tag) +
            ' "' +
            clip(nc.name, 40) +
            '" via ' +
            (nc.technique || "unknown") +
            ' — add aria-hidden="true" to suppress glyph announcement',
        };
      }
      return {
        type: "error",
        tier: "issue",
        category: "font-icon-no-name",
        pill: "Font icon missing name",
        label:
          "No aria-hidden or accessible name, and no named container found — screen readers may announce raw glyph characters",
      };
    }
    if (kind === "background") {
      var bgRole = (el.getAttribute("role") || "").toLowerCase();
      if (bgRole === "img") return null;
      var bgAL = el.getAttribute("aria-label");
      var bgAH = el.getAttribute("aria-hidden");
      if (bgAH === "true") {
        return {
          type: "success",
          tier: "review",
          category: "bg-hidden",
          pill: "Hidden background image",
          label: "Background image hidden from AT — confirm it is decorative",
        };
      }
      if (bgAL) {
        return {
          type: "info",
          tier: "review",
          category: "bg-named",
          pill: "Named background image",
          label: 'aria-label="' + clip(bgAL, 60) + '"',
        };
      }
      return {
        type: "warning",
        tier: "review",
        category: "bg-undeclared",
        pill: "Background image not declared",
        label:
          'Background image — if informative add role="img" + aria-label; if decorative add aria-hidden="true"',
      };
    }
    return null;
  }
  function scanImages() {
    var imgs = querySelectorAllDeep("img");
    var svgs = querySelectorAllDeep("svg");
    var roles = querySelectorAllDeep('[role="img"]');
    var inputs = querySelectorAllDeep('input[type="image"]');
    var figures = querySelectorAllDeep("figure");
    var bgEls = querySelectorAllDeep('[style*="background-image"]');
    var fontIcons = querySelectorAllDeep("i,span");
    var out = [];
    function push(el, kind) {
      if (!isVisible(el)) return;
      if (findNamedInteractiveAncestor(el)) return;
      var r = classifyImage(el, kind);
      if (!r) return;
      out.push({
        el: el,
        rect: pageRect(el),
        tag: r.pill,
        label: r.label,
        isIssue: r.tier === "issue",
        type: r.type,
        category: r.category,
        tier: r.tier,
      });
    }
    imgs.forEach(function (el) {
      push(el, "img");
    });
    svgs.forEach(function (el) {
      push(el, "svg");
    });
    roles.forEach(function (el) {
      var t = el.tagName.toLowerCase();
      if (t !== "img" && t !== "svg") push(el, "role-img");
    });
    inputs.forEach(function (el) {
      push(el, "input-image");
    });
    figures.forEach(function (el) {
      push(el, "figure");
    });
    bgEls.forEach(function (el) {
      push(el, "background");
    });
    fontIcons.forEach(function (el) {
      if (isFontIcon(el)) push(el, "font-icon");
    });
    return out;
  }
  // ----- Touch Target -----
  // Touch Target detection adapted from Steve Faulkner's Touch Target bookmarklet:
  // https://github.com/stevefaulkner/targetsize
  var TT_MIN_SIZE = 24;
  var TT_RADIUS = 12;
  function ttGetLabel(el) {
    var tag = el.tagName.toLowerCase();
    var type = el.getAttribute("type") || "";
    var tagStr = type ? tag + "[" + type + "]" : tag;
    var nr = computeAccessibleName(el);
    var name = nr && nr.name ? nr.name.replace(/\s+/g, " ").trim() : "";
    if (!name) name = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (name.length > 40) name = name.slice(0, 37) + "…";
    return name ? "<" + tagStr + '> "' + name + '"' : "<" + tagStr + ">";
  }
  // Is a <label> adjacent to its control in the DOM: siblings with only
  // whitespace between them (in document order, either direction)?
  function ttLabelAdjacent(label, ctrl) {
    if (label.parentNode !== ctrl.parentNode) return false;
    var a = label,
      b = ctrl;
    if (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING) {
      var t = a;
      a = b;
      b = t;
    }
    var n = a.nextSibling;
    while (n && n !== b) {
      if (n.nodeType === 1) return false; // element between
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim() !== "")
        return false; // non-ws text
      n = n.nextSibling;
    }
    return n === b;
  }
  // Build a scan entry (page-space rect + centre) from a viewport-space rect.
  function ttEntry(el, vr) {
    return {
      el: el,
      width: vr.width,
      height: vr.height,
      cx: vr.left + window.scrollX + vr.width / 2,
      cy: vr.top + window.scrollY + vr.height / 2,
      rect: {
        top: vr.top + window.scrollY,
        left: vr.left + window.scrollX,
        width: vr.width,
        height: vr.height,
      },
    };
  }
  function scanTouch() {
    // A control's touch target includes any associated <label> that forwards
    // clicks to it (WCAG 2.5.8). How the label is folded in depends on where it
    // sits relative to the control:
    //   - wrapping label ....... the label IS the target (it encloses the control)
    //   - for= label, adjacent . merge into one target (union of the two boxes)
    //   - for= label, detached . two separate targets (label measured on its own)
    var controls = querySelectorAllDeep(INTERACTIVE).filter(function (el) {
      if (el.disabled === true) return false;
      if (!isVisible(el)) return false;
      return true;
    });
    var separateLabels = new Set();
    var entries = [];
    controls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var left = r.left,
        top = r.top,
        right = r.right,
        bottom = r.bottom;
      var labels = el.labels; // labelable controls only; undefined otherwise
      if (labels) {
        for (var k = 0; k < labels.length; k++) {
          var lab = labels[k];
          if (!isVisible(lab)) continue; // skip sr-only / display:none labels
          if (lab.contains(el) || ttLabelAdjacent(lab, el)) {
            var lr = lab.getBoundingClientRect(); // merge: union the boxes
            if (lr.left < left) left = lr.left;
            if (lr.top < top) top = lr.top;
            if (lr.right > right) right = lr.right;
            if (lr.bottom > bottom) bottom = lr.bottom;
          } else {
            separateLabels.add(lab); // detached: its own target
          }
        }
      }
      entries.push(
        ttEntry(el, {
          left: left,
          top: top,
          width: right - left,
          height: bottom - top,
        }),
      );
    });
    separateLabels.forEach(function (lab) {
      var lr = lab.getBoundingClientRect();
      if (lr.width > 0 && lr.height > 0) entries.push(ttEntry(lab, lr));
    });
    entries = entries.filter(function (e) {
      return e.width > 0 && e.height > 0;
    });
    entries.forEach(function (e) {
      e.status =
        e.width >= TT_MIN_SIZE && e.height >= TT_MIN_SIZE
          ? "pass"
          : "spacing-pass";
    });
    for (var i = 0; i < entries.length; i++) {
      var a = entries[i];
      if (a.status === "pass") continue;
      for (var j = 0; j < entries.length; j++) {
        if (i === j) continue;
        var b = entries[j];
        var dx = a.cx - b.cx,
          dy = a.cy - b.cy;
        if (dx * dx + dy * dy < TT_MIN_SIZE * TT_MIN_SIZE) {
          a.status = "fail";
          break;
        }
      }
    }
    var out = [];
    entries.forEach(function (e) {
      var isFail = e.status === "fail";
      var type = isFail ? "error" : "success";
      var dims = Math.round(e.width) + "×" + Math.round(e.height);
      var pill = isFail
        ? dims
        : e.status === "spacing-pass"
          ? "Pass (spacing)"
          : "Pass";
      out.push({
        el: e.el,
        rect: e.rect,
        tag: pill,
        label: ttGetLabel(e.el),
        isIssue: isFail,
        type: type,
        subText:
          dims + (e.status === "spacing-pass" ? " (spacing exception)" : ""),
        circle: {
          radius: TT_RADIUS,
          fill: isFail ? "rgba(211,47,47,0.25)" : "rgba(46,125,50,0.2)",
          stroke: isFail ? "#D32F2F" : "#2E7D32",
          strokeWidth: isFail ? 1 : 2,
        },
        status: e.status,
        dims: { width: e.width, height: e.height },
      });
    });
    return out;
  }
  // Interactive tools (Colour Contrast) don't fit the scan-and-render model
  // — they have their own activate/deactivate hooks wired through the toolbar
  // lifecycle. SCANNERS only maps the four annotation-based tools.
  var SCANNERS = {
    headings: scanHeadings,
    names: scanNames,
    images: scanImages,
    touch: scanTouch,
  };
  var IS_INTERACTIVE_TOOL = { contrast: true };
  // ---------- Prompt builder ----------
  function cssPath(el) {
    if (!el || el.nodeType !== 1) return "";
    var escFn =
      window.CSS && window.CSS.escape
        ? window.CSS.escape
        : function (s) {
            return String(s).replace(/[^a-zA-Z0-9_-]/g, function (c) {
              return "\\" + c;
            });
          };
    if (el.id) return "#" + escFn(el.id);
    var parts = [];
    var cur = el;
    while (
      cur &&
      cur.nodeType === 1 &&
      cur !== document.body &&
      cur !== document.documentElement
    ) {
      var p = cur.tagName.toLowerCase();
      if (cur.id) {
        parts.unshift("#" + escFn(cur.id));
        break;
      }
      var parent = cur.parentElement;
      if (parent) {
        var same = Array.from(parent.children).filter(function (c) {
          return c.tagName === cur.tagName;
        });
        if (same.length > 1)
          p += ":nth-of-type(" + (same.indexOf(cur) + 1) + ")";
      }
      parts.unshift(p);
      cur = parent;
    }
    return parts.join(" > ");
  }
  function buildPrompt(item, tool) {
    var sel = cssPath(item.el);
    var tag = item.el.tagName.toLowerCase();
    var subject, guidance;
    if (tool === "headings") {
      var hdr = "<" + tag + '> heading "' + (item.text || item.label) + '"';
      subject = "the " + hdr;
      if (item.issues && item.issues.length) {
        guidance =
          "Advisories: " +
          item.issues.join("; ") +
          ". These are structural best-practice flags, not WCAG failures; review and adjust the heading structure or text if appropriate.";
      } else {
        guidance =
          "Consider whether the heading text and level are appropriate. <DESCRIBE THE CHANGE YOU WANT>.";
      }
    } else if (tool === "names") {
      if (item.missingRole) {
        subject = "the <" + tag + "> element (focusable but has no role)";
        guidance =
          'Give the element a real interactive role — use a semantic element like <button>, <a href>, <input>, or add role="button" / role="link" etc. so screen readers announce it correctly.';
      } else if (item.missingName) {
        subject =
          "the <" +
          tag +
          '> with role "' +
          item.role +
          '" (no accessible name)';
        guidance =
          "Add visible text, an aria-label, an aria-labelledby reference, or an associated <label>. WCAG 4.1.2 requires every interactive element to have a programmatic name.";
      } else {
        subject =
          "the <" +
          tag +
          '> with role "' +
          item.role +
          '" named "' +
          item.name +
          '"';
        guidance =
          "Confirm the accessible name is clear and matches the visible label for screen-reader users. <DESCRIBE THE CHANGE YOU WANT>.";
      }
    } else if (tool === "images") {
      var cat = item.category || "";
      if (cat === "img-missing") {
        subject = "the <img> element (missing alt attribute)";
        guidance =
          'Add alt="" if decorative, or alt="..." with a concise description if informative. WCAG 1.1.1.';
      } else if (cat === "svg-no-role" || cat === "svg-missing-name") {
        subject = "the <svg> element";
        guidance =
          'Add role="img" + aria-label (or <title>) if informative, or role="presentation"/aria-hidden="true" if decorative.';
      } else if (cat === "role-img-missing-name") {
        subject = 'the role="img" element';
        guidance =
          "Add an accessible name — aria-label, aria-labelledby, or visible text.";
      } else if (cat === "font-icon-no-name") {
        subject = "the font icon element";
        guidance =
          'Either add aria-hidden="true" if decorative, or give it an accessible name via aria-label (and role="img").';
      } else if (cat === "img-suspect-alt") {
        subject = "the <img>";
        guidance =
          "Replace the suspect alt text (looks like a filename or is too long) with a concise description of what the image conveys.";
      } else if (cat === "figure-no-name") {
        subject = "the <figure>";
        guidance =
          "Add a <figcaption> describing the image, or aria-label/aria-labelledby if a caption is not appropriate.";
      } else if (cat === "bg-undeclared") {
        subject = "the element with a CSS background image";
        guidance =
          'If informative, switch to an <img> with alt, or add role="img" + aria-label. If decorative, add aria-hidden="true".';
      } else if (cat === "img-decorative") {
        subject = "the decorative <img>";
        guidance =
          "Confirm it is decorative, or add descriptive alt text if it conveys information.";
      } else {
        subject = "the <" + tag + "> image element";
        guidance =
          "Confirm the accessible name/alt text accurately describes the image. <DESCRIBE THE CHANGE YOU WANT>.";
      }
    } else if (tool === "touch") {
      var dims = item.dims
        ? Math.round(item.dims.width) + "×" + Math.round(item.dims.height)
        : "?";
      subject = "the <" + tag + "> control " + (item.label || "");
      if (item.status === "fail") {
        guidance =
          "It is " +
          dims +
          " CSS pixels — under the WCAG 2.5.8 minimum of 24×24, and another target sits within 24 px (no spacing exception). Make the target at least 24×24 or add spacing around it.";
      } else if (item.status === "spacing-pass") {
        guidance =
          "It is " +
          dims +
          " CSS pixels (under 24×24) but passes via the spacing exception. Consider enlarging anyway for safer touch usability.";
      } else {
        guidance =
          "It is " +
          dims +
          " CSS pixels — passes WCAG 2.5.8. <DESCRIBE THE CHANGE YOU WANT, if any>.";
      }
    } else {
      // Fallback for any unrecognised tool
      subject = "the <" + tag + "> element";
      guidance = "<DESCRIBE THE CHANGE YOU WANT>.";
    }
    return (
      "Please edit " +
      subject +
      " in this page.\n\nCSS selector: " +
      sel +
      "\n\n" +
      guidance
    );
  }
  function edgePoint(rect, tx, ty) {
    var cx = rect.left + rect.width / 2,
      cy = rect.top + rect.height / 2;
    var dx = tx - cx,
      dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    var tX = dx !== 0 ? rect.width / 2 / Math.abs(dx) : Infinity;
    var tY = dy !== 0 ? rect.height / 2 / Math.abs(dy) : Infinity;
    var t = Math.min(tX, tY);
    return { x: cx + dx * t, y: cy + dy * t };
  }
  // ---------- State ----------
  var state = {
    tool: null,
    vertical: false,
    pos: null,
    items: [],
    offsets: new Map(),
    labelDims: new Map(),
    toastTimer: null,
    copiedTimer: null,
    moveAnnounceTimer: null, // Trailing debounce for keyboard-move live announcements
    modalOpen: false,
    modalReturnFocus: null,
    panelPos: null,
    panelVisible: false,
    panelMinimized: false,
    panelReturnFocus: null, // Toolbar button that opened the panel (focus returns here on close)
    hiddenItems: new Set(), // Item keys (toolId+index) the user has hidden via panel checkbox
    completed: new Set(), // Tool ids the user has marked as completed in this session
    // Cleanup callback registered by an interactive tool (Colour Contrast) at
    // activate-time. Called on tool-switch / removal.
    activeToolCleanup: null,
    activeModalEl: null, // The modal element currently open (help or settings)
    shortcut: null, // User-configurable "focus results panel" shortcut
    toast: { autoDismiss: true, delayMs: 4000 }, // User-configurable toast dismiss behaviour
  };
  // ---------- DOM refs ----------
  var widgetEl, overlayEl, toastEl, liveEl, modalBackdropEl, modalEl;
  var panelEl,
    panelTitleEl,
    panelBodyEl,
    panelHintEl,
    panelCopyBtn,
    panelCloseBtn,
    panelCompleteBtn,
    panelGripBtn,
    panelMinBtn,
    panelMaxBtn;
  var settingsBackdropEl, settingsModalEl, shortcutInputEl, helpShortcutEl;
  // ---------- Keyboard shortcut model ----------
  var DEFAULT_SHORTCUT = {
    ctrl: false,
    alt: true,
    shift: true,
    meta: false,
    code: "KeyR",
    key: "R",
  };
  var SHORTCUT_STORAGE_KEY = "intopiaA11yWidget.focusPanelShortcut";
  var pendingShortcut = null; // Captured-but-unsaved shortcut in the Settings field
  function cloneShortcut(s) {
    return {
      ctrl: !!s.ctrl,
      alt: !!s.alt,
      shift: !!s.shift,
      meta: !!s.meta,
      code: s.code,
      key: s.key,
    };
  }
  function loadShortcut() {
    try {
      var raw = window.localStorage.getItem(SHORTCUT_STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s.code === "string") return cloneShortcut(s);
      }
    } catch (e) {}
    return cloneShortcut(DEFAULT_SHORTCUT);
  }
  function saveShortcut(s) {
    try {
      window.localStorage.setItem(SHORTCUT_STORAGE_KEY, JSON.stringify(s));
    } catch (e) {}
  }
  // ---------- Toast preferences ----------
  var TOAST_STORAGE_KEY = "intopiaA11yWidget.toastSettings";
  var DEFAULT_TOAST = { autoDismiss: true, delayMs: 4000 };
  var TOAST_MIN_S = 1,
    TOAST_MAX_S = 60;
  function clampToastSeconds(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return DEFAULT_TOAST.delayMs / 1000;
    return Math.min(TOAST_MAX_S, Math.max(TOAST_MIN_S, n));
  }
  function loadToastSettings() {
    try {
      var raw = window.localStorage.getItem(TOAST_STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === "object") {
          return {
            autoDismiss: s.autoDismiss !== false,
            delayMs:
              clampToastSeconds((s.delayMs || DEFAULT_TOAST.delayMs) / 1000) *
              1000,
          };
        }
      }
    } catch (e) {}
    return {
      autoDismiss: DEFAULT_TOAST.autoDismiss,
      delayMs: DEFAULT_TOAST.delayMs,
    };
  }
  function saveToastSettings(s) {
    try {
      window.localStorage.setItem(TOAST_STORAGE_KEY, JSON.stringify(s));
    } catch (e) {}
  }
  function applyToastSettings(partial) {
    if ("autoDismiss" in partial)
      state.toast.autoDismiss = !!partial.autoDismiss;
    if ("delayMs" in partial) state.toast.delayMs = partial.delayMs;
    saveToastSettings(state.toast);
  }
  // Turn a KeyboardEvent.code/key into a short readable key label.
  function keyLabel(s) {
    var c = s.code || "";
    var m;
    if ((m = c.match(/^Key([A-Z])$/))) return m[1];
    if ((m = c.match(/^Digit(\d)$/))) return m[1];
    if ((m = c.match(/^Numpad(\d)$/))) return "Num " + m[1];
    var map = {
      Space: "Space",
      Enter: "Enter",
      Escape: "Esc",
      Backquote: "`",
      Minus: "-",
      Equal: "=",
      BracketLeft: "[",
      BracketRight: "]",
      Semicolon: ";",
      Quote: "'",
      Comma: ",",
      Period: ".",
      Slash: "/",
      Backslash: "\\",
      ArrowUp: "Up",
      ArrowDown: "Down",
      ArrowLeft: "Left",
      ArrowRight: "Right",
    };
    if (map[c]) return map[c];
    if (s.key && s.key.length === 1) return s.key.toUpperCase();
    return c || s.key || "?";
  }
  function formatShortcut(s) {
    if (!s) return "";
    var parts = [];
    if (s.ctrl) parts.push("Ctrl");
    if (s.alt) parts.push("Alt");
    if (s.shift) parts.push("Shift");
    if (s.meta) parts.push("Cmd");
    parts.push(keyLabel(s));
    return parts.join(" + ");
  }
  function shortcutHasModifier(s) {
    return !!(s && (s.ctrl || s.alt || s.shift || s.meta));
  }
  function matchesShortcut(e, s) {
    return (
      !!s &&
      e.code === s.code &&
      e.altKey === s.alt &&
      e.ctrlKey === s.ctrl &&
      e.shiftKey === s.shift &&
      e.metaKey === s.meta
    );
  }
  function isEditableTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return !!el.isContentEditable;
  }
  function applyShortcut(s) {
    state.shortcut = cloneShortcut(s);
    saveShortcut(state.shortcut);
    updateShortcutDisplays();
  }
  // Rewrite every place the shortcut text is shown (status messages format on demand).
  function updateShortcutDisplays() {
    var f = formatShortcut(state.shortcut);
    if (panelHintEl)
      panelHintEl.textContent = "Press " + f + " to focus this panel";
    if (helpShortcutEl) helpShortcutEl.textContent = f;
    if (shortcutInputEl) shortcutInputEl.value = f;
  }
  // ---------- Build DOM ----------
  function init() {
    state.shortcut = loadShortcut();
    state.toast = loadToastSettings();
    overlayEl = document.createElement("div");
    overlayEl.id = "aw-overlay-root";
    document.body.appendChild(overlayEl);
    toastEl = document.createElement("div");
    toastEl.id = "aw-toast-root";
    // Note: toastEl is appended to the body AFTER the widget (below) so that a
    // persistent toast's close button follows the toolbar in the focus order.
    // Persistent live region: every toast announces through this (see showToast).
    liveEl = document.createElement("div");
    liveEl.className = "aw-sr-only";
    liveEl.setAttribute("role", "status");
    liveEl.setAttribute("aria-live", "polite");
    document.body.appendChild(liveEl);
    buildModal();
    buildSettingsModal();
    buildPanel();
    widgetEl = document.createElement("div");
    widgetEl.className = "aw-widget";
    widgetEl.setAttribute("role", "toolbar");
    widgetEl.setAttribute("aria-label", "Intopia accessibility toolbar");
    widgetEl.setAttribute("aria-orientation", "horizontal");
    widgetEl.style.left = "-9999px";
    widgetEl.style.top = "-9999px";
    widgetEl.innerHTML =
      '<div class="aw-brand" aria-hidden="true" title="Intopia accessibility toolbar">' +
      ICONS.swirl +
      "</div>" +
      '<button type="button" class="aw-grip" aria-label="Drag or arrow keys to move the toolbar">' +
      ICONS.gripH +
      '<span class="aw-tooltip">Drag or arrow keys</span></button>' +
      '<div class="aw-divider"></div>' +
      TOOLS.map(function (t) {
        return (
          '<button type="button" class="aw-btn" data-tool="' +
          t.id +
          '" aria-pressed="false" aria-label="' +
          t.label +
          '">' +
          t.icon +
          '<span class="aw-count" style="display:none"></span>' +
          '<span class="aw-check-badge" hidden>' +
          ICONS.check +
          "</span>" +
          '<span class="aw-tooltip">' +
          t.label +
          "</span></button>"
        );
      }).join("") +
      '<div class="aw-divider"></div>' +
      '<button type="button" class="aw-btn" id="aw-orient" aria-label="Vertical layout">' +
      ICONS.toVertical +
      '<span class="aw-tooltip">Vertical</span></button>' +
      '<button type="button" class="aw-btn" id="aw-settings" aria-label="Settings">' +
      ICONS.settings +
      '<span class="aw-tooltip">Settings</span></button>' +
      '<button type="button" class="aw-btn" id="aw-help" aria-label="About this toolbar">' +
      ICONS.help +
      '<span class="aw-tooltip">About</span></button>' +
      '<button type="button" class="aw-btn-remove" id="aw-remove" aria-label="Remove accessibility toolbar">' +
      ICONS.remove +
      '<span class="aw-tooltip">Remove</span></button>';
    document.body.appendChild(widgetEl);
    // Append after the widget so a persistent toast's close button is the next
    // focus stop after the toolbar.
    document.body.appendChild(toastEl);
    TOOLS.forEach(function (t) {
      widgetEl
        .querySelector('[data-tool="' + t.id + '"]')
        .addEventListener("click", function () {
          setTool(state.tool === t.id ? null : t.id);
        });
    });
    document
      .getElementById("aw-orient")
      .addEventListener("click", toggleOrientation);
    document
      .getElementById("aw-settings")
      .addEventListener("click", openSettings);
    document.getElementById("aw-help").addEventListener("click", openHelp);
    document
      .getElementById("aw-remove")
      .addEventListener("click", removeWidget);
    var grip = widgetEl.querySelector(".aw-grip");
    grip.addEventListener("pointerdown", onWidgetDragStart);
    grip.addEventListener("keydown", onGripKey);
    window.addEventListener("scroll", onUpdate, { passive: true });
    window.addEventListener("resize", onUpdate);
    document.addEventListener("keydown", onGlobalKey);
    requestAnimationFrame(positionWidget);
  }
  // ---------- Help modal ----------
  function buildModal() {
    modalBackdropEl = document.createElement("div");
    modalBackdropEl.className = "aw-modal-backdrop";
    modalBackdropEl.hidden = true;
    modalBackdropEl.innerHTML =
      '<div class="aw-modal" role="dialog" aria-modal="true" aria-labelledby="aw-modal-title">' +
      '<h1 id="aw-modal-title" tabindex="-1">About this toolbar</h1>' +
      "<p>The Intopia accessibility toolbar highlights accessibility information on this page so you can spot problems early.</p>" +
      "<p>Click a tool to turn it on. Click again to turn it off.</p>" +
      "<ul>" +
      '<li><strong>Headings</strong>: heading structure. Flags empty headings, skipped levels, multiple H1s and role="heading" without aria-level.</li>' +
      "<li><strong>Name, Role, Value</strong>: every interactive element with its role, accessible name, value and ARIA states. Flags elements missing a role or accessible name.</li>" +
      '<li><strong>Images / Alt Text</strong>: tier-based audit of <code>&lt;img&gt;</code>, <code>&lt;svg&gt;</code>, <code>role="img"</code>, figures, font icons and CSS background images. Splits into definite issues and items needing human review.</li>' +
      "<li><strong>Colour Contrast</strong>: pick two colours with the EyeDropper and see the contrast ratio against the 3:1, 4.5:1 and 7:1 thresholds. Chrome-only.</li>" +
      "<li><strong>Touch Target</strong>: flags controls under 24×24 CSS pixels that also fail the centre-to-centre spacing exception.</li>" +
      "</ul>" +
      '<p>Each tool opens a results panel at the bottom-right with row checkboxes (hide individual annotations) and a "Copy as markdown" export. On-page annotations also have a per-element Copy button that copies an edit prompt you can paste back to the AI agent.</p>' +
      "<h2>Keyboard shortcuts</h2>" +
      "<ul>" +
      '<li><kbd id="aw-help-shortcut"></kbd>: move focus to the results panel (customisable in Settings).</li>' +
      "<li>Tab to a drag handle, then use the arrow keys to move the toolbar, panel or an annotation label.</li>" +
      "<li><kbd>Esc</kbd>: close this dialog.</li>" +
      "</ul>" +
      "<p>When you no longer need the toolbar, ask the agent to remove it.</p>" +
      "<h2>Feedback</h2>" +
      "<p>Found a bug or have a suggestion?</p>" +
      "<ul>" +
      '<li><a href="https://github.com/Intopia/intopia-a11y-guideline/issues" target="_blank" rel="noopener noreferrer">Provide feedback on the skill</a></li>' +
      '<li><a href="https://github.com/Intopia/intopia-accessibility-toolbar/issues" target="_blank" rel="noopener noreferrer">Provide feedback on the toolbar</a></li>' +
      "</ul>" +
      "<h2>Attributions</h2>" +
      "<p>The Touch Target tool is based on the " +
      '<a href="https://github.com/stevefaulkner/targetsize" target="_blank" rel="noopener noreferrer">Touch Target bookmarklet</a>' +
      " by Steve Faulkner.</p>" +
      '<button type="button" class="aw-modal-close" aria-label="Close">' +
      ICONS.remove +
      "</button>" +
      "</div>";
    document.body.appendChild(modalBackdropEl);
    modalEl = modalBackdropEl.querySelector(".aw-modal");
    helpShortcutEl = modalBackdropEl.querySelector("#aw-help-shortcut");
    helpShortcutEl.textContent = formatShortcut(state.shortcut);
    modalBackdropEl
      .querySelector(".aw-modal-close")
      .addEventListener("click", closeModal);
    modalBackdropEl.addEventListener("click", function (e) {
      if (e.target === modalBackdropEl) closeModal();
    });
    modalBackdropEl.addEventListener("keydown", onModalKey);
  }
  // ---------- Settings modal ----------
  function buildSettingsModal() {
    settingsBackdropEl = document.createElement("div");
    settingsBackdropEl.className = "aw-modal-backdrop";
    settingsBackdropEl.hidden = true;
    settingsBackdropEl.innerHTML =
      '<div class="aw-modal" role="dialog" aria-modal="true" aria-labelledby="aw-settings-title">' +
      '<h1 id="aw-settings-title" tabindex="-1">Settings</h1>' +
      "<p>Customise how you use the accessibility toolbar.</p>" +
      "<h2>Shortcuts</h2>" +
      '<div class="aw-setting">' +
      '<label class="aw-setting-label" for="aw-shortcut-input">Move focus to the results panel</label>' +
      '<p class="aw-setting-hint" id="aw-shortcut-help">Click in the field and press the key combination you want (for example Alt + Shift + R), then choose Save shortcut.</p>' +
      '<div class="aw-setting-row">' +
      '<input type="text" class="aw-shortcut-input" id="aw-shortcut-input" readonly aria-describedby="aw-shortcut-help">' +
      '<button type="button" class="aw-setting-btn" id="aw-shortcut-save">Save shortcut</button>' +
      '<button type="button" class="aw-setting-btn" id="aw-shortcut-reset">Reset shortcut</button>' +
      "</div>" +
      "</div>" +
      "<h2>Toast alerts</h2>" +
      '<div class="aw-setting">' +
      '<div class="aw-setting-row">' +
      '<label for="aw-toast-delay">Dismiss after</label>' +
      '<input type="number" id="aw-toast-delay" min="' +
      TOAST_MIN_S +
      '" max="' +
      TOAST_MAX_S +
      '" step="1" inputmode="numeric">' +
      '<label for="aw-toast-delay" class="aw-setting-suffix">seconds</label>' +
      "</div>" +
      '<div class="aw-setting-row">' +
      '<label><input type="checkbox" id="aw-toast-nodismiss"> Don\'t dismiss automatically (show a close button)</label>' +
      "</div>" +
      '<p class="aw-setting-hint">When auto-dismiss is off, each alert stays until you close it with its button. It is saved automatically and remembered on this site.</p>' +
      "</div>" +
      '<button type="button" class="aw-modal-close" aria-label="Close settings">' +
      ICONS.remove +
      "</button>" +
      "</div>";
    document.body.appendChild(settingsBackdropEl);
    settingsModalEl = settingsBackdropEl.querySelector(".aw-modal");
    shortcutInputEl = settingsBackdropEl.querySelector("#aw-shortcut-input");
    pendingShortcut = cloneShortcut(state.shortcut);
    shortcutInputEl.value = formatShortcut(state.shortcut);
    // Capture a key combination typed into the field (the field is read-only;
    // we build the shortcut from the keydown rather than inserting characters).
    shortcutInputEl.addEventListener("keydown", function (e) {
      if (e.key === "Tab") return; // allow normal tabbing out
      if (e.key === "Escape") return; // let the modal handle close
      e.preventDefault();
      if (
        e.key === "Alt" ||
        e.key === "Control" ||
        e.key === "Shift" ||
        e.key === "Meta"
      )
        return; // wait for a non-modifier
      pendingShortcut = {
        ctrl: e.ctrlKey,
        alt: e.altKey,
        shift: e.shiftKey,
        meta: e.metaKey,
        code: e.code,
        key: e.key,
      };
      shortcutInputEl.value = formatShortcut(pendingShortcut);
    });
    settingsBackdropEl
      .querySelector("#aw-shortcut-save")
      .addEventListener("click", function () {
        if (pendingShortcut) applyShortcut(pendingShortcut);
        showToast("Shortcut saved: " + formatShortcut(state.shortcut));
      });
    settingsBackdropEl
      .querySelector("#aw-shortcut-reset")
      .addEventListener("click", function () {
        pendingShortcut = cloneShortcut(DEFAULT_SHORTCUT);
        applyShortcut(DEFAULT_SHORTCUT);
        shortcutInputEl.focus();
        showToast("Shortcut reset to " + formatShortcut(state.shortcut));
      });
    // Toast preference controls.
    var delayInput = settingsBackdropEl.querySelector("#aw-toast-delay");
    var noDismissCb = settingsBackdropEl.querySelector("#aw-toast-nodismiss");
    function syncToastControls() {
      delayInput.value = String(Math.round(state.toast.delayMs / 1000));
      noDismissCb.checked = !state.toast.autoDismiss;
      delayInput.disabled = !state.toast.autoDismiss;
    }
    syncToastControls();
    delayInput.addEventListener("change", function () {
      var secs = clampToastSeconds(delayInput.value);
      delayInput.value = String(secs);
      applyToastSettings({ delayMs: secs * 1000 });
    });
    noDismissCb.addEventListener("change", function () {
      applyToastSettings({ autoDismiss: !noDismissCb.checked });
      delayInput.disabled = noDismissCb.checked;
    });
    settingsBackdropEl
      .querySelector(".aw-modal-close")
      .addEventListener("click", closeModal);
    settingsBackdropEl.addEventListener("click", function (e) {
      if (e.target === settingsBackdropEl) closeModal();
    });
    settingsBackdropEl.addEventListener("keydown", onModalKey);
  }
  // ---------- Results panel ----------
  function buildPanel() {
    panelEl = document.createElement("div");
    panelEl.className = "aw-panel";
    panelEl.setAttribute("role", "region");
    panelEl.setAttribute("aria-label", "Accessibility results");
    panelEl.hidden = true;
    panelEl.innerHTML =
      '<button type="button" class="aw-panel-mini" id="aw-panel-maximize" aria-label="Expand results panel"></button>' +
      '<div class="aw-panel-header">' +
      '<button type="button" class="aw-panel-grip" aria-label="Drag panel. Use arrow keys to move">' +
      ICONS.dragDots +
      "</button>" +
      '<div class="aw-panel-title" id="aw-panel-title" tabindex="-1"></div>' +
      '<div class="aw-panel-actions">' +
      '<button type="button" class="aw-panel-iconbtn" id="aw-panel-complete" aria-pressed="false" aria-label="Mark as completed">' +
      ICONS.check +
      '<span class="aw-tooltip">Mark as completed</span></button>' +
      '<button type="button" class="aw-panel-iconbtn" id="aw-panel-copy" aria-label="Copy as markdown">' +
      ICONS.copyMd +
      '<span class="aw-tooltip">Copy as markdown</span></button>' +
      '<button type="button" class="aw-panel-iconbtn" id="aw-panel-minimize" aria-label="Minimise panel">' +
      ICONS.minimize +
      '<span class="aw-tooltip">Minimise panel</span></button>' +
      '<button type="button" class="aw-panel-iconbtn" id="aw-panel-close" aria-label="Close panel">' +
      ICONS.remove +
      '<span class="aw-tooltip">Close panel</span></button>' +
      "</div>" +
      "</div>" +
      '<div class="aw-panel-hint" id="aw-panel-hint"></div>' +
      '<div class="aw-panel-body" id="aw-panel-body"></div>';
    document.body.appendChild(panelEl);
    panelTitleEl = panelEl.querySelector("#aw-panel-title");
    panelHintEl = panelEl.querySelector("#aw-panel-hint");
    panelHintEl.textContent =
      "Press " + formatShortcut(state.shortcut) + " to focus this panel";
    panelBodyEl = panelEl.querySelector("#aw-panel-body");
    panelCopyBtn = panelEl.querySelector("#aw-panel-copy");
    panelCloseBtn = panelEl.querySelector("#aw-panel-close");
    panelCompleteBtn = panelEl.querySelector("#aw-panel-complete");
    panelMinBtn = panelEl.querySelector("#aw-panel-minimize");
    panelMaxBtn = panelEl.querySelector("#aw-panel-maximize");
    panelGripBtn = panelEl.querySelector(".aw-panel-grip");
    panelCloseBtn.addEventListener("click", closePanelByUser);
    panelCopyBtn.addEventListener("click", onPanelCopy);
    panelCompleteBtn.addEventListener("click", onPanelCompleteToggle);
    panelMinBtn.addEventListener("click", minimisePanel);
    panelMaxBtn.addEventListener("click", maximisePanel);
    panelGripBtn.addEventListener("pointerdown", onPanelDragStart);
    panelGripBtn.addEventListener("keydown", onPanelGripKey);
  }
  // User closed the panel via its close button: toggle the tool off (which hides
  // the panel and clears its annotations) and return focus to the toolbar button
  // that opened it. Capture the return target before setTool(null) clears it.
  function closePanelByUser() {
    var returnTo = state.panelReturnFocus;
    setTool(null);
    if (returnTo && returnTo.focus && document.contains(returnTo))
      returnTo.focus();
  }
  // Collapse the panel to a single corner pill; annotations stay on the page.
  function minimisePanel() {
    state.panelMinimized = true;
    panelEl.classList.add("is-minimized");
    updateMiniButton();
    positionPanel();
    if (panelMaxBtn) panelMaxBtn.focus();
  }
  // Restore the full panel to its previous (saved or default) position.
  function maximisePanel() {
    state.panelMinimized = false;
    panelEl.classList.remove("is-minimized");
    positionPanel();
    if (panelMinBtn) panelMinBtn.focus();
  }
  // Fill the collapsed pill with the active tool's icon, result count, and an
  // expand affordance, and label it for assistive tech.
  function updateMiniButton() {
    if (!panelMaxBtn) return;
    var def = TOOLS.find(function (t) {
      return t.id === state.tool;
    });
    var icon = (def && def.icon) || ICONS.panel;
    // Hard failures (type 'error') colour the chip red; advisory-only results
    // (type 'warning', e.g. heading structure) colour it amber.
    var errors = state.items.filter(function (i) {
      return i.type === "error";
    }).length;
    var warnings = state.items.filter(function (i) {
      return i.type === "warning";
    }).length;
    var count = state.items.length;
    var chip = "";
    if (count) {
      var chipClass = errors ? " is-issue" : warnings ? " is-warning" : "";
      chip =
        '<span class="aw-panel-mini-count' +
        chipClass +
        '">' +
        count +
        "</span>";
    }
    panelMaxBtn.innerHTML =
      '<span class="aw-panel-mini-icon" aria-hidden="true">' +
      icon +
      "</span>" +
      chip +
      '<span class="aw-panel-mini-expand" aria-hidden="true">' +
      ICONS.panel +
      "</span>";
    var name = (def && def.label) || "results";
    var flagText = errors
      ? ", " + errors + " issue" + (errors === 1 ? "" : "s")
      : warnings
        ? ", " + warnings + " advisory" + (warnings === 1 ? "" : " advisories")
        : "";
    panelMaxBtn.setAttribute(
      "aria-label",
      "Expand " +
        name +
        " results panel" +
        (count
          ? ", " + count + " item" + (count === 1 ? "" : "s") + flagText
          : ""),
    );
  }
  function positionPanel() {
    if (!panelEl) return;
    if (state.panelMinimized) {
      // Pinned to the bottom-right corner; survives scroll-driven rescans.
      panelEl.style.right = "16px";
      panelEl.style.bottom = "16px";
      panelEl.style.left = "auto";
      panelEl.style.top = "auto";
      return;
    }
    if (state.panelPos) {
      // Clamp to viewport so a window resize doesn't push the panel off-screen.
      var r = panelEl.getBoundingClientRect();
      var w = r.width || 320,
        h = r.height || 100;
      var left = Math.min(
        Math.max(state.panelPos.left, 8),
        Math.max(window.innerWidth - w - 8, 8),
      );
      var top = Math.min(
        Math.max(state.panelPos.top, 8),
        Math.max(window.innerHeight - h - 8, 8),
      );
      panelEl.style.left = left + "px";
      panelEl.style.top = top + "px";
      panelEl.style.right = "auto";
      panelEl.style.bottom = "auto";
      state.panelPos = { left: left, top: top };
      return;
    }
    // Default: anchor bottom-right, above the toolbar if the toolbar is at the bottom-centre.
    panelEl.style.right = "16px";
    panelEl.style.bottom = "110px";
    panelEl.style.left = "auto";
    panelEl.style.top = "auto";
  }
  // ---------- Panel drag (pointer) ----------
  var pDrag = { active: false };
  function onPanelDragStart(e) {
    e.preventDefault();
    var r = panelEl.getBoundingClientRect();
    pDrag = { active: true, dx: e.clientX - r.left, dy: e.clientY - r.top };
    panelEl.classList.add("is-dragging");
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch (ex) {}
    document.addEventListener("pointermove", onPanelDragMove);
    document.addEventListener("pointerup", onPanelDragEnd);
    document.addEventListener("pointercancel", onPanelDragEnd);
  }
  function onPanelDragMove(e) {
    if (!pDrag.active) return;
    var r = panelEl.getBoundingClientRect();
    var w = r.width,
      h = r.height;
    var left = Math.min(
      Math.max(e.clientX - pDrag.dx, 8),
      window.innerWidth - w - 8,
    );
    var top = Math.min(
      Math.max(e.clientY - pDrag.dy, 8),
      window.innerHeight - h - 8,
    );
    state.panelPos = { left: left, top: top };
    panelEl.style.left = left + "px";
    panelEl.style.top = top + "px";
    panelEl.style.right = "auto";
    panelEl.style.bottom = "auto";
  }
  function onPanelDragEnd() {
    pDrag.active = false;
    panelEl.classList.remove("is-dragging");
    document.removeEventListener("pointermove", onPanelDragMove);
    document.removeEventListener("pointerup", onPanelDragEnd);
    document.removeEventListener("pointercancel", onPanelDragEnd);
  }
  function onPanelGripKey(e) {
    var step = e.shiftKey ? 25 : 5;
    var r = panelEl.getBoundingClientRect();
    var pos = { left: r.left, top: r.top };
    if (state.panelPos) {
      pos.left = state.panelPos.left;
      pos.top = state.panelPos.top;
    }
    var before = { left: pos.left, top: pos.top };
    var dir = null,
      axis = null;
    switch (e.key) {
      case "ArrowUp":
        pos.top -= step;
        dir = "up";
        axis = "y";
        break;
      case "ArrowDown":
        pos.top += step;
        dir = "down";
        axis = "y";
        break;
      case "ArrowLeft":
        pos.left -= step;
        dir = "left";
        axis = "x";
        break;
      case "ArrowRight":
        pos.left += step;
        dir = "right";
        axis = "x";
        break;
      default:
        return;
    }
    e.preventDefault();
    state.panelPos = {
      left: Math.min(Math.max(pos.left, 8), window.innerWidth - r.width - 8),
      top: Math.min(Math.max(pos.top, 8), window.innerHeight - r.height - 8),
    };
    positionPanel();
    announceMove(panelEl, dir, clampEdges(before, state.panelPos, axis, dir));
  }
  function showPanel() {
    if (!panelEl) return;
    panelEl.hidden = false;
    state.panelVisible = true;
    positionPanel();
  }
  function hidePanel() {
    if (!panelEl) return;
    panelEl.hidden = true;
    state.panelVisible = false;
    state.panelMinimized = false;
    panelEl.classList.remove("is-minimized");
  }
  function clearPanelBody() {
    if (!panelBodyEl) return;
    while (panelBodyEl.firstChild)
      panelBodyEl.removeChild(panelBodyEl.firstChild);
  }
  function setPanelTitle(text) {
    if (panelTitleEl) panelTitleEl.textContent = text;
    // Identify the panel by its title on the drag handle and copy button.
    if (panelGripBtn)
      panelGripBtn.setAttribute(
        "aria-label",
        "Drag " + text + " panel. Use arrow keys to move",
      );
    // Keep the visible tooltip phrase "Copy as markdown" contiguous (WCAG 2.5.3), then name the panel.
    if (panelCopyBtn)
      panelCopyBtn.setAttribute(
        "aria-label",
        "Copy as markdown, " + text + " panel",
      );
  }
  function setPanelClass(extra) {
    // Preserve the minimised state across rescans, which call setPanelClass('').
    panelEl.className =
      "aw-panel" +
      (extra ? " " + extra : "") +
      (state.panelMinimized ? " is-minimized" : "");
  }
  // Per-section "Select all" checkbox. Reflects row state via indeterminate
  // when partially checked; toggling it sets every row to match.
  function sectionHeaderControls(sectionEl) {
    var label = document.createElement("label");
    label.className = "aw-panel-section-controls";
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "aw-section-selectall";
    var txt = document.createElement("span");
    txt.textContent = "Select all";
    label.appendChild(cb);
    label.appendChild(txt);
    function rowCbs() {
      return Array.prototype.slice.call(
        sectionEl.querySelectorAll('input[type="checkbox"][data-row]'),
      );
    }
    function syncState() {
      var cbs = rowCbs();
      if (!cbs.length) {
        cb.checked = false;
        cb.indeterminate = false;
        return;
      }
      var checkedCount = 0;
      for (var i = 0; i < cbs.length; i++) if (cbs[i].checked) checkedCount++;
      if (checkedCount === 0) {
        cb.checked = false;
        cb.indeterminate = false;
      } else if (checkedCount === cbs.length) {
        cb.checked = true;
        cb.indeterminate = false;
      } else {
        cb.checked = false;
        cb.indeterminate = true;
      }
    }
    cb.addEventListener("change", function () {
      var want = cb.checked;
      rowCbs().forEach(function (c) {
        if (c.checked !== want) {
          c.checked = want;
          c.dispatchEvent(new Event("change"));
        }
      });
      cb.indeterminate = false;
    });
    // Stay in sync when an individual row is toggled.
    sectionEl.addEventListener("change", function (e) {
      var t = e.target;
      if (t && t !== cb && t.type === "checkbox" && t.hasAttribute("data-row"))
        syncState();
    });
    // Rows are appended after the header; defer the initial sync.
    setTimeout(syncState, 0);
    return label;
  }
  var sectionHeadingSeq = 0;
  function nextHeadingId(prefix) {
    return "aw-" + prefix + "-" + ++sectionHeadingSeq;
  }
  function makeSectionHeader(titleText, klass, sectionEl) {
    var header = document.createElement("div");
    header.className = "aw-panel-section-header";
    var h = document.createElement("h3");
    h.className = "aw-panel-section-title" + (klass ? " " + klass : "");
    h.id = nextHeadingId("section");
    h.textContent = titleText;
    header.appendChild(h);
    header.appendChild(sectionHeaderControls(sectionEl));
    return header;
  }
  // Toggle visibility of a single annotation (label + outline + optional circle + leader line).
  function setAnnotationVisible(idx, show) {
    var lbl = overlayEl.querySelector('.aw-label[data-idx="' + idx + '"]');
    if (lbl) lbl.style.display = show ? "" : "none";
    var ol = overlayEl.querySelector('.aw-outline[data-idx="' + idx + '"]');
    if (ol) ol.style.display = show ? "" : "none";
    var c = overlayEl.querySelector('.aw-tt-circle[data-idx="' + idx + '"]');
    if (c) c.style.display = show ? "" : "none";
    var key = state.tool + ":" + idx;
    if (show) state.hiddenItems.delete(key);
    else state.hiddenItems.add(key);
    renderLines();
  }
  function makeRowCheckbox(idx, checked) {
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = checked !== false;
    cb.addEventListener("change", function () {
      setAnnotationVisible(idx, cb.checked);
    });
    return cb;
  }
  function makeRowHighlightBtn(item) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aw-row-highlight";
    btn.innerHTML = ICONS.target;
    btn.setAttribute("aria-label", "Highlight on page");
    btn.title = "Highlight on page";
    btn.addEventListener("click", function (e) {
      // Row is a <label> wrapping the checkbox — stop it from toggling visibility.
      e.preventDefault();
      e.stopPropagation();
      flashElement(item.el);
    });
    return btn;
  }
  // ---------- Manual tools (Keyboard, Responsive) ----------
  var MANUAL_STEPS = {
    keyboard: {
      heading: "How to test keyboard access",
      steps: [
        "Tab through the page from the top. The order should follow the visible flow.",
        "Every focused element shows a clear, visible focus indicator.",
        "Buttons, links and custom controls activate with Enter or Space.",
        "Menus, comboboxes and dialogs respond to arrow keys and Escape.",
        "Confirm there are no keyboard traps. You can always Tab back out.",
        "Skip links and bypass blocks work and move focus where expected.",
      ],
    },
    responsive: {
      heading: "How to test responsive layout",
      steps: [
        "Click the Mobile preview button at the top of the Make preview window to switch to the mobile viewport.",
        "Content reflows to fit the viewport. No horizontal scroll appears.",
        "No functionality is lost. Every control is still reachable and usable.",
        "No content is cut off, hidden or truncated.",
        "Nothing overlaps. Elements don’t stack on top of each other.",
        "Nothing is displayed outside the viewport edges.",
      ],
    },
  };
  function renderManualPanel(kind) {
    var def = MANUAL_STEPS[kind];
    if (!def) return;
    var sec = document.createElement("section");
    sec.className = "aw-panel-instructions";
    var h = document.createElement("h3");
    h.textContent = def.heading;
    sec.appendChild(h);
    var ol = document.createElement("ol");
    def.steps.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s;
      ol.appendChild(li);
    });
    sec.appendChild(ol);
    panelBodyEl.appendChild(sec);
  }
  // ---------- Completed toggle ----------
  function refreshToolBtnAria(t) {
    if (!widgetEl) return;
    var btn = widgetEl.querySelector('[data-tool="' + t.id + '"]');
    if (!btn) return;
    var parts = [t.label];
    var countEl = btn.querySelector(".aw-count");
    if (countEl && countEl.style.display !== "none" && countEl.textContent) {
      var n = countEl.textContent;
      parts.push(n + " result" + (n === "1" ? "" : "s"));
    }
    if (state.completed.has(t.id)) parts.push("completed");
    btn.setAttribute("aria-label", parts.join(", "));
  }
  function syncToolbarCompletedBadges() {
    if (!widgetEl) return;
    TOOLS.forEach(function (t) {
      var btn = widgetEl.querySelector('[data-tool="' + t.id + '"]');
      if (!btn) return;
      var badge = btn.querySelector(".aw-check-badge");
      if (badge) badge.hidden = !state.completed.has(t.id);
      refreshToolBtnAria(t);
    });
  }
  function syncPanelCompleteBtn() {
    if (!panelCompleteBtn || !state.tool) return;
    var done = state.completed.has(state.tool);
    panelCompleteBtn.setAttribute("aria-pressed", done ? "true" : "false");
    panelCompleteBtn.classList.toggle("is-completed", done);
    panelCompleteBtn.setAttribute(
      "aria-label",
      done ? "Mark as completed, completed" : "Mark as completed",
    );
    syncToolbarCompletedBadges();
  }
  function onPanelCompleteToggle() {
    if (!state.tool) return;
    var justCompleted = !state.completed.has(state.tool);
    if (justCompleted) state.completed.add(state.tool);
    else state.completed.delete(state.tool);
    syncPanelCompleteBtn();
    // Marking a tool complete finishes with it: close the panel and toggle the
    // tool off (the completed badge on the toolbar button persists). Unmarking
    // leaves the panel open. Capture return-focus before setTool(null) clears it.
    if (justCompleted) {
      var returnTo = state.panelReturnFocus;
      setTool(null);
      if (returnTo && returnTo.focus && document.contains(returnTo))
        returnTo.focus();
    }
  }
  // Render the panel body for the current tool's items.
  function renderPanelBody() {
    if (!state.tool) return;
    clearPanelBody();
    var tool = state.tool;
    if (tool === "headings") return renderHeadingsPanel();
    if (tool === "names") return renderNamesPanel();
    if (tool === "images") return renderImagesPanel();
    if (tool === "keyboard") return renderManualPanel("keyboard");
    if (tool === "responsive") return renderManualPanel("responsive");
    if (tool === "touch") return renderTouchPanel();
    // contrast renders its own panel body via the interactive tool
  }
  function renderHeadingsPanel() {
    var intro = document.createElement("p");
    intro.className = "aw-panel-intro";
    intro.textContent =
      "If text should be a heading and is not identified as a heading, use Make’s Edit tool to select it and ask the agent to mark it as a heading.";
    panelBodyEl.appendChild(intro);
    var section = document.createElement("div");
    section.className = "aw-panel-section";
    var headingsHeader = makeSectionHeader(
      "Headings (" + state.items.length + ")",
      "",
      section,
    );
    section.appendChild(headingsHeader);
    var list = document.createElement("ul");
    list.className = "aw-panel-list";
    list.setAttribute(
      "aria-labelledby",
      headingsHeader.querySelector(".aw-panel-section-title").id,
    );
    state.items.forEach(function (item, i) {
      var li = document.createElement("li");
      var row = document.createElement("label");
      row.className = "aw-panel-row";
      var indent = "";
      for (var k = 1; k < item.level; k++) indent += "  ";
      var cb = makeRowCheckbox(i, !state.hiddenItems.has("headings:" + i));
      cb.setAttribute("data-row", "");
      var text = document.createElement("span");
      // Heading flags are advisories, not failures: amber ⚠️, not red ❌.
      var flagClass =
        item.type === "warning"
          ? " is-warning"
          : item.isIssue
            ? " is-issue"
            : "";
      var flagIcon =
        item.type === "warning" ? "⚠️ " : item.isIssue ? "❌ " : "";
      text.className = "aw-panel-row-text" + flagClass;
      text.textContent =
        indent +
        flagIcon +
        item.tag +
        ": " +
        item.label +
        (item.issueText ? " · " + item.issueText : "");
      row.appendChild(cb);
      row.appendChild(text);
      row.appendChild(makeRowHighlightBtn(item));
      li.appendChild(row);
      list.appendChild(li);
    });
    section.appendChild(list);
    panelBodyEl.appendChild(section);
  }
  function renderNamesPanel() {
    var missingRole = [],
      missingName = [],
      ok = [];
    state.items.forEach(function (item, i) {
      if (item.missingRole) missingRole.push([item, i]);
      else if (item.missingName) missingName.push([item, i]);
      else ok.push([item, i]);
    });
    function pushSection(title, list, klass) {
      if (!list.length) return;
      var sec = document.createElement("div");
      sec.className = "aw-panel-section";
      var namesHeader = makeSectionHeader(
        title + " (" + list.length + ")",
        klass,
        sec,
      );
      sec.appendChild(namesHeader);
      var ul = document.createElement("ul");
      ul.className = "aw-panel-list";
      ul.setAttribute(
        "aria-labelledby",
        namesHeader.querySelector(".aw-panel-section-title").id,
      );
      list.forEach(function (pair) {
        var item = pair[0],
          i = pair[1];
        var li = document.createElement("li");
        var row = document.createElement("label");
        row.className = "aw-panel-row";
        var cb = makeRowCheckbox(i, !state.hiddenItems.has("names:" + i));
        cb.setAttribute("data-row", "");
        var text = document.createElement("span");
        text.className =
          "aw-panel-row-text" + (item.isIssue ? " is-issue" : "");
        var prefix = item.isIssue ? "❌ " : "";
        text.textContent =
          prefix +
          item.tag +
          ": " +
          item.label +
          (item.subText ? " · " + item.subText : "");
        row.appendChild(cb);
        row.appendChild(text);
        row.appendChild(makeRowHighlightBtn(item));
        li.appendChild(row);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      panelBodyEl.appendChild(sec);
    }
    pushSection("Missing role", missingRole, "aw-panel-tier");
    pushSection("Missing accessible name", missingName, "aw-panel-tier");
    pushSection("Has role and name", ok);
  }
  function renderImagesPanel() {
    // Group items by category for tier-segregated headers
    var byCategory = {};
    state.items.forEach(function (item, i) {
      var c = item.category || "unknown";
      if (!byCategory[c]) byCategory[c] = [];
      byCategory[c].push([item, i]);
    });
    IMG_TIERS.forEach(function (tier) {
      var tierCats = IMG_CATEGORIES.filter(function (c) {
        return (
          c.tier === tier.id && byCategory[c.id] && byCategory[c.id].length
        );
      });
      if (!tierCats.length) return;
      var sec = document.createElement("div");
      sec.className = "aw-panel-section";
      sec.appendChild(
        makeSectionHeader(
          tier.label,
          tier.id === "issue" ? "aw-panel-tier" : "aw-panel-tier--review",
          sec,
        ),
      );
      tierCats.forEach(function (cat) {
        var pairs = byCategory[cat.id];
        var catHead = document.createElement("h4");
        catHead.className = "aw-panel-cat-title";
        catHead.id = nextHeadingId("cat");
        catHead.textContent = cat.label + " (" + pairs.length + ")";
        sec.appendChild(catHead);
        var ul = document.createElement("ul");
        ul.className = "aw-panel-list";
        ul.setAttribute("aria-labelledby", catHead.id);
        pairs.forEach(function (pair) {
          var item = pair[0],
            i = pair[1];
          var li = document.createElement("li");
          var row = document.createElement("label");
          row.className = "aw-panel-row";
          var cb = makeRowCheckbox(i, !state.hiddenItems.has("images:" + i));
          cb.setAttribute("data-row", "");
          var text = document.createElement("span");
          text.className =
            "aw-panel-row-text" + (item.isIssue ? " is-issue" : "");
          text.textContent = item.tag + ": " + item.label;
          row.appendChild(cb);
          row.appendChild(text);
          row.appendChild(makeRowHighlightBtn(item));
          li.appendChild(row);
          ul.appendChild(li);
        });
        sec.appendChild(ul);
      });
      panelBodyEl.appendChild(sec);
    });
  }
  function renderTouchPanel() {
    var fail = [],
      spacing = [],
      pass = [];
    state.items.forEach(function (item, i) {
      if (item.status === "fail") fail.push([item, i]);
      else if (item.status === "spacing-pass") spacing.push([item, i]);
      else pass.push([item, i]);
    });
    function pushSection(title, list, klass) {
      if (!list.length) return;
      var sec = document.createElement("div");
      sec.className = "aw-panel-section";
      var touchHeader = makeSectionHeader(
        title + " (" + list.length + ")",
        klass,
        sec,
      );
      sec.appendChild(touchHeader);
      var ul = document.createElement("ul");
      ul.className = "aw-panel-list";
      ul.setAttribute(
        "aria-labelledby",
        touchHeader.querySelector(".aw-panel-section-title").id,
      );
      list.forEach(function (pair) {
        var item = pair[0],
          i = pair[1];
        var li = document.createElement("li");
        var row = document.createElement("label");
        row.className = "aw-panel-row";
        var cb = makeRowCheckbox(i, !state.hiddenItems.has("touch:" + i));
        cb.setAttribute("data-row", "");
        var text = document.createElement("span");
        text.className =
          "aw-panel-row-text" + (item.isIssue ? " is-issue" : "");
        text.textContent =
          (item.isIssue ? "❌ " : "") +
          item.label +
          " · " +
          (item.subText || "");
        row.appendChild(cb);
        row.appendChild(text);
        row.appendChild(makeRowHighlightBtn(item));
        li.appendChild(row);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      panelBodyEl.appendChild(sec);
    }
    pushSection("Fail", fail, "aw-panel-tier");
    pushSection("Pass (spacing exception)", spacing);
    pushSection("Pass", pass);
  }
  // Build markdown export for the current tool's results.
  function buildMarkdown() {
    var tool = state.tool;
    if (!tool) return "";
    if (tool === "headings") return mdHeadings();
    if (tool === "names") return mdNames();
    if (tool === "images") return mdImages();
    if (tool === "touch") return mdTouch();
    if (tool === "contrast") return mdContrast();
    return "";
  }
  function mdHeadings() {
    // Heading flags are structural advisories, not WCAG failures.
    var advisories = state.items.filter(function (i) {
      return i.isIssue;
    });
    var ok = state.items.filter(function (i) {
      return !i.isIssue;
    });
    var md = "## Headings\n\n";
    function line(it) {
      var l = "- **" + it.tag + "**: " + (it.text || "(empty)");
      if (it.issues && it.issues.length) l += " (" + it.issues.join("; ") + ")";
      return l;
    }
    if (advisories.length) {
      md += "### Advisories\n\n" + advisories.map(line).join("\n") + "\n\n";
    }
    if (ok.length) {
      md += "### OK\n\n" + ok.map(line).join("\n") + "\n\n";
    }
    md +=
      "**Total**: " +
      state.items.length +
      " headings, " +
      advisories.length +
      " advisor" +
      (advisories.length === 1 ? "y" : "ies") +
      "\n";
    return md;
  }
  function mdNames() {
    var missingRole = state.items.filter(function (i) {
      return i.missingRole;
    });
    var missingName = state.items.filter(function (i) {
      return !i.missingRole && i.missingName;
    });
    var ok = state.items.filter(function (i) {
      return !i.missingRole && !i.missingName;
    });
    function line(it) {
      var emoji = it.isIssue ? "❌" : "ℹ️";
      var role = it.missingRole ? "NO ROLE" : it.role;
      var quoted = it.missingName
        ? "(no accessible name)"
        : '"' + it.name + '"';
      var extras = [];
      if (it.value) extras.push("value: " + it.value);
      if (it.states && it.states.length)
        extras.push("states: " + it.states.join(", "));
      if (it.missingRole)
        extras.push("tag: <" + it.el.tagName.toLowerCase() + ">");
      return (
        "- " +
        emoji +
        " **" +
        role +
        "** " +
        quoted +
        (extras.length ? " — " + extras.join(" · ") : "")
      );
    }
    var md =
      "## Name, Role, Value\n\n**Total**: " +
      state.items.length +
      " interactive elements";
    var summary = [];
    if (missingRole.length) summary.push(missingRole.length + " missing role");
    if (missingName.length) summary.push(missingName.length + " missing name");
    if (summary.length) md += " — " + summary.join(", ");
    md += "\n\n";
    if (missingRole.length)
      md +=
        "### Missing role (" +
        missingRole.length +
        ")\n\n" +
        missingRole.map(line).join("\n") +
        "\n\n";
    if (missingName.length)
      md +=
        "### Missing accessible name (" +
        missingName.length +
        ")\n\n" +
        missingName.map(line).join("\n") +
        "\n\n";
    if (ok.length)
      md +=
        "### Has role and name (" +
        ok.length +
        ")\n\n" +
        ok.map(line).join("\n") +
        "\n";
    return md;
  }
  function mdImages() {
    var byCat = {};
    state.items.forEach(function (it) {
      var c = it.category || "unknown";
      if (!byCat[c]) byCat[c] = [];
      byCat[c].push(it);
    });
    var lines = ["## Images / Alt Text", ""];
    IMG_TIERS.forEach(function (tier) {
      var tierCats = IMG_CATEGORIES.filter(function (c) {
        return c.tier === tier.id && byCat[c.id];
      });
      if (!tierCats.length) return;
      lines.push("### " + tier.label);
      lines.push("");
      tierCats.forEach(function (cat) {
        var its = byCat[cat.id];
        lines.push("#### " + cat.label + " (" + its.length + ")");
        lines.push("");
        its.forEach(function (it) {
          lines.push("- " + it.tag + ": " + it.label);
        });
        lines.push("");
      });
    });
    var issues = state.items.filter(function (i) {
      return i.isIssue;
    }).length;
    lines.push("**Total:** " + state.items.length + " | **Issues:** " + issues);
    return lines.join("\n");
  }
  function mdTouch() {
    var fail = state.items.filter(function (i) {
      return i.status === "fail";
    });
    var spacing = state.items.filter(function (i) {
      return i.status === "spacing-pass";
    });
    var pass = state.items.filter(function (i) {
      return i.status === "pass";
    });
    var md =
      "## Touch Target\n\n**Total**: " +
      state.items.length +
      " controls — " +
      fail.length +
      " fail, " +
      (pass.length + spacing.length) +
      " pass" +
      (spacing.length ? " (" + spacing.length + " by spacing exception)" : "") +
      "\n\n";
    function block(heading, list) {
      if (!list.length) return "";
      return (
        "### " +
        heading +
        "\n\n" +
        list
          .map(function (it) {
            var d = it.dims
              ? Math.round(it.dims.width) + "×" + Math.round(it.dims.height)
              : "?";
            return "- " + it.label + " — " + d;
          })
          .join("\n") +
        "\n\n"
      );
    }
    md += block("Fail (undersized, target spacing too tight)", fail);
    md += block("Pass — spacing exception (undersized but isolated)", spacing);
    md += block("Pass", pass);
    return md;
  }
  function mdContrast() {
    var c = state.contrast || {};
    if (c.color1 == null || c.color2 == null)
      return "## Colour Contrast\n\n_No colours picked yet._";
    var r = c.ratio || 1;
    return [
      "## Colour Contrast",
      "",
      "- **Colour 1**: " + c.color1.toUpperCase(),
      "- **Colour 2**: " + c.color2.toUpperCase(),
      "- **Contrast Ratio**: " + r.toFixed(2) + ":1",
      "- **3:1**: " + (r >= 3 ? "Pass" : "Fail"),
      "- **4.5:1**: " + (r >= 4.5 ? "Pass" : "Fail"),
      "- **7:1**: " + (r >= 7 ? "Pass" : "Fail"),
    ].join("\n");
  }
  function onPanelCopy() {
    var md = buildMarkdown();
    if (!md) return;
    navigator.clipboard.writeText(md).catch(function () {
      var ta = document.createElement("textarea");
      ta.value = md;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
    });
    panelCopyBtn.innerHTML = ICONS.check;
    panelCopyBtn.classList.add("is-copied");
    clearTimeout(state.copiedTimer);
    state.copiedTimer = setTimeout(function () {
      panelCopyBtn.innerHTML = ICONS.copyMd;
      panelCopyBtn.classList.remove("is-copied");
    }, 1400);
    showToast("Markdown copied to clipboard");
  }
  // ---------- Interactive tools (Colour Contrast) ----------
  function activateContrast() {
    state.contrast = {
      color1: "#000000",
      color2: "#ffffff",
      ratio: 21,
      ann1: null,
      ann2: null,
    };
    setPanelClass("aw-panel--contrast");
    setPanelTitle("Colour Contrast (WCAG 1.4.3 / 1.4.11)");
    showPanel();
    renderContrastPanel();
    if (!("EyeDropper" in window)) {
      // Panel still works for direct hex editing; show a warning at the top.
      var warn = document.createElement("div");
      warn.style.cssText =
        "flex-basis:100%; color:var(--aw-issue); font-size:12px;";
      warn.textContent =
        "EyeDropper API not available in this browser. You can still edit hex values directly.";
      panelBodyEl.insertBefore(warn, panelBodyEl.firstChild);
    }
    state.activeToolCleanup = function () {
      cancelContrastPlacement();
      if (
        state.contrast &&
        state.contrast.ann1 &&
        state.contrast.ann1.parentNode
      )
        state.contrast.ann1.remove();
      if (
        state.contrast &&
        state.contrast.ann2 &&
        state.contrast.ann2.parentNode
      )
        state.contrast.ann2.remove();
      var clSvg = document.getElementById("aw-contrast-lines");
      if (clSvg && clSvg.parentNode) clSvg.parentNode.removeChild(clSvg);
      state.contrast = null;
      hidePanel();
      setPanelClass("");
    };
  }
  function renderContrastPanel() {
    clearPanelBody();
    var c = state.contrast;
    var resultEl = document.createElement("div");
    resultEl.className = "aw-contrast-result";
    function makeSection(num) {
      var row = document.createElement("div");
      row.className = "aw-contrast-row";
      var pickBtn = document.createElement("button");
      pickBtn.type = "button";
      pickBtn.className = "aw-pick-btn";
      pickBtn.textContent = "Pick Colour " + num;
      var swatch = document.createElement("input");
      swatch.type = "color";
      swatch.className = "aw-color-swatch";
      swatch.value = num === 1 ? c.color1 : c.color2;
      swatch.setAttribute(
        "aria-label",
        "Colour " + num + " — click or type hex",
      );
      var hex = document.createElement("span");
      hex.className = "aw-color-hex";
      hex.textContent = swatch.value.toUpperCase();
      pickBtn.addEventListener("click", function () {
        startEyeDropper(num, swatch, hex);
      });
      swatch.addEventListener("input", function () {
        if (num === 1) c.color1 = swatch.value;
        else c.color2 = swatch.value;
        hex.textContent = swatch.value.toUpperCase();
        updateContrastResult(resultEl);
      });
      row.appendChild(pickBtn);
      row.appendChild(swatch);
      row.appendChild(hex);
      panelBodyEl.appendChild(row);
    }
    makeSection(1);
    makeSection(2);
    var heading = document.createElement("h3");
    heading.className = "aw-contrast-heading";
    heading.textContent = "Results";
    panelBodyEl.appendChild(heading);
    panelBodyEl.appendChild(resultEl);
    var statusEl = document.createElement("span");
    statusEl.className = "aw-contrast-status";
    statusEl.id = "aw-contrast-status";
    panelBodyEl.appendChild(statusEl);
    var clearRow = document.createElement("div");
    clearRow.className = "aw-contrast-row aw-contrast-clear-row";
    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "aw-pick-btn";
    clearBtn.textContent = "Clear";
    clearBtn.setAttribute("aria-label", "Clear picked colours and markers");
    clearBtn.addEventListener("click", clearContrast);
    clearRow.appendChild(clearBtn);
    panelBodyEl.appendChild(clearRow);
    updateContrastResult(resultEl);
  }
  function clearContrast() {
    if (!state.contrast) return;
    cancelContrastPlacement();
    var c = state.contrast;
    if (c.ann1 && c.ann1.parentNode) c.ann1.remove();
    if (c.ann2 && c.ann2.parentNode) c.ann2.remove();
    var svg = document.getElementById("aw-contrast-lines");
    if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
    c.ann1 = c.ann2 = null;
    c.anchor1 = c.anchor2 = null;
    c.off1 = c.off2 = null;
    c.base1 = c.base2 = null;
    c.color1 = "#000000";
    c.color2 = "#ffffff";
    renderContrastPanel();
  }
  function updateContrastResult(resultEl) {
    var c = state.contrast;
    var r = contrast.check(c.color1, c.color2);
    c.ratio = r.ratio;
    while (resultEl.firstChild) resultEl.removeChild(resultEl.firstChild);
    var ratioSpan = document.createElement("strong");
    ratioSpan.textContent = r.ratio.toFixed(2) + ":1";
    resultEl.appendChild(ratioSpan);
    [
      { label: "3:1", pass: r.ratio >= 3 },
      { label: "4.5:1", pass: r.ratio >= 4.5 },
      { label: "7:1", pass: r.ratio >= 7 },
    ].forEach(function (t) {
      var pill = document.createElement("span");
      pill.className = "aw-contrast-pill " + (t.pass ? "is-pass" : "is-fail");
      pill.textContent = t.label + " " + (t.pass ? "Pass" : "Fail");
      resultEl.appendChild(pill);
    });
  }
  function setContrastStatus(text) {
    var el = panelBodyEl && panelBodyEl.querySelector("#aw-contrast-status");
    if (el) el.textContent = text || "";
  }
  function startEyeDropper(num, swatch, hexLabel) {
    cancelContrastPlacement();
    if (!("EyeDropper" in window)) {
      setContrastStatus("EyeDropper not available");
      return;
    }
    // The Chrome EyeDropper consumes its click and doesn't expose the sample
    // coordinates. To approximate them, we track pointer events both during the
    // session (in case the browser fires them) and the first event after it
    // closes — at that moment the cursor is still where the user just clicked.
    var sessionPos = null;
    var POINTER_TYPES = ["pointermove", "mousemove", "pointerover"];
    function trackPos(e) {
      if (typeof e.clientX !== "number") return;
      if (isWidget(e.target)) return;
      sessionPos = {
        x: e.clientX + window.scrollX,
        y: e.clientY + window.scrollY,
      };
    }
    function addListeners(handler) {
      POINTER_TYPES.forEach(function (t) {
        window.addEventListener(t, handler, true);
      });
    }
    function removeListeners(handler) {
      POINTER_TYPES.forEach(function (t) {
        window.removeEventListener(t, handler, true);
      });
    }
    var ed = new EyeDropper();
    // Attach AFTER ed.open() so we don't record the cursor on the Pick button.
    var openPromise = ed.open();
    addListeners(trackPos);
    openPromise
      .then(function (result) {
        removeListeners(trackPos);
        var hex = result.sRGBHex;
        if (num === 1) state.contrast.color1 = hex;
        else state.contrast.color2 = hex;
        swatch.value = hex;
        hexLabel.textContent = hex.toUpperCase();
        var resultEl = panelBodyEl.querySelector(".aw-contrast-result");
        if (resultEl) updateContrastResult(resultEl);
        if (sessionPos) {
          placeContrastMarker(num, sessionPos.x, sessionPos.y, hex);
          setContrastStatus("");
          return;
        }
        // Browser didn't fire pointer events during the EyeDropper session. Wait
        // for the next pointer event — the cursor is still at the sample location.
        setContrastStatus("Move the cursor slightly to place marker " + num);
        var placed = false;
        function placeOnNext(e) {
          if (placed) return;
          if (typeof e.clientX !== "number") return;
          if (isWidget(e.target)) return;
          placed = true;
          removeListeners(placeOnNext);
          placeContrastMarker(
            num,
            e.clientX + window.scrollX,
            e.clientY + window.scrollY,
            hex,
          );
          setContrastStatus("");
        }
        addListeners(placeOnNext);
      })
      .catch(function () {
        removeListeners(trackPos);
      });
  }
  function enterContrastPlaceMode(num, hex) {
    var styleEl2 = document.createElement("style");
    styleEl2.id = "aw-contrast-cursor";
    styleEl2.textContent = "* { cursor: crosshair !important; }";
    document.head.appendChild(styleEl2);
    function onDown(e) {
      if (e.button !== 0) return;
      if (isWidget(e.target)) return; // ignore clicks inside the widget/panel
      e.preventDefault();
      e.stopImmediatePropagation();
      placeContrastMarker(
        num,
        e.clientX + window.scrollX,
        e.clientY + window.scrollY,
        hex,
      );
      setContrastStatus("");
      cleanup();
    }
    function blockClick(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    function onKey(e) {
      if (e.key === "Escape") {
        setContrastStatus("");
        cleanup();
      }
    }
    function cleanup() {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey, true);
      var s = document.getElementById("aw-contrast-cursor");
      if (s) s.remove();
      setTimeout(function () {
        window.removeEventListener("click", blockClick, true);
      }, 300);
      state.contrastPlacementCleanup = null;
    }
    state.contrastPlacementCleanup = cleanup;
    setTimeout(function () {
      window.addEventListener("pointerdown", onDown, true);
      window.addEventListener("click", blockClick, true);
      window.addEventListener("keydown", onKey, true);
    }, 150);
  }
  function cancelContrastPlacement() {
    if (state.contrastPlacementCleanup) state.contrastPlacementCleanup();
  }
  function placeContrastMarker(num, pageX, pageY, hex) {
    ensureContrastLineSvg();
    var existing = num === 1 ? state.contrast.ann1 : state.contrast.ann2;
    if (existing && existing.parentNode) existing.remove();
    var lbl = document.createElement("div");
    lbl.className = "aw-label is-success";
    lbl.style.position = "absolute";
    lbl.dataset.contrastMarker = String(num);
    lbl.innerHTML =
      '<button type="button" class="lbl-drag" aria-label="Drag marker ' +
      num +
      '. Use arrow keys to move">' +
      ICONS.dragDots +
      "</button>" +
      '<span class="lbl-tag">' +
      num +
      "</span>" +
      '<span class="lbl-txt lbl-hex">' +
      esc(hex.toUpperCase()) +
      "</span>";
    overlayEl.appendChild(lbl);
    // Clamp the auto-placed marker so it can't render off-screen near a viewport edge.
    var clamped = clampLabelPos(
      pageX,
      pageY - 14,
      lbl.offsetWidth,
      lbl.offsetHeight,
    );
    var initialTop = clamped.top,
      initialLeft = clamped.left;
    lbl.style.top = initialTop + "px";
    lbl.style.left = initialLeft + "px";
    if (num === 1) {
      state.contrast.ann1 = lbl;
      state.contrast.anchor1 = { x: pageX, y: pageY };
      state.contrast.off1 = { x: 0, y: 0 };
      state.contrast.base1 = { top: initialTop, left: initialLeft };
    } else {
      state.contrast.ann2 = lbl;
      state.contrast.anchor2 = { x: pageX, y: pageY };
      state.contrast.off2 = { x: 0, y: 0 };
      state.contrast.base2 = { top: initialTop, left: initialLeft };
    }
    var dragBtn = lbl.querySelector(".lbl-drag");
    dragBtn.addEventListener("pointerdown", function (e) {
      onContrastMarkerDragStart(e, num, lbl);
    });
    dragBtn.addEventListener("keydown", function (e) {
      onContrastMarkerKey(e, num, lbl);
    });
    renderContrastLines();
  }
  function ensureContrastLineSvg() {
    var svg = document.getElementById("aw-contrast-lines");
    if (svg) return svg;
    var docH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    );
    var docW = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    );
    var ns = "http://www.w3.org/2000/svg";
    svg = document.createElementNS(ns, "svg");
    svg.id = "aw-contrast-lines";
    svg.setAttribute("width", docW);
    svg.setAttribute("height", docH);
    svg.style.cssText =
      "position:absolute;top:0;left:0;pointer-events:none;overflow:visible;z-index:0";
    overlayEl.appendChild(svg);
    return svg;
  }
  function renderContrastLines() {
    var svg = document.getElementById("aw-contrast-lines");
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var ns = "http://www.w3.org/2000/svg";
    [1, 2].forEach(function (num) {
      var lbl = num === 1 ? state.contrast.ann1 : state.contrast.ann2;
      var anchor = num === 1 ? state.contrast.anchor1 : state.contrast.anchor2;
      var off = num === 1 ? state.contrast.off1 : state.contrast.off2;
      if (!lbl || !anchor || !off) return;
      if (off.x === 0 && off.y === 0) return;
      var lr = {
        top: lbl.offsetTop,
        left: lbl.offsetLeft,
        width: lbl.offsetWidth,
        height: lbl.offsetHeight,
      };
      var lp = edgePoint(lr, anchor.x, anchor.y);
      var g = document.createElementNS(ns, "g");
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", anchor.x);
      line.setAttribute("y1", anchor.y);
      line.setAttribute("x2", lp.x);
      line.setAttribute("y2", lp.y);
      line.setAttribute("stroke", "#2E7D32");
      line.setAttribute("stroke-width", "1.5");
      line.setAttribute("stroke-dasharray", "4 3");
      line.setAttribute("stroke-linecap", "round");
      g.appendChild(line);
      var anchorDot = document.createElementNS(ns, "circle");
      anchorDot.setAttribute("cx", anchor.x);
      anchorDot.setAttribute("cy", anchor.y);
      anchorDot.setAttribute("r", "3");
      anchorDot.setAttribute("fill", "#2E7D32");
      g.appendChild(anchorDot);
      var mx = (anchor.x + lp.x) / 2,
        my = (anchor.y + lp.y) / 2;
      var grip = document.createElementNS(ns, "circle");
      grip.setAttribute("cx", mx);
      grip.setAttribute("cy", my);
      grip.setAttribute("r", "5");
      grip.setAttribute("fill", "#fff");
      grip.setAttribute("stroke", "#2E7D32");
      grip.setAttribute("stroke-width", "2");
      grip.setAttribute("class", "aw-line-grip");
      grip.setAttribute("tabindex", "0");
      grip.setAttribute("role", "button");
      grip.setAttribute("aria-label", "Drag marker " + num);
      grip.addEventListener("pointerdown", function (e) {
        onContrastMarkerDragStart(e, num, lbl);
      });
      g.appendChild(grip);
      svg.appendChild(g);
    });
  }
  // ---------- Contrast marker drag ----------
  var cDrag = { active: false };
  function onContrastMarkerDragStart(e, num, lbl) {
    e.preventDefault();
    e.stopPropagation();
    var off = num === 1 ? state.contrast.off1 : state.contrast.off2;
    cDrag = {
      active: true,
      num: num,
      lbl: lbl,
      sx: e.clientX,
      sy: e.clientY,
      bx: off.x,
      by: off.y,
    };
    lbl.classList.add("is-dragging");
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch (ex) {}
    document.addEventListener("pointermove", onContrastMarkerDragMove);
    document.addEventListener("pointerup", onContrastMarkerDragEnd);
    document.addEventListener("pointercancel", onContrastMarkerDragEnd);
  }
  function onContrastMarkerDragMove(e) {
    if (!cDrag.active) return;
    var newOff = {
      x: cDrag.bx + e.clientX - cDrag.sx,
      y: cDrag.by + e.clientY - cDrag.sy,
    };
    applyContrastMarkerOffset(cDrag.num, newOff);
  }
  function onContrastMarkerDragEnd() {
    if (cDrag.lbl) cDrag.lbl.classList.remove("is-dragging");
    cDrag.active = false;
    document.removeEventListener("pointermove", onContrastMarkerDragMove);
    document.removeEventListener("pointerup", onContrastMarkerDragEnd);
    document.removeEventListener("pointercancel", onContrastMarkerDragEnd);
  }
  function onContrastMarkerKey(e, num, lbl) {
    var step = e.shiftKey ? 25 : 5;
    var off = num === 1 ? state.contrast.off1 : state.contrast.off2;
    var newOff = { x: off.x, y: off.y };
    var dir = null;
    switch (e.key) {
      case "ArrowUp":
        newOff.y -= step;
        dir = "up";
        break;
      case "ArrowDown":
        newOff.y += step;
        dir = "down";
        break;
      case "ArrowLeft":
        newOff.x -= step;
        dir = "left";
        break;
      case "ArrowRight":
        newOff.x += step;
        dir = "right";
        break;
      default:
        return;
    }
    e.preventDefault();
    applyContrastMarkerOffset(num, newOff);
    // Markers move in unbounded offset space (no viewport clamp), so no edge feedback.
    announceMove(lbl, dir, null);
  }
  function applyContrastMarkerOffset(num, off) {
    var lbl = num === 1 ? state.contrast.ann1 : state.contrast.ann2;
    var base = num === 1 ? state.contrast.base1 : state.contrast.base2;
    if (!lbl || !base) return;
    lbl.style.top = base.top + off.y + "px";
    lbl.style.left = base.left + off.x + "px";
    if (num === 1) state.contrast.off1 = off;
    else state.contrast.off2 = off;
    renderContrastLines();
  }
  // Generic modal open/close, shared by Help and Settings.
  function openModal(backdropEl, modalElToOpen) {
    state.modalReturnFocus = document.activeElement;
    state.modalOpen = true;
    state.activeModalEl = modalElToOpen;
    backdropEl.hidden = false;
    requestAnimationFrame(function () {
      var heading = modalElToOpen.querySelector("h1, h2");
      (heading || modalElToOpen).focus();
    });
  }
  function closeModal() {
    if (!state.modalOpen) return;
    state.modalOpen = false;
    if (modalBackdropEl) modalBackdropEl.hidden = true;
    if (settingsBackdropEl) settingsBackdropEl.hidden = true;
    // Discard any captured-but-unsaved shortcut so reopening shows the saved one.
    pendingShortcut = cloneShortcut(state.shortcut);
    if (shortcutInputEl) shortcutInputEl.value = formatShortcut(state.shortcut);
    state.activeModalEl = null;
    if (state.modalReturnFocus && state.modalReturnFocus.focus) {
      state.modalReturnFocus.focus();
    }
    state.modalReturnFocus = null;
  }
  function openHelp() {
    openModal(modalBackdropEl, modalEl);
  }
  function openSettings() {
    openModal(settingsBackdropEl, settingsModalEl);
  }
  function getFocusable(root) {
    var sel =
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    return Array.from(root.querySelectorAll(sel)).filter(isVisible);
  }
  function onModalKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key !== "Tab") return;
    var trapEl = state.activeModalEl || modalEl;
    var focusables = getFocusable(trapEl);
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    var first = focusables[0],
      last = focusables[focusables.length - 1];
    var active = document.activeElement;
    var inFocusables = focusables.indexOf(active) >= 0;
    if (!inFocusables) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }
  // Global shortcut: move focus to the results panel.
  function onGlobalKey(e) {
    if (state.modalOpen) return;
    if (!matchesShortcut(e, state.shortcut)) return;
    // A modifier-less shortcut must not hijack typing in a page field.
    if (
      !shortcutHasModifier(state.shortcut) &&
      isEditableTarget(document.activeElement)
    )
      return;
    if (!state.panelVisible || !panelEl) return;
    e.preventDefault();
    // When minimised the title is hidden; send focus to the maximise pill instead.
    (state.panelMinimized ? panelMaxBtn : panelTitleEl || panelEl).focus();
    positionPanel();
  }
  // ---------- Widget position ----------
  function positionWidget(keepCurrent) {
    if (!widgetEl) return;
    var w = widgetEl.offsetWidth,
      h = widgetEl.offsetHeight;
    if (!keepCurrent || !state.pos) {
      state.pos = {
        left: Math.round((window.innerWidth - w) / 2),
        top: Math.round(window.innerHeight - h - 24),
      };
    }
    state.pos.left = Math.min(
      Math.max(state.pos.left, 8),
      window.innerWidth - w - 8,
    );
    state.pos.top = Math.min(
      Math.max(state.pos.top, 8),
      window.innerHeight - h - 8,
    );
    widgetEl.style.left = state.pos.left + "px";
    widgetEl.style.top = state.pos.top + "px";
  }
  function toggleOrientation() {
    state.vertical = !state.vertical;
    widgetEl.classList.toggle("is-vertical", state.vertical);
    widgetEl.setAttribute(
      "aria-orientation",
      state.vertical ? "vertical" : "horizontal",
    );
    widgetEl.querySelector(".aw-grip").innerHTML =
      (state.vertical ? ICONS.gripV : ICONS.gripH) +
      '<span class="aw-tooltip">Drag or arrow keys</span>';
    var btn = document.getElementById("aw-orient");
    btn.innerHTML =
      (state.vertical ? ICONS.toHorizontal : ICONS.toVertical) +
      '<span class="aw-tooltip">' +
      (state.vertical ? "Horizontal" : "Vertical") +
      "</span>";
    btn.setAttribute(
      "aria-label",
      state.vertical ? "Horizontal layout" : "Vertical layout",
    );
    requestAnimationFrame(function () {
      positionWidget(true);
    });
  }
  function removeWidget() {
    if (state.activeToolCleanup) {
      try {
        state.activeToolCleanup();
      } catch (e) {}
      state.activeToolCleanup = null;
    }
    cancelContrastPlacement();
    clearTimeout(state.moveAnnounceTimer);
    window.removeEventListener("scroll", onUpdate);
    window.removeEventListener("resize", onUpdate);
    document.removeEventListener("keydown", onGlobalKey);
    if (widgetEl) widgetEl.remove();
    if (overlayEl) overlayEl.remove();
    if (toastEl) toastEl.remove();
    if (liveEl) liveEl.remove();
    if (modalBackdropEl) modalBackdropEl.remove();
    if (settingsBackdropEl) settingsBackdropEl.remove();
    if (panelEl) panelEl.remove();
    if (styleEl) styleEl.remove();
    window.__intopiaA11yWidget = false;
  }
  // ---------- Widget drag (pointer) ----------
  var wDrag = { active: false, dx: 0, dy: 0 };
  function onWidgetDragStart(e) {
    var r = widgetEl.getBoundingClientRect();
    wDrag = { active: true, dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.target.setPointerCapture(e.pointerId);
    e.preventDefault();
    document.addEventListener("pointermove", onWidgetDragMove);
    document.addEventListener("pointerup", onWidgetDragEnd);
    document.addEventListener("pointercancel", onWidgetDragEnd);
  }
  function onWidgetDragMove(e) {
    if (!wDrag.active) return;
    var w = widgetEl.offsetWidth,
      h = widgetEl.offsetHeight;
    state.pos = {
      left: Math.min(
        Math.max(e.clientX - wDrag.dx, 8),
        window.innerWidth - w - 8,
      ),
      top: Math.min(
        Math.max(e.clientY - wDrag.dy, 8),
        window.innerHeight - h - 8,
      ),
    };
    widgetEl.style.left = state.pos.left + "px";
    widgetEl.style.top = state.pos.top + "px";
  }
  function onWidgetDragEnd() {
    wDrag.active = false;
    document.removeEventListener("pointermove", onWidgetDragMove);
    document.removeEventListener("pointerup", onWidgetDragEnd);
    document.removeEventListener("pointercancel", onWidgetDragEnd);
  }
  // ---------- Widget drag (keyboard) ----------
  function onGripKey(e) {
    var step = e.shiftKey ? 50 : 10;
    if (!state.pos) return;
    var before = { left: state.pos.left, top: state.pos.top };
    var dir = null,
      axis = null;
    switch (e.key) {
      case "ArrowUp":
        state.pos.top -= step;
        dir = "up";
        axis = "y";
        break;
      case "ArrowDown":
        state.pos.top += step;
        dir = "down";
        axis = "y";
        break;
      case "ArrowLeft":
        state.pos.left -= step;
        dir = "left";
        axis = "x";
        break;
      case "ArrowRight":
        state.pos.left += step;
        dir = "right";
        axis = "x";
        break;
      default:
        return;
    }
    e.preventDefault();
    positionWidget(true); // clamps state.pos to viewport margins
    announceMove(widgetEl, dir, clampEdges(before, state.pos, axis, dir));
  }
  // ---------- Tool activation ----------
  function setTool(toolId) {
    // Tear down any previous interactive tool first (Colour Contrast).
    if (state.activeToolCleanup) {
      try {
        state.activeToolCleanup();
      } catch (e) {}
      state.activeToolCleanup = null;
    }
    // A fresh tool selection always opens expanded.
    state.panelMinimized = false;
    if (panelEl) panelEl.classList.remove("is-minimized");
    state.tool = toolId;
    state.offsets = new Map();
    state.labelDims = new Map();
    state.hiddenItems = new Set();
    state.items = [];
    // Remember which toolbar button opened the panel, to restore focus on close.
    state.panelReturnFocus = toolId
      ? widgetEl.querySelector('[data-tool="' + toolId + '"]')
      : null;
    TOOLS.forEach(function (t) {
      var btn = widgetEl.querySelector('[data-tool="' + t.id + '"]');
      var active = state.tool === t.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.querySelector(".aw-count").style.display = "none";
    });
    syncToolbarCompletedBadges();
    renderOverlay();
    if (!toolId) {
      hidePanel();
      return;
    }
    var def = TOOLS.find(function (t) {
      return t.id === toolId;
    });
    if (def && def.manual) {
      // Manual tools show static testing instructions in the panel.
      setPanelClass("");
      setPanelTitle(panelTitleFor(toolId));
      panelCopyBtn.hidden = true;
      renderPanelBody();
      showPanel();
      syncPanelCompleteBtn();
      announceTool();
      return;
    }
    if (IS_INTERACTIVE_TOOL[toolId]) {
      // Interactive tools handle their own UI.
      panelCopyBtn.hidden = false;
      if (toolId === "contrast") activateContrast();
      syncPanelCompleteBtn();
      return;
    }
    panelCopyBtn.hidden = false;
    runScan();
    announceTool();
    syncPanelCompleteBtn();
  }
  function runScan() {
    if (!state.tool || IS_INTERACTIVE_TOOL[state.tool]) return;
    state.items = (
      SCANNERS[state.tool] ||
      function () {
        return [];
      }
    )();
    renderOverlay();
    updateBadge();
    // Open the results panel for scan-based tools.
    setPanelTitle(panelTitleFor(state.tool));
    setPanelClass("");
    renderPanelBody();
    if (state.panelMinimized) updateMiniButton();
    showPanel();
    requestAnimationFrame(function () {
      measureLabels();
      clampScanLabels();
      renderLines();
    });
  }
  function panelTitleFor(toolId) {
    var def = TOOLS.find(function (t) {
      return t.id === toolId;
    });
    var name = def ? def.label : toolId;
    if (def && def.manual) return name;
    if (!state.items.length) return name + " (0)";
    var issues = state.items.filter(function (i) {
      return i.isIssue;
    }).length;
    return (
      name +
      " (" +
      state.items.length +
      (issues ? ", " + issues + " issue" + (issues === 1 ? "" : "s") : "") +
      ")"
    );
  }
  function updateBadge() {
    if (!state.tool) return;
    var btn = widgetEl.querySelector('[data-tool="' + state.tool + '"]');
    var c = btn.querySelector(".aw-count");
    if (state.items.length) {
      c.textContent = state.items.length;
      c.style.display = "";
    } else c.style.display = "none";
    var def = TOOLS.find(function (t) {
      return t.id === state.tool;
    });
    if (def) refreshToolBtnAria(def);
  }
  // ---------- Overlay ----------
  function typeClass(item) {
    if (item.type === "warning") return " is-warning";
    if (item.type === "success") return " is-success";
    if (item.type === "error" || item.isIssue) return " is-issue";
    return "";
  }
  function renderOverlay() {
    overlayEl.innerHTML = "";
    if (!state.tool || !state.items.length) return;
    var docH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    );
    var docW = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    );
    var container = document.createElement("div");
    container.className = "aw-overlay";
    container.style.cssText =
      "width:" +
      docW +
      "px;height:" +
      docH +
      "px;position:absolute;top:0;left:0";
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", docW);
    svg.setAttribute("height", docH);
    svg.style.cssText =
      "position:absolute;top:0;left:0;pointer-events:none;overflow:visible";
    svg.id = "aw-lines";
    container.appendChild(svg);
    state.items.forEach(function (item, i) {
      var tc = typeClass(item);
      var outline = document.createElement("div");
      outline.className = "aw-outline" + tc;
      outline.style.cssText =
        "top:" +
        (item.rect.top - 2) +
        "px;left:" +
        (item.rect.left - 2) +
        "px;width:" +
        (item.rect.width + 4) +
        "px;height:" +
        (item.rect.height + 4) +
        "px";
      outline.dataset.idx = i;
      container.appendChild(outline);
      // Optional centre circle (Touch Target)
      if (item.circle) {
        var ccx = item.rect.left + item.rect.width / 2;
        var ccy = item.rect.top + item.rect.height / 2;
        var r = item.circle.radius;
        var cwrap = document.createElementNS(svgNS, "svg");
        cwrap.setAttribute("class", "aw-tt-circle");
        cwrap.setAttribute("width", r * 2);
        cwrap.setAttribute("height", r * 2);
        cwrap.style.left = ccx - r + "px";
        cwrap.style.top = ccy - r + "px";
        cwrap.setAttribute("data-idx", i);
        var circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", r);
        circle.setAttribute("cy", r);
        circle.setAttribute("r", r);
        circle.setAttribute("fill", item.circle.fill);
        circle.setAttribute("stroke", item.circle.stroke);
        circle.setAttribute("stroke-width", item.circle.strokeWidth);
        cwrap.appendChild(circle);
        container.appendChild(cwrap);
      }
      var off = state.offsets.get(item.el) || { x: 0, y: 0 };
      var bTop =
        item.rect.top > 28
          ? item.rect.top - 28
          : item.rect.top + item.rect.height + 4;
      var label = document.createElement("div");
      label.className = "aw-label" + tc;
      label.style.cssText =
        "top:" + (bTop + off.y) + "px;left:" + (item.rect.left + off.x) + "px";
      // Touch Target annotations are decluttered to just the size (plus "Fail"
      // on failure); role/name stay in the panel, export and button aria-labels.
      var isTouch = state.tool === "touch";
      var touchDims = item.dims
        ? "W" +
          Math.round(item.dims.width) +
          "×H" +
          Math.round(item.dims.height)
        : item.tag || "";
      var touchPill = item.isIssue ? "Fail " + touchDims : touchDims;
      if (isTouch) {
        label.title =
          item.label +
          " · " +
          (item.isIssue ? "Fail" : "Pass") +
          " · " +
          touchDims;
      } else {
        var titleParts = [item.tag + ": " + item.label];
        if (item.subText) titleParts.push(item.subText);
        if (item.issueText) titleParts.push(item.issueText);
        label.title = titleParts.join(" · ");
      }
      label.dataset.idx = i;
      // Build label markup. If the item has extra lines (sub/issue/markup),
      // wrap the text + extras inside .lbl-txt-wrap so they stack vertically.
      var hasExtras = !!(item.subText || item.issueText || item.markupText);
      var inner =
        '<button type="button" class="lbl-drag" aria-label="Drag annotation. Use arrow keys to move">' +
        ICONS.dragDots +
        "</button>" +
        '<span class="lbl-tag">' +
        esc(isTouch ? touchPill : item.tag) +
        "</span>";
      if (isTouch) {
        // Compact: the size (with "Fail" on failure) is the whole label.
      } else if (hasExtras) {
        inner +=
          '<span class="lbl-txt-wrap">' +
          '<span class="lbl-main">' +
          esc(item.label) +
          "</span>";
        if (item.issueText)
          inner += '<span class="lbl-issue">' + esc(item.issueText) + "</span>";
        if (item.subText)
          inner += '<span class="lbl-sub">' + esc(item.subText) + "</span>";
        if (item.markupText)
          inner +=
            '<span class="lbl-markup">' + esc(item.markupText) + "</span>";
        inner += "</span>";
      } else {
        inner += '<span class="lbl-txt">' + esc(item.label) + "</span>";
      }
      inner +=
        '<span class="lbl-sep"></span>' +
        '<button type="button" class="lbl-copy" aria-label="Copy edit prompt for this element">' +
        ICONS.copy +
        "</button>";
      label.innerHTML = inner;
      // Accessible names that identify which annotation each button controls,
      // e.g. "Drag Email textbox annotation. Use arrow keys to move".
      var desc = (isTouch ? item.label : item.label + " " + item.tag)
        .replace(/\s+/g, " ")
        .trim();
      var dragBtn = label.querySelector(".lbl-drag");
      dragBtn.setAttribute(
        "aria-label",
        "Drag " + desc + " annotation. Use arrow keys to move",
      );
      dragBtn.addEventListener("pointerdown", function (e) {
        onLabelDragStart(e, item, label);
      });
      dragBtn.addEventListener("keydown", function (e) {
        onLabelKey(e, item, label);
      });
      var copyBtn = label.querySelector(".lbl-copy");
      copyBtn.setAttribute(
        "aria-label",
        "Copy edit prompt for " + desc + " annotation",
      );
      copyBtn.addEventListener("click", function () {
        onCopy(item, copyBtn);
      });
      container.appendChild(label);
      // Apply any user-hidden state from prior scans
      if (state.hiddenItems.has(state.tool + ":" + i)) {
        label.style.display = "none";
        outline.style.display = "none";
        var cw = container.querySelector('.aw-tt-circle[data-idx="' + i + '"]');
        if (cw) cw.style.display = "none";
      }
    });
    overlayEl.appendChild(container);
  }
  function measureLabels() {
    overlayEl.querySelectorAll(".aw-label").forEach(function (lbl) {
      var i = parseInt(lbl.dataset.idx, 10);
      if (i >= 0 && i < state.items.length) {
        var r = lbl.getBoundingClientRect();
        state.labelDims.set(state.items[i].el, {
          width: r.width,
          height: r.height,
        });
      }
    });
  }
  // Keep a label box within the document/overlay bounds so it can't render off-screen.
  // Mirrors the panel/toolbar clamp idiom; bounds are the overlay's content size, which
  // equals the viewport width when there is no horizontal scroll.
  function clampLabelPos(left, top, w, h) {
    var M = 6;
    var docW = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    );
    var docH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    );
    return {
      left: Math.min(Math.max(left, M), Math.max(docW - w - M, M)),
      top: Math.min(Math.max(top, M), Math.max(docH - h - M, M)),
    };
  }
  // After labels are measured, nudge any that would overflow back inside the bounds.
  function clampScanLabels() {
    state.items.forEach(function (item, i) {
      var lbl = overlayEl.querySelector('.aw-label[data-idx="' + i + '"]');
      if (!lbl) return;
      var dim = state.labelDims.get(item.el);
      if (!dim) return;
      var off = state.offsets.get(item.el) || { x: 0, y: 0 };
      var bTop =
        item.rect.top > 28
          ? item.rect.top - 28
          : item.rect.top + item.rect.height + 4;
      var pos = clampLabelPos(
        item.rect.left + off.x,
        bTop + off.y,
        dim.width,
        dim.height,
      );
      lbl.style.left = pos.left + "px";
      lbl.style.top = pos.top + "px";
    });
  }
  // ---------- Label drag (pointer) ----------
  var lDrag = { active: false };
  function onLabelDragStart(e, item, lbl) {
    e.preventDefault();
    e.stopPropagation();
    var cur = state.offsets.get(item.el) || { x: 0, y: 0 };
    lDrag = {
      active: true,
      el: item.el,
      lbl: lbl,
      sx: e.clientX,
      sy: e.clientY,
      bx: cur.x,
      by: cur.y,
    };
    lbl.classList.add("is-dragging");
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch (ex) {}
    document.addEventListener("pointermove", onLabelDragMove);
    document.addEventListener("pointerup", onLabelDragEnd);
    document.addEventListener("pointercancel", onLabelDragEnd);
  }
  function onLabelDragMove(e) {
    if (!lDrag.active) return;
    var off = {
      x: lDrag.bx + e.clientX - lDrag.sx,
      y: lDrag.by + e.clientY - lDrag.sy,
    };
    applyLabelOffset(lDrag.el, lDrag.lbl, off);
  }
  function onLabelDragEnd() {
    if (lDrag.lbl) lDrag.lbl.classList.remove("is-dragging");
    lDrag.active = false;
    document.removeEventListener("pointermove", onLabelDragMove);
    document.removeEventListener("pointerup", onLabelDragEnd);
    document.removeEventListener("pointercancel", onLabelDragEnd);
    renderLines();
  }
  // ---------- Label drag (keyboard) ----------
  function onLabelKey(e, item, lbl) {
    var step = e.shiftKey ? 25 : 5;
    var off = state.offsets.get(item.el) || { x: 0, y: 0 };
    var dir = null;
    switch (e.key) {
      case "ArrowUp":
        off.y -= step;
        dir = "up";
        break;
      case "ArrowDown":
        off.y += step;
        dir = "down";
        break;
      case "ArrowLeft":
        off.x -= step;
        dir = "left";
        break;
      case "ArrowRight":
        off.x += step;
        dir = "right";
        break;
      default:
        return;
    }
    e.preventDefault();
    applyLabelOffset(item.el, lbl, off);
    // Labels move in unbounded offset space (no viewport clamp), so no edge feedback;
    // the zone phrase still reports the label's actual on-screen position.
    announceMove(lbl, dir, null);
  }
  function applyLabelOffset(el, lbl, off) {
    state.offsets.set(el, off);
    var idx = state.items.findIndex(function (it) {
      return it.el === el;
    });
    if (idx >= 0) {
      var item = state.items[idx];
      var bTop =
        item.rect.top > 28
          ? item.rect.top - 28
          : item.rect.top + item.rect.height + 4;
      var dim = state.labelDims.get(el) || {
        width: lbl.offsetWidth,
        height: lbl.offsetHeight,
      };
      var pos = clampLabelPos(
        item.rect.left + off.x,
        bTop + off.y,
        dim.width,
        dim.height,
      );
      lbl.style.top = pos.top + "px";
      lbl.style.left = pos.left + "px";
    }
    renderLines();
  }
  function renderLines() {
    var svg = document.getElementById("aw-lines");
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var ns = "http://www.w3.org/2000/svg";
    state.items.forEach(function (item, idx) {
      if (state.hiddenItems.has(state.tool + ":" + idx)) return;
      var off = state.offsets.get(item.el) || { x: 0, y: 0 };
      if (off.x === 0 && off.y === 0) return;
      var dim = state.labelDims.get(item.el);
      if (!dim) return;
      var bTop =
        item.rect.top > 28
          ? item.rect.top - 28
          : item.rect.top + item.rect.height + 4;
      var lr = {
        top: bTop + off.y,
        left: item.rect.left + off.x,
        width: dim.width,
        height: dim.height,
      };
      var lCx = lr.left + lr.width / 2,
        lCy = lr.top + lr.height / 2;
      var eCx = item.rect.left + item.rect.width / 2,
        eCy = item.rect.top + item.rect.height / 2;
      var ep = edgePoint(item.rect, lCx, lCy),
        lp = edgePoint(lr, eCx, eCy);
      var stroke = item.isIssue ? "var(--aw-issue)" : "var(--aw-accent)";
      var g = document.createElementNS(ns, "g");
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", ep.x);
      line.setAttribute("y1", ep.y);
      line.setAttribute("x2", lp.x);
      line.setAttribute("y2", lp.y);
      line.setAttribute("stroke", stroke);
      line.setAttribute("stroke-width", "1.5");
      line.setAttribute("stroke-dasharray", "4 3");
      line.setAttribute("stroke-linecap", "round");
      g.appendChild(line);
      var circ = document.createElementNS(ns, "circle");
      circ.setAttribute("cx", ep.x);
      circ.setAttribute("cy", ep.y);
      circ.setAttribute("r", "2.5");
      circ.setAttribute("fill", stroke);
      g.appendChild(circ);
      var mx = (ep.x + lp.x) / 2,
        my = (ep.y + lp.y) / 2;
      var grip = document.createElementNS(ns, "circle");
      grip.setAttribute("cx", mx);
      grip.setAttribute("cy", my);
      grip.setAttribute("r", "5");
      grip.setAttribute("fill", "#fff");
      grip.setAttribute("stroke", stroke);
      grip.setAttribute("stroke-width", "2");
      grip.setAttribute("class", "aw-line-grip");
      grip.setAttribute("tabindex", "0");
      grip.setAttribute("role", "button");
      grip.setAttribute("aria-label", "Drag annotation " + (idx + 1));
      grip.addEventListener("pointerdown", function (e) {
        var lbl = overlayEl.querySelector('.aw-label[data-idx="' + idx + '"]');
        if (lbl) onLabelDragStart(e, item, lbl);
      });
      g.appendChild(grip);
      svg.appendChild(g);
    });
  }
  // ---------- Copy prompt ----------
  function onCopy(item, btn) {
    var text = buildPrompt(item, state.tool);
    navigator.clipboard.writeText(text).catch(function () {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (ex) {}
      document.body.removeChild(ta);
    });
    btn.innerHTML = ICONS.check;
    btn.classList.add("is-copied");
    clearTimeout(state.copiedTimer);
    state.copiedTimer = setTimeout(function () {
      btn.innerHTML = ICONS.copy;
      btn.classList.remove("is-copied");
    }, 1400);
    showToast("Prompt copied to clipboard");
  }
  // The visible toast and the live-region announcement always carry the same
  // text: liveEl (persistent) announces; the toast is visual only.
  function dismissToast() {
    toastEl.innerHTML = "";
  }
  // ---------- Keyboard-move announcements ----------
  // SR-only announcement via the persistent polite live region. No visual toast,
  // so keyboard moves never spam toasts. Some screen readers (notably VoiceOver)
  // skip a live-region update whose text matches what they last spoke, which would
  // silence repeated same-direction moves. Append an invisible non-breaking space
  // when the message repeats so the text node always differs and is re-announced;
  // a trailing nbsp is not voiced.
  var lastAnnounce = "";
  function announce(msg) {
    if (!liveEl) return;
    if (msg === lastAnnounce) msg += " ";
    lastAnnounce = msg;
    liveEl.textContent = msg;
  }
  // Trailing debounce: a burst of arrow presses (or a held key) collapses into one
  // settled announcement reflecting the final resting position. Each press resets
  // the timer, so only a pause longer than the window produces a new announcement.
  // 600ms is wide enough that deliberate repeated presses ("left, left, left")
  // collapse into one, while a single press still announces in well under a second.
  var MOVE_ANNOUNCE_DELAY = 600;
  function scheduleMoveAnnounce(msg) {
    clearTimeout(state.moveAnnounceTimer);
    state.moveAnnounceTimer = setTimeout(function () {
      announce(msg);
    }, MOVE_ANNOUNCE_DELAY);
  }
  // Describe where an element now sits, by thirds of the viewport (from its centre).
  // Always vertical then horizontal, e.g. "top right", "centre right"; the dead
  // centre is the only single-word case.
  function zonePhrase(el) {
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    var h =
      cx < window.innerWidth / 3
        ? "left"
        : cx > (window.innerWidth * 2) / 3
          ? "right"
          : "centre";
    var v =
      cy < window.innerHeight / 3
        ? "top"
        : cy > (window.innerHeight * 2) / 3
          ? "bottom"
          : "centre";
    if (v === "centre" && h === "centre")
      return "Positioned in the centre of the screen.";
    return "Positioned near the " + v + " " + h + ".";
  }
  // An axis value unchanged after clamping means the element is against that edge
  // (the step is always non-zero, so no movement can only mean a clamp).
  function clampEdges(before, after, axis, dir) {
    var edges = { x: null, y: null };
    if (axis === "y" && after.top === before.top)
      edges.y = dir === "up" ? "top" : "bottom";
    if (axis === "x" && after.left === before.left)
      edges.x = dir === "left" ? "left" : "right";
    return edges;
  }
  // Compose and schedule the message: edge feedback wins over the zone description.
  function announceMove(el, dirWord, edges) {
    var msg =
      edges && (edges.x || edges.y)
        ? "At the " + (edges.y || edges.x) + " edge."
        : "Moved " + dirWord + ". " + zonePhrase(el);
    scheduleMoveAnnounce(msg);
  }
  function showToast(msg) {
    if (liveEl) liveEl.textContent = msg;
    clearTimeout(state.toastTimer);
    toastEl.innerHTML = "";
    var t = document.createElement("div");
    t.className = "aw-toast";
    t.innerHTML =
      ICONS.checkLg + ' <span class="aw-toast-msg">' + esc(msg) + "</span>";
    if (state.toast.autoDismiss) {
      toastEl.appendChild(t);
      state.toastTimer = setTimeout(dismissToast, state.toast.delayMs);
    } else {
      // Persistent toast: stays until the user closes it via this button.
      t.classList.add("has-close");
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "aw-toast-close";
      closeBtn.setAttribute("aria-label", "Dismiss alert");
      closeBtn.innerHTML = ICONS.remove;
      closeBtn.addEventListener("click", function () {
        dismissToast();
        // Focus is being removed; send it somewhere sensible on the toolbar.
        var returnTo =
          state.panelReturnFocus && document.contains(state.panelReturnFocus)
            ? state.panelReturnFocus
            : widgetEl &&
              (widgetEl.querySelector(".aw-grip") ||
                widgetEl.querySelector(".aw-btn"));
        if (returnTo && returnTo.focus) returnTo.focus();
      });
      t.appendChild(closeBtn);
      toastEl.appendChild(t);
    }
  }
  // Compose the activation message shown in the toast + announced to the live
  // region. Mirrors the visible count, plus the focus-panel shortcut hint.
  function announceTool() {
    if (!state.tool) return;
    var def = TOOLS.find(function (t) {
      return t.id === state.tool;
    });
    var name = def ? def.label : state.tool;
    var msg;
    var noun = (def && def.countNoun) || name.toLowerCase();
    if (def && def.manual) {
      msg = name + " testing guide opened.";
    } else if (!state.items.length) {
      msg = "No " + noun + " found.";
    } else {
      var issues = state.items.filter(function (i) {
        return i.isIssue;
      }).length;
      msg =
        state.items.length +
        " " +
        noun +
        " found" +
        (issues > 0 ? ", " + issues + " need review" : "") +
        ".";
    }
    if (state.panelVisible) {
      msg +=
        " Press " +
        formatShortcut(state.shortcut) +
        " to go to the results panel.";
    }
    showToast(msg);
  }
  var flashTimer = null;
  var flashRaf = 0;
  var FLASH_DURATION_MS = 2800;
  function flashElement(el) {
    if (!el || !document.body.contains(el)) {
      showToast("Element no longer in the page");
      return;
    }
    var rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      showToast("Element is not visible");
      return;
    }
    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });
    var prev = overlayEl.querySelector(".aw-flash-outline");
    if (prev) prev.remove();
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    if (flashRaf) {
      cancelAnimationFrame(flashRaf);
      flashRaf = 0;
    }
    var flash = document.createElement("div");
    flash.className = "aw-flash-outline";
    overlayEl.appendChild(flash);
    // Track the element across smooth-scroll so the outline lands on (and stays on) the target.
    var endAt = performance.now() + FLASH_DURATION_MS;
    function step() {
      if (!document.body.contains(el)) {
        if (flash.parentNode) flash.remove();
        flashRaf = 0;
        return;
      }
      var r = el.getBoundingClientRect();
      flash.style.left = r.left + window.scrollX - 4 + "px";
      flash.style.top = r.top + window.scrollY - 4 + "px";
      flash.style.width = r.width + 8 + "px";
      flash.style.height = r.height + 8 + "px";
      if (performance.now() < endAt) {
        flashRaf = requestAnimationFrame(step);
      } else {
        flashRaf = 0;
      }
    }
    flashRaf = requestAnimationFrame(step);
    flashTimer = setTimeout(function () {
      if (flash.parentNode) flash.remove();
      flashTimer = null;
    }, FLASH_DURATION_MS + 100);
  }
  // ---------- Scroll / resize ----------
  var raf = 0;
  function onUpdate() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      if (state.tool) runScan();
      positionWidget(true);
    });
  }
  // ---------- Boot ----------
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
