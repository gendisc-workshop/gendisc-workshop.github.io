# GenDisc workshop template · ICLR 2027

Start with `main.tex`. The included `main.pdf` is compiled from this file in
anonymous submission mode.

## Compile

```sh
latexmk -pdf main.tex
```

Alternatively, run `pdflatex main`, `bibtex main`, and `pdflatex main` twice.

## Submission and accepted versions

Leave `\gendiscfinalcopy` commented out for anonymous submissions. Uncomment it
only for an accepted paper. This retains the original ICLR behaviour: anonymous
authors and line numbers for submissions; named authors and no line numbers for
accepted papers.

Submission header:
Submitted to the Principles of Generative Discovery in the Sciences Workshop (ICLR 2027). Do not distribute.

Accepted header:
Accepted at the Principles of Generative Discovery in the Sciences Workshop (ICLR 2027).

## Files

- `main.tex`: the paper to edit.
- `main.pdf`: a compiled preview of the anonymous example.
- `gendisc_iclr2027.sty`: the workshop's LaTeX layout style.
- `gendisc_iclr2027.bst`: the bibliography style.
- `references.bib`: example references; replace with your bibliography.
- `math_commands.tex`: optional mathematical notation.
- `natbib.sty` and `fancyhdr.sty`: unchanged bundled dependencies.
- `README.md`: these instructions.

Keep these files together. No additional template subfolder is needed.

## Source and adaptation

The style is taken from the official ICLR 2027 archive:
https://media.iclr.cc/Conferences/ICLR2027/iclr-2027-style-files.zip

The LaTeX style is renamed to `gendisc_iclr2027.sty`, identifies this workshop,
and uses a `gendisc` namespace for its final-version switch and internal helpers.
The two running headers use a locally scoped 8.9pt font so the full workshop
wording fits on one line. These are the only visual changes from the official
style. Page dimensions, margins, body fonts, title formatting, spacing,
citations, anonymisation, and line numbering retain the ICLR behaviour.

The bibliography style is renamed to `gendisc_iclr2027.bst`; only its identifying
comments change. Its formatting code is unchanged. The example bibliography is
renamed to `references.bib`. All original attributions and licence notices are
retained, and `natbib.sty`, `fancyhdr.sty`, and `math_commands.tex` are unmodified.

`main.tex` is a minimal workshop example. For page limits and submission policies,
follow the workshop's requirements rather than the main-conference guide:
https://gendisc-workshop.github.io/#participate
