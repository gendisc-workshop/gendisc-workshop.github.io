# Workshop template comparison · 22 December 2026

Inspected the actual downloadable archives of five ICLR 2026 workshops, not only
their submission pages. This note is for maintainers and is not included in the
author download.

| Workshop and source | Files and structure observed |
| --- | --- |
| [Gen²: Generative AI in Genomics](https://genai-in-genomics.github.io/) · [template archive](https://raw.githubusercontent.com/genai-in-genomics/gen2templates/main/gen2_iclr2026.zip) | One flat `iclr2026/` folder. Workshop-specific `gen2_iclr2026.sty`, an additional tiny-paper style, workshop-named `.tex`/`.bst`/`.bib`, and a compiled instructions PDF. |
| [Agents in the Wild](https://agentwild-workshop.github.io/) · [template archive](https://agentwild-workshop.github.io/assets/agents_in_the_wild_submission_template.zip) | Flat archive with no enclosing folder. Retains `iclr2026_conference` filenames despite workshop-specific headers. Includes `.tex`, `.sty`, `.bst`, `.bib`, a PDF, and a build log. |
| [Re-Align](https://representational-alignment.github.io/2026) · [template archive](https://github.com/representational-alignment/iclr-workshop-template/raw/refs/heads/master/re-align2026.zip) | One flat `re-align2026/` folder. Workshop-specific `.tex` and `.sty`; conference-named `.bst` and `.bib`. No PDF; archive also contains macOS metadata. |
| [Multi-Agent Learning and Generative AI](https://iclr26-mal-gai.github.io/) · [template archive](https://iclr26-mal-gai.github.io/iclr2026-malgai.zip) | One flat `iclr2026/` folder. Workshop-specific `iclr2026_malgai.tex`, `.sty`, and `.bib`; conference-named `.bst`. No PDF. |
| [New Frontiers in Associative Memories](https://nfam2026.amemory.net/cfp/) · [template archive](https://nfam2026.amemory.net/NFAM2026_template.zip) | One flat `NFAM2026_template/` folder. Consistent `nfam2026_workshop` filenames for `.tex`, `.sty`, `.bst`, `.bib`, and `.pdf`; also includes build artifacts. |

All five bundle `natbib.sty`, `fancyhdr.sty`, and `math_commands.tex`. None has an
`upstream/` folder. Four rename their modified layout style; all retain the
legacy `\iclrfinalcopy` switch and ICLR/CVPR-derived internal names. Internal
renaming is therefore a GenDisc consistency choice, not a workshop requirement.

## GenDisc package

Use a single `gendisc-iclr2027/` folder containing:

```text
main.tex
main.pdf
gendisc_iclr2027.sty
gendisc_iclr2027.bst
references.bib
math_commands.tex
natbib.sty
fancyhdr.sty
README.md
```

- Start from `main.tex`; the included `main.pdf` shows anonymous submission mode.
- Use `\gendiscfinalcopy` for accepted papers. The style's private final-mode,
  font, title-bar, and line-ruler helpers also use the `gendisc` namespace.
- Preserve standard LaTeX interfaces and third-party dependency names, source
  credits, and licence notices. The bibliography algorithm is unmodified.
- Omit build artifacts, operating-system metadata, and the original conference
  sample, whose conference policies are not workshop instructions.
- The pre-cleanup package and untouched official ICLR 2027 archive are preserved
  locally in `.local-preview/template-before-consistency-2026-12-22/`.

The upstream source is the
[official ICLR 2027 archive](https://media.iclr.cc/Conferences/ICLR2027/iclr-2027-style-files.zip)
(SHA-256 `0d940dfa9398ae99a18f24a85a8a683f367204b6af6d17d2899e60a67102529e`).
The package README documents the visual header adaptation separately from the
filename and namespace cleanup.

## Validation

- Both anonymous and accepted versions of `main.tex` compile with pdfLaTeX,
  BibTeX, and latexmk without warnings, undefined citations, or overfull boxes.
- Before/after renders are pixel-identical in both modes. The same comparison
  passes on all seven pages of the original conference example in both modes,
  including the running headers and multi-page line numbering.
- Reversing the namespace changes leaves the style's executable code unchanged,
  apart from the new package-identification declaration. Bibliography code is
  unchanged; the bundled dependencies and reference entries are byte-identical.
- The nine-file ZIP matches the maintained source folder. The downloads served
  on localhost ports 8000 and 8001 match it byte-for-byte; both modes also compile
  cleanly after downloading and extracting the archive afresh.
