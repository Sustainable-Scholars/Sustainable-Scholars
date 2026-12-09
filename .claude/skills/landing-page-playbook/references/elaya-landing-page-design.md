# Elaya `landing-page-design` skill: distilled for our playbook

Source: https://github.com/elayadesign/ai-design-skills (skill `landing-page-design`, about 3,700 words; commit 456d9e0, read 2026-12-09). License: MIT, copyright 2026 Elaya. The skill itself credits parts to Leon Lin's `taste-skill` (also MIT) and a contributor for the no-invented-facts rule. This file is our own condensed rewrite with attribution; it does not copy the skill wholesale. The repo's second skill, `figma-designer` (Figma workflow, about 3,800 words), is saved in the vault as its own skill: `.claude/skills/figma-designer/`.

Confidence: this is one designer's rule set, built for AI coding agents. Part A (strategy) is conventional conversion practice and agrees with our other sources. Part B (visual rules) is **taste, not evidence**: nothing in the repo shows these rules raise conversion. Treat them as a consistent default that stops generic AI-looking pages, and test against our own results.

## Core idea
A landing page wins one intent: **one offer, one audience, one primary action.** Work through strategy (A) before visuals (B).

## A. Strategy (adopt, with our adaptations)
**A1. Intake before building (ask in one batch; if unanswered, state an assumption in one line and continue).**
- Purpose: the one action (sign up, book, buy, download); exactly what they get; what counts as a conversion.
- Audience: who; the problem; top three objections; traffic source (ad, reel, search, email); what they already know on arrival.
- Proof and assets: testimonials, numbers, case studies, screenshots or demo video, guarantees and refund terms.
- Constraints: brand voice, design direction, mobile priority.
For Sustainable Scholars add: parent or student buyer; which reel or ad sends them; verified scholarship data to show; permissions for any student proof.

**A2. Page structure (12 items).**
Above the fold, required: (1) headline = outcome plus audience; (2) sub-headline = how, with specificity; (3) one primary CTA, verb plus what they get; (4) one proof signal; (5) hero visual (product screenshot, video or strong illustration).
Mid page (the argument): (6) problem to solution; (7) 3 to 5 outcome-driven benefits; (8) how it works in 3 steps; (9) social proof (testimonials or a case study).
Bottom (objections): (10) FAQ; (11) risk reversal (trial, cancel anytime, guarantee, only if real); (12) final CTA identical to the top.

**A3. Layout choice (pick one and say why).** A classic hero plus sections (most common); B long-form story (to overcome skepticism); C minimal conversion page (high-intent traffic or a short offer like a download); D comparison page (search intent "X vs Y").

**A4. Conversion rules.** Match the message to the source (mirror the ad headline); one primary CTA and no competing CTAs above the fold; benefits before features; be specific ("cut 4 hours to 15 minutes" beats "save time"); reduce risk; treat objections as a section, move the FAQ earlier for high-friction offers; put proof directly beside the claim it supports.

**A5. Copy.** Headline formulas: "{outcome} without {pain}", "the {category} for {audience}", "ship {result} in {time}". CTA: verb plus what they get ("Get the checklist"), never "Learn more" or "Submit". Benefit bullets: bold benefit, then the proof.

**A6. Build order.** Hero, benefits, how it works, proof, FAQ, final CTA, one section at a time; do not rebuild the whole page each iteration.

**A7. SEO.** Do not index ad-only or highly time-bound campaign pages (noindex); do index evergreen offers with a clear title and meta description and the FAQ in plain Q&A form.

**A8. Pitfalls.** Too many CTAs above the fold; vague value prop ("streamline", "optimize"); feature lists without outcomes; proof buried at the bottom; mobile layout that breaks; no clear next step.

## Where it agrees and differs from our other sources
| Topic | Elaya skill | Video sources | Our default |
|---|---|---|---|
| Match the ad | Mirror the ad headline | Headline congruent with the ad | Same |
| Proof placement | Beside the claim; one proof above the fold | Two proof types above the fold; proof answers objections | Two above the fold when we truly have two real ones |
| CTAs | One primary CTA, none competing above the fold; final CTA identical to top | Repeat the CTA at several points | One action, repeated down the page |
| FAQ size | 6 to 12 | 3 to 5 | Start with the top 5 real questions, expand toward 8 from real comments and DMs; test (LP9) |
| How it works | 3 steps | Up to 4 steps | 3, max 4 |
| Video (VSL) | Optional hero visual | Central for book-a-call funnels | Use when the offer needs explaining |
| Visual simplicity | Strict token system | "Simplicity beats creativity" | Same direction |

