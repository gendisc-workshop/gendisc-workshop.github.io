# GenDisc · ICLR 2027 workshop

Website for **GenDisc: Principles of Generative Discovery in the Sciences**,
an ongoing research community and workshop series.

ICLR 2027 · San Francisco, California · April 29 or 30, 2027.

## Preview locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit <http://localhost:8000>. This serves files only on your computer. Editing
these files does not update the public website; that requires a separate push and
GitHub Pages deployment. Pushing to `main` publishes the site through the
repository’s existing GitHub Pages configuration.

## Shared links

Edit **`site-config.js`**:

- `slackInviteUrl`: the single source for both “Join the community” buttons.
  Replace this value when renewing the invitation.
- `openReviewSubmissionUrl`: the public GenDisc submission page on OpenReview.
  Its HTTPS URL displays the prominent submission button. Leaving this setting
  empty instead displays “Submission link coming soon”.

`site.js` applies these settings. There is no build step or runtime dependency.
With JavaScript disabled, all content and navigation remain available; the hero
community button reaches the Community section and its invitation button opens
an email request instead. The workshop email is `gendisc.workshop@gmail.com`.

## Content and assets

- `index.html`: metadata, workshop scope, dates, speakers, CFP, panel, programme,
  organisers, community, and contact. Section IDs are `dates`, `about`, `speakers`,
  `participate`, `themes`, `panel`, `programme`, `organisers`, `community`, `contact`.
- `styles.css`: base layout, accessible focus states, and print styles.
- `styles-oxford.css`: Oxford blue, violet, and porcelain visual identity,
  responsive editorial layout, and locally hosted Inter/Newsreader fonts.
- `styles-title.css`: Source Serif 4 hero title typography.
- `styles-refinement.css` and `site-refinement.js`: shared section alignment,
  Oxford dates, topic panels, responsive navigation, and restrained page motion.
- `assets/oxford/discovery-study.svg`: labelled static hero and print fallback.
  `discovery-aligned.svg` supplies the canonical geometry for the live figure.
- `discovery-field.js`: five-level, borderless density landscape and coherent
  deformation, with its peak aligned to the fixed known-data cloud.
- `discovery-backdrop.js`: one enclosing ice-blue surface with a contour-following
  right edge and a pale extension behind the heading.
- `discovery-landscape.js` and `.css`: animated composition and direct manipulation.
  Dragging a candidate pulls its region and marker; release returns it home.
  The outward violet arrows are omitted. The feedback loop has a fixed solid
  ending and stationary dashes. There are no captions or playback controls.
- `assets/oxford/favicon.svg`: recoloured original GenDisc mark, with PNG and
  Apple touch fallbacks alongside it.
- `assets/oxford/social-preview.png`: 1200 × 630 social card for Open Graph and X.
  View at <http://localhost:8000/assets/oxford/social-preview.png>.
- `assets/fonts/`: local font files and their open-font licences.
- `templates/gendisc-iclr2027/`: workshop LaTeX sources and compiled `main.pdf`.
  The flat package uses `gendisc_iclr2027.sty`, `gendisc_iclr2027.bst`, and
  `references.bib`. Only the running headers change the official ICLR appearance;
  package names and internal helpers use the GenDisc identity. Unmodified
  dependencies retain their original names and attribution.
- `assets/templates/gendisc-iclr2027-template.zip`: downloadable template bundle.
  Compile `main.tex` with `latexmk -pdf`; uncomment `\gendiscfinalcopy` for accepted papers.
- `templates/TEMPLATE-REVIEW.md`: comparison with five ICLR 2026 workshop packages.
- `assets/people/sources.json`: portrait provenance and profile check dates.
- `tools/render_social_assets.py`: optional asset export script (Pillow and macOS
  Arial/Georgia fonts required). It is not needed to serve the site.
- `.nojekyll`: GitHub Pages serves the static site directly.

The canonical URL and social image metadata reference the public website.
Social platforms may cache older previews after publication; localhost cannot
be crawled by their preview services.

The hero is a conceptual illustration, not a scientific simulation. The data
basin remains anchored as the surrounding field moves. Candidate hit areas are
48 × 48 pixels and support keyboard input. Reduced-motion visitors receive a still
figure with direct manipulation; offscreen and hidden-page animations stop.
Without JavaScript, on failed loading, or when printing, the static SVG remains.

Local design comparisons and rollback snapshots live in `.local-preview/`, which
is excluded from Git. The earlier published design is also retained in Git history.

## Upcoming content updates

1. Replace the two possible workshop dates with the assigned day once confirmed;
   update the hero, dates, metadata and social asset together.
2. Confirm the workshop room and final programme. Timings are currently labelled
   tentative and shown in San Francisco local time (PDT, UTC−7).

## Historical launch checks · 19 December 2026

These notes record the original launch checks, before the subsequent Oxford theme,
shortened copy, research biographies, and living-landscape update.

The scientific scope, illustrative open questions, CFP themes, model families,
exclusions, speaker expertise labels, and main illustration are retained. The
full/short/tiny limits remain 9/4/2 pages and the workshop remains non-archival.
AI-use disclosure requirements now link to the official ICLR 2027 policy; the
human-authorship rule is stated for all formats.

Reference checks used:

- [ICLR 2027 author guidelines](https://iclr.cc/Conferences/2027/AuthorGuidelines)
  for the official template, anonymisation guidance, and AI disclosure exemption.
- [ICLR 2027 AI policy for authors](https://iclr.cc/Conferences/2027/AIPolicyForAuthors)
  for disclosure and author responsibility.
- [Agents in the Wild at ICLR 2026](https://agentwild-workshop.github.io/)
  and [Interpretability for Discovery at NeurIPS 2026](https://interpretability4discovery.github.io/cfp.html)
  for clear submission instructions and early date placement.

All 15 personal/lab profile URLs and cited portrait URLs returned HTTP 200.
Fourteen portrait files match the cited source byte-for-byte. Marta's image has
the same dimensions and only a small pixel-level encoding difference; the
existing portrait is retained. Andrew Gordon Wilson's links use the current
`courant.nyu.edu` destination of the original `cims.nyu.edu` redirects.

Affiliations were checked against the linked personal or institutional pages.
Marta's Mila directory still lists Université de Montréal; newer public posts
report Matterstack. Per the organiser's instruction, her card now lists
**Matterstack · Mila · Université de Montréal**. Other listed affiliations remain
unchanged. HTTP availability alone does not guarantee every profile is current.

Local validation passed in an isolated headless WebKit renderer at 320, 360, 390,
600, 768, 820, 1024 and 1280 px: no document overflow, valid navigation targets,
working anchor clicks, image decoding, the tentative schedule, shared Slack links,
and both empty/configured OpenReview states. Content and email fallbacks were
also checked with JavaScript disabled. No JavaScript errors were reported.
The supplied Slack invitation returned HTTP 403 to automated fetching, so its
acceptance/expiry state needs a manual check; both buttons use the supplied URL.
