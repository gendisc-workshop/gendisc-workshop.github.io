# GenDisc · ICLR 2027 workshop

Website for **GenDisc: Principles of Generative Discovery in the Sciences**, the
inaugural edition of the GenDisc workshop series.

San Francisco, California · April 29 or 30, 2027 (exact day TBC).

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
- `openReviewSubmissionUrl`: leave empty until the workshop submission portal is
  ready. Adding its HTTPS URL automatically displays the prominent submission
  button and replaces the “Submission link coming soon” message.

`site.js` applies these settings. There is no build step or runtime dependency.
With JavaScript disabled, all content and navigation remain available; the hero
community button reaches the Community section and its invitation button opens
an email request instead. The workshop email is `gendisc.workshop@gmail.com`.

## Content and assets

- `index.html`: metadata, workshop scope, dates, speakers, CFP, panel, programme,
  organisers, community, and contact. Section IDs are `dates`, `about`, `speakers`,
  `participate`, `themes`, `panel`, `programme`, `organisers`, `community`, `contact`.
- `styles.css`: existing green/cream palette and serif typography, responsive
  layouts, accessible focus states, reduced-motion and print styles.
- `assets/discovery.svg`: original main illustration, unchanged.
- `assets/favicon.svg`: existing GenDisc mark; PNG and Apple touch fallbacks are
  included alongside it.
- `assets/social-preview.png`: 1200 × 630 social card for Open Graph and X.
  View at <http://localhost:8000/assets/social-preview.png>.
- `assets/people/sources.json`: portrait provenance and profile check dates.
- `tools/render_social_assets.py`: optional asset export script (Pillow and macOS
  Arial/Georgia fonts required). It is not needed to serve the site.
- `.nojekyll`: GitHub Pages serves the static site directly.

The canonical URL and social image metadata reference the public website.
Social platforms may cache older previews after publication; localhost cannot
be crawled by their preview services.

## Upcoming content updates

1. Add the workshop OpenReview submission URL when it is ready.
2. Replace the two possible workshop dates with the assigned day once confirmed;
   update the hero, dates, metadata and social asset together.
3. Confirm the workshop room and final programme. Timings are currently labelled
   tentative and shown in San Francisco local time (PDT, UTC−7).
4. If a GenDisc-specific template becomes available, replace both template links.
   The current links point directly to the verified official ICLR 2027 ZIP.

## Editorial and source notes · 19 December 2026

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
