# SHUYI · NUMERA — Visual Preview

Private visual test copy of the SHUYI Tool Guidance website.

## Purpose

Use this repository to review and refine the editorial visual direction before applying approved changes to the production repository.

- Production repository: https://github.com/seet0624/shuyitoolguidance
- Visual test repository: https://github.com/seet0624/shuyitoolguidance-preview
- Current design layer: `assets/concept-editorial.css`

## What is included

- Existing site pages and navigation
- Original product and concept content
- Original images, fonts, SVGs and JavaScript assets
- Original language and pricing logic
- Editorial visual layer for the test version

## Run a local preview

The site uses relative asset paths. Run it from the repository root through a local HTTP server:

```bash
python -m http.server 8000
```

Then open:

```
http://localhost:8000
```

You can also use the VS Code Live Server extension and open the repository's `index.html`.

## Important

This repository is for visual review only. Do not merge it into the production repository. Once the design is approved, transfer only the approved changes back to the production project through a separate review.
