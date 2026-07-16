# Intopia Accessibility Widget

A single-file, self-contained accessibility widget that injects a floating toolbar into any web page and annotates it with accessibility information: heading structure, the name/role/value of interactive elements, image alternatives, colour contrast, and touch-target sizing. 

Developed to work with the intopia-a11y-guideline skill for Figma Make.

Built by [Intopia](https://intopia.digital).

## Tools

| Tool | What it checks |
|---|---|
| **Headings** | Heading structure. Flags empty headings, skipped levels, multiple H1s, and `role="heading"` without `aria-level`. These are structural advisories, not strict failures, so they are flagged amber. |
| **Name, Role, Value** | Every interactive element with its role, accessible name, current value, and ARIA states. Flags elements missing a role (for example a focusable `div`) or an accessible name. |
| **Images / Alt Text** | Tier-based audit of `<img>`, `<svg>`, `role="img"`, `<input type="image">`, figures, font icons, and CSS background images. Splits results into definite issues and items needing human review. |
| **Colour Contrast** | Pick two colours with the browser EyeDropper and read the contrast ratio against the 3:1, 4.5:1, and 7:1 thresholds. Chrome only (see Browser support). |
| **Touch Target** | Flags controls under 24x24 CSS pixels that also fail the centre-to-centre spacing exception. A control's target absorbs an adjacent associated label. |
| **Keyboard** | Manual check. Opens a step-by-step checklist for testing keyboard access: logical tab order, a visible focus indicator, controls operable with Enter, Space and arrow keys, no keyboard traps, and working skip links. |
| **Responsive** | Manual check. Opens a checklist for testing reflow at a mobile viewport: content reflows with no horizontal scroll, nothing is lost, cut off, overlapping, or pushed outside the viewport. |

The first five tools annotate the page and produce a results panel. **Keyboard** and **Responsive** are manual tools: instead of annotating, they open a short checklist guiding you through a test a human still has to do by eye.

## Install

No build tools, npm, or dependencies. The widget is one JavaScript file that injects its own styles and DOM. The intopia-a11y-guideline skill instructs the Figma Make agent to add the script to the project.

```html
<script src="https://cdn.jsdelivr.net/gh/Intopia/intopia-a11y-guideline-toolbar@main/intopia-accessibility-toolbar.js"></script>
```

## Using it

1. The toolbar appears at the bottom-right of the page.
2. Click a tool to turn it on. Click it again to turn it off. One tool is active at a time.
3. A results panel opens at the bottom-right. Each row has:
   - a checkbox to hide or show that individual annotation, and
   - a **Copy as markdown** export for the whole result set.
4. On-page annotations also have a per-element **Copy** button that copies an edit prompt you can paste back to an AI coding agent to fix the issue.

The toolbar, results panel, and annotation labels can all be dragged. Tab to a drag handle, then use the arrow keys to move it. A configurable keyboard shortcut moves focus straight to the results panel (set it in the widget's Settings).

To remove the widget, reload the page (if injected manually) or, when working with an AI agent, ask the agent to remove it.

## Browser support

Everything works in current Chromium browsers (Chrome, Edge). The **Colour Contrast** tool relies on the [EyeDropper API](https://developer.mozilla.org/en-US/docs/Web/API/EyeDropper), which is Chromium only; the other tools work anywhere modern.

## Demos

The [demo/](demo/) folder contains fixtures with deliberate good and bad examples for testing:

- [all-tools.html](demo/all-tools.html): a full test bench exercising every category of all five tools, each case labelled with its expected result.

## Attributions

The Touch Target tool is adapted from Steve Faulkner's [Touch Target bookmarklet](https://github.com/stevefaulkner/targetsize).

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
