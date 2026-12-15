# Product

## Register

brand

> Scope note: this file governs the **public marketing surface** (home, courses,
> trainers, contact, about, faq, legal). The `/admin` dashboard is a separate
> **product**-register surface and is not driven by this document.

## Users

Adults in Algeria deciding where to invest in professional/vocational training —
career-changers, recent graduates, and employees upskilling. They arrive on a
phone as often as a laptop, read in French, Arabic, Kabyle (Tamazight) or
English, and are weighing trust: *is this institute real, competent, and worth
my money and months?* Their job-to-be-done is to judge credibility fast, find a
course that fits, and apply with confidence.

## Product Purpose

Lady Academy is a women-focused training academy in Bejaia. The public site exists to convert a
skeptical visitor into an applicant: present the catalog clearly, prove the
institute's competence (trainers, outcomes, track record), and make applying
frictionless. Success = an applicant who understood what they were signing up
for and trusts they'll be taught well.

## Brand Personality

Elegant, welcoming, professional, feminine. Lady Academy is a *local* institution with real
craft — not a faceless global e-learning brand. Voice is direct and human:
plainspoken about outcomes, never hypey. Three words: **grounded, credible,
generous**. The interface should feel like a well-run place with a point of
view, evoking trust and belonging rather than aspiration-by-stock-photo.

## Anti-references

- **Generic global e-learning / SaaS** (Udemy/Coursera-clone card grids, purple
  gradients, indigo-on-white, cartoon 3D blobs). Lady Academy is a place, not a MOOC.
- **Warm-beige "AI default"** — cream/sand body + one indigo accent + tiny
  tracked eyebrows above every section. The starting point of this very repo;
  explicitly the thing to escape.
- **Cultural cliché** — Algerian-flag green/red, camels, desert-dune stock,
  literal tourist imagery. Cultural rooting comes from *type, geometry, palette,
  and real human/craft imagery*, never from postcard symbols.
- **Editorial-magazine costume** — display-serif italic + drop caps + broadsheet
  rules. Wrong lane; Lady Academy isn't a magazine.

## Design Principles

1. **Rooted, not themed.** Draw identity from Maghrebi/Amazigh material culture
   (Kabyle pottery, hand-woven carpet geometry, zellige, adobe warmth) as an
   underlying logic — earth palette + geometric motif + confident type — never
   as applied decoration or symbol-drop.
2. **Trust is the product.** Every section either proves competence or reduces
   the risk of applying. Prefer specifics (named trainers, real numbers, clear
   process) over adjectives.
3. **Warmth with a spine.** The palette is warm, but broken up by deep espresso
   ink and a muted sage counterpoint so it never dissolves into beige.
   Committed color, not timid neutrals.
4. **Legible in four scripts.** Latin, Arabic, and RTL are first-class. Type,
   spacing, and layout must hold up in French, Arabic, Kabyle and English — the
   design can't depend on one language's word-lengths or direction.
5. **Quiet motion, deliberate ornament.** Motion and geometric pattern earn
   their place and stay out of the reader's way; both degrade gracefully
   (reduced-motion, low-opacity) and never gate content visibility.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA**: body text ≥ 4.5:1, large/UI ≥ 3:1, visible focus
  rings, 44px touch targets, full keyboard paths.
- **RTL parity** for Arabic — logical properties (`start`/`end`), mirrored
  layouts, no direction-dependent hacks.
- Every animation ships a `prefers-reduced-motion: reduce` alternative;
  reveal effects enhance an already-visible default (never hide content behind
  a class that a headless/reduced-motion render won't trigger).
- Meaning never carried by color alone (levels, statuses pair icon/text).
