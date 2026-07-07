# Design

Visual system for the École **public** surface. Rooted-modern: a disciplined
earth palette drawn from Kabyle pottery and hand-woven carpet geometry, deep
espresso ink for spine, and a cool zellige-teal counterpoint so warmth never
collapses into beige. Named reference: *Kabyle-pottery earth (madder-clay +
indigo-teal + ivory) meets confident modern grotesque type.*

## Theme

Light-first, warm. Dark mode is a coherent deep-espresso variant (used by shared
UI + admin). Color strategy: **committed / full-palette** — two saturated roles
(clay + teal) used deliberately, not a single timid accent.

## Color

Tokens are authored as HSL channels behind `hsl(var(--token))` (existing
convention). Values chosen against WCAG AA.

| Role | Token | Light (H S L) | Meaning |
|------|-------|---------------|---------|
| Paper (bg) | `--background` | `36 33% 97%` | warm off-white ground |
| Ink (fg) | `--foreground` | `24 22% 13%` | deep espresso text |
| Card | `--card` | `36 42% 99%` | raised surface |
| Clay (primary) | `--primary` | `13 62% 44%` | brand + primary actions; white text ≥4.5:1 |
| Teal (accent) | `--teal` | `184 40% 28%` | links, tags, secondary highlights, cool counterpoint |
| Sand (secondary/muted) | `--secondary` `--muted` | `36 24% 92%` | quiet surfaces |
| Muted ink | `--muted-foreground` | `26 12% 36%` | secondary text, ≥4.5:1 on paper |
| Gold | `--gold` | `38 78% 48%` | micro-accent only (rating stars, marks) |
| Border | `--border` | `32 18% 87%` | hairlines |

- `--accent` stays a **neutral sand hover surface** (not the teal brand color) so
  existing ghost/outline hovers don't turn loud. Teal is exposed as its own
  `--teal` / `bg-teal` / `text-teal` token.
- Dark: bg `24 24% 9%`, fg `36 30% 94%`, primary `16 74% 57%`, teal `176 44% 55%`.
- Never convey level/status by color alone — pair icon + label.

## Typography

Pairing on a contrast axis (characterful display + neutral body); both avoid the
reflex-default families (no Inter/Outfit/DM/Space/Fraunces).

- **Display** — `Bricolage Grotesque` (`--font-display`): warm, slightly crafted
  grotesque for headings, hero, section titles. Weights 500–700.
- **Body** — `Hanken Grotesk` (`--font-sans`): clean humanist grotesque for prose
  and UI. Weights 400–600.
- **Arabic** — `Noto Sans Arabic` (`--font-arabic`), applied under `[dir="rtl"]`.
- Scale: fluid `clamp()` on headings, ratio ≥ 1.25. Display H1 clamp max ≤ 6rem,
  letter-spacing floor −0.03em (never tighter). Body 16px base, line-height 1.6,
  measure capped 65–75ch. `text-wrap: balance` on h1–h3, `pretty` on prose.

## Ornament / Texture

- **Zellige/Amazigh geometric motif** — a crisp repeating SVG (diamonds +
  chevrons, carpet/tattoo geometry) at very low opacity (≤0.05) on hero + CTA
  bands only. Replaces the old `feTurbulence` "paper grain" (a codex tell) and
  the noise texture entirely. Deliberate ornament, never a sketchy illustration.
- Utility: `.bg-motif` (relative container; inner content `relative z-10`).

## Layout

- `container` max 1400px, 2rem gutter. Fluid section padding via `clamp()`, varied
  for rhythm (generous separators, tight groupings).
- Grid for 2D card fields (`repeat(auto-fit, minmax(280px,1fr))`), flex for 1D.
- Break the symmetric hero: asymmetric text/visual split, not centered-hero-blob.
- Cards radius 12px ceiling; pills for tags/buttons. No nested cards. No
  side-stripe borders. No 1px-border-plus-wide-shadow ghost cards.

## Components

- **Buttons**: clay solid (primary), outline (ink hairline), ghost, plus a new
  **teal** variant for accent CTAs. Active `scale-[0.98]`, focus ring = clay.
- **Badges/levels**: BEGINNER=teal, INTERMEDIATE=gold-ink, ADVANCED=clay, each
  with icon + label.
- **ImagePlaceholder**: retained; every image slot carries a full art-direction
  brief in its `title` (prompt/style/colors/aspect) for later generation. Prompts
  updated to the earth palette + rooted-modern art direction.

## Motion

- Restrained, `ease-out` exponential curves (no bounce/elastic). Durations
  150–320ms for UI, up to ~700ms for hero load choreography.
- `Reveal` primitive: content is visible by default; IntersectionObserver adds a
  one-shot entrance only when JS + motion are available. Full
  `prefers-reduced-motion: reduce` fallback (instant, no transform).
- One orchestrated hero load beats fade-on-scroll for every section; stagger
  within a list is fine, uniform reflex across every section is not.
