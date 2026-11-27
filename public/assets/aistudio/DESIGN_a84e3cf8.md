# Design System: Fútbol en la Piel
**Project ID:** local-nextjs-ecommerce-template (synthesized from `src/`)

## 1. Visual Theme & Atmosphere
An editorial, photographic, and high-contrast sports storefront built around the energy of Uruguayan football culture. The aesthetic is **restrained, crisp, and architectural**—prioritizing true-color jersey photography framed by razor-sharp structural rules (`1px` hairlines and `2px` bar dividers) over decorative gradients or heavy drop shadows. The mood balances **sporty precision** (condensed uppercase display headlines and tabular monospace pricing) with **airy mineral-white breathing room**, letting club colors, retro kits, and Mundial 2026 editions command visual attention without visual clutter.

## 2. Color Palette & Roles
* **Mineral Paper White (`#F6F8FA`)**: Primary page background (`--color-paper`), providing a clean, non-glare canvas that avoids stark pure white.
* **Soft Frost Surface (`#ECEFF3`)**: Secondary surface (`--color-paper-2`) used for the footer, subtle image placeholders, and recessed UI sections.
* **Muted Slate Mist (`#DFE3E8`)**: Tertiary surface (`--color-paper-3`) used for subtle gradient fallbacks and inactive container backgrounds.
* **Deep Midnight Pitch Navy (`#0B1233`)**: Primary ink (`--color-ink`) for headlines, high-contrast body text, primary button hover states, and strong structural borders.
* **Dark Indigo Charcoal (`#17203D`)**: Secondary ink (`--color-ink-2`) for lead paragraphs, navigation links, and supporting copy.
* **Cool Graphite Slate (`#616873`)**: Muted text (`--color-muted`) for metadata, payment disclaimers, and secondary captions.
* **Hairline Cool Pewter (`#B5B9BF`)**: Subtle divider color (`--color-rule`) for `1px` card outlines, form borders, and mobile menu separators.
* **Structural Steel Navy (`#303E63`)**: Heavy divider color (`--color-rule-2`) for `2px` horizontal section bars (`.sport-rule-bar`), sticky header bottom border, and footer top border.
* **Electric Pitch Volt (`#C8F526`)**: Signature brand accent (`--color-accent`) used for primary CTA buttons, text selection highlights, and caret indicators, paired with Deep Midnight Pitch Navy (`#0B1233`) text for maximum legibility.
* **Deep Turf Lime (`#5C8A14`)**: Accessible dark accent (`--color-accent-deep` / `--color-focus`) used for link hover underlines and `2px` keyboard focus rings.
* **Crimson Referee Red (`#BD2B26`)**: Semantic error and destructive state indicator (`--color-error`).
* **Pitch Emerald Green (`#217A4B`)**: Semantic success and immediate-delivery badge indicator (`--color-success`), paired with soft mint tint (`#EBF5EE`) for availability tags.

## 3. Typography Rules
* **Display Headlines (`Saira Condensed`, weights 700–800)**: Tall, athletic, condensed sans-serif used in uppercase (`--tracking-display: -0.015em`, tight `1.02–1.05` line-height) for hero titles, section headers, and button labels. Fluidly scales from `44px` to `84px` (`clamp(2.75rem, 5vw + 1rem, 5.25rem)`) for hero statements.
* **Body & UI Copy (`Albert Sans`, weights 400, 500, 600)**: Clean, geometric-humanist sans-serif for product descriptions, navigation items, and readable body copy (`16px` base, `1.55` line-height, max-width `65ch`).
* **Prices, Metrics & Codes (`JetBrains Mono`, weight 500)**: Crisp technical monospace with `tabular-nums` alignment for UYU prices (e.g., `Desde $ 1.690 UYU`), phone numbers, and specification readouts.

## 4. Component Stylings
* **Buttons:**
  * *Primary Action (`.sport-btn-primary`)*: Crisp, subtly squared-off corners (`4px` radius), filled with Electric Pitch Volt (`#C8F526`) and Deep Midnight Pitch Navy (`#0B1233`) uppercase condensed text, minimum `44px` touch height. On hover, inverts cleanly to a Deep Midnight Pitch Navy (`#0B1233`) fill with Electric Pitch Volt (`#C8F526`) text; depresses `1px` on active click.
  * *Secondary Action (`.sport-btn-secondary`)*: Transparent fill with a bold `2px` Deep Midnight Pitch Navy (`#0B1233`) border and `4px` corners; fills solid navy with Mineral Paper White (`#F6F8FA`) text on hover.
* **Cards & Containers:**
  * Flat elevation (`box-shadow: none`) relying on crisp `1px` Hairline Cool Pewter (`#B5B9BF`) borders or translucent `10%` ink outlines (`.sport-photo`) and `4px` to `8px` subtly rounded corners. Product cards use clean image frames with hover-revealed quick-action bars (Quick View, Add to Inquiry, Wishlist) and subtle `Entrega inmediata` status pills.
* **Inputs & Forms:**
  * Clean rectangular fields with `1px` Hairline Cool Pewter (`#B5B9BF`) strokes on Mineral Paper White (`#F6F8FA`) backgrounds, transitioning to a sharp `2px` inset Deep Turf Lime (`#5C8A14`) focus ring on keyboard or pointer focus.

## 5. Layout Principles
* **Container & Grid:** Centered `1440px` max-width container with generous horizontal gutters (`64px` desktop, `24px` tablet, `16px` mobile) and `32px` column gaps (`16px` on mobile).
* **Editorial Hero Framing:** Asymmetric 3-panel photographic triptych (`2fr : 1fr : 1fr`) showcasing true-color jersey photography above a `2px` structural rule bar (`.sport-rule-bar`) that anchors the condensed display headline, lead copy, tabular UYU price, and dual CTA pair.
* **Whitespace & Rhythm:** Generous vertical section spacing (`144px` standard, `120px` compact, `176px` wide on desktop; `72px` on mobile) separated by clean horizontal rules rather than heavy background color blocks.
* **Sticky Navigation:** Edge-aligned `72px` sticky header on Mineral Paper White (`#F6F8FA`) anchored by a `2px` Structural Steel Navy (`#303E63`) bottom rule.

## 6. Design System Notes for Stitch Generation
Use this block verbatim in `.stitch/next-prompt.md` when generating new pages:

> **Visual Style:** Editorial sports e-commerce storefront ("Fútbol en la Piel", Uruguay) with a photographic, high-contrast, flat-elevation aesthetic.
> **Palette:** Mineral Paper White background (`#F6F8FA`), Soft Frost secondary surfaces (`#ECEFF3`), Deep Midnight Pitch Navy primary ink (`#0B1233`), Dark Indigo Charcoal secondary text (`#17203D`), Hairline Cool Pewter `1px` borders (`#B5B9BF`), Structural Steel Navy `2px` section dividers (`#303E63`), and Electric Pitch Volt (`#C8F526`) primary CTAs with `#0B1233` text.
> **Typography:** `Saira Condensed` (Bold/ExtraBold, uppercase, tight tracking) for display headings and buttons; `Albert Sans` for body and UI; `JetBrains Mono` (tabular-nums) for UYU prices and metrics.
> **Shapes & Elevation:** No drop shadows (`flat`). Crisp `4px`–`8px` subtly rounded corners, `1px` hairline borders, `2px` horizontal rule dividers, and true-color full-bleed jersey photography.