## B. Visual system (taste rules; adopt as a default)
- **Type:** one typeface per site (Geist, Manrope or Poppins; Geist Mono only for code or data). Avoid Inter, Roboto, Arial, Open Sans, Helvetica. No italics, no weight 900. No hyphens inside copy; no orphaned last-line words (`text-wrap: balance` for headings, `pretty` for body). Sentence case for headings and buttons.
- **Type scale:** snap every size to Tailwind's default scale (12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128 px). Named text styles used everywhere: Heading 1 (60/60 semibold) to Heading 6 (20/28), Title 1 to 5 (medium), Body 1 to 6, Button-lg/md/sm/Xsm, Caption 1 to 5; define each once as a token class.
- **Spacing tokens only:** 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96 px. Main button padding: 8px vertical, 12px horizontal.
- **Radius:** Tailwind radii; nested radius = outer radius minus gap when the gap is under 32 px (apply only if the result is over 2).
- **Borders and backgrounds:** no one-sided card borders; flat backgrounds, no gradients (the single exception is the hero heading text gradient: dark theme white to #9B9B9B, light theme black to #666666). Dark mode backgrounds only #000000, #181818, #1F1F1F, #272727, #313131, #131209.
- **Hero:** heading and sub-heading max width 680 px; line breaks at meaningful points.
- **Icons:** Phosphor, Solar or Iconamoon; never Material.
- **Motion:** weighted, decelerating; base curve `cubic-bezier(0.22, 1, 0.36, 1)`, 500 ms for position or layout, hover color or opacity 300 ms (never under 200); animate only transform and opacity; respect `prefers-reduced-motion`. Floating compact nav with translucent blurred surface; animated menu toggle; mobile menu as a full-height panel with staggered link entrance (60 ms steps, capped at 400 ms). Scroll reveals: rise 32 px and fade over 600 to 800 ms, once only, via IntersectionObserver (never an unthrottled scroll listener).
- **Content realism:** real written copy, no placeholder text; believable names; **never invent facts: prices, guarantees, statistics, customer counts, testimonials and logos must come from the user or a real source, otherwise use a marked placeholder such as `{{testimonial}}`**; avoid suspiciously round sample numbers in fictional demos; banned filler words ("revolutionize", "supercharge", "cutting edge", "effortless", "world class" and similar); calm, specific system messages with no exclamation marks.
- **States:** every interactive element has hover, active, visible focus, loading (skeletons not spinners), empty and error states; no dead `#` links; indicate the current nav item.
- **Ship list:** privacy policy and terms links; branded 404; client-side form validation; skip-to-content link; cookie consent where required; favicon; title, meta description, og:image; alt text; semantic HTML; check at 390 px wide (no horizontal overflow, primary action visible on the first screen).
- **Tagline reveal section (mandatory in their system):** a separate large-type section of at least two lines stating the core benefit, words lighting up one by one from about 30% opacity as they scroll into view (reduced-motion: show final text).

## Our adaptations for Sustainable Scholars
- **Truth gate = their "no invented facts" rule.** Scholarship amounts, deadlines, award counts, student outcomes and testimonials only from verified rows or real permissioned people. Use `{{placeholder}}` otherwise.
- **Privacy and minors:** privacy policy and terms are required; forms that collect student data need a human compliance review before launch (under-13 consent rules; see the caption-selling playbook guardrails).
- **Page types for us:** (1) scholarship deadline-list opt-in (layout C), (2) masterclass or challenge registration (layout B), (3) book-a-call or enrollment page (layout A or B with VSL).
- **Noindex** time-boxed deadline pages after the deadline passes; do not leave expired scholarship pages indexed.
- **Parent versus student voice:** headline in the audience's own words (see `meta-ads-playbook`).

## Prompt use (when asking Claude to build a page)
1. Provide the intake answers (A1) and the traffic source.
2. Ask for the output in this order before any code: page outline; hero copy (headline, sub-headline, CTA, proof line); 3 to 5 benefits; 3 steps; FAQ; SEO recommendation; layout recommendation and why.
3. Then build one section at a time and check it against the three questions, the five principles and the 8-point checklist in `SKILL.md`.
4. Review before installing any third-party skill or repo; this repo is MIT licensed and contains markdown and a small validator script, but still read what it asks the agent to do.
