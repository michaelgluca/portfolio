# Personal portfolio

The source for [michaelluca.co.uk](https://michaelluca.co.uk): a static site in plain HTML, CSS and JavaScript, with no build step and no third-party requests. It is published with GitHub Pages from the `master` branch.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Homepage: case study cards, about, stack, experience, contact |
| `projects/` | One page per case study |
| `privacy.html`, `404.html` | Privacy notice and the not-found page |
| `styles.css` | All styles, including the light theme and print styles |
| `theme-init.js`, `script.js` | Theme choice, mobile menu, section highlighting |
| `assets/shots/` | The app screens the pages show, as WebP in two sizes |
| `assets/shots/src/` | Sources for those screens and the scripts that build them |
| `assets/og/` | Link preview images, one per page |
| `_config.yml`, `robots.txt` | Keep the README, the preview server and the screen sources out of the published site and out of search |

## Preview locally

```
pwsh -NoProfile -File serve.ps1
```

Then open http://localhost:8080. The page reloads when a file is saved.

## App screens

The app screens are illustrations drawn in HTML with made-up data, not screenshots of the live systems. To change one, edit its file in `assets/shots/src/`, then from that folder:

```
npm install playwright-core sharp   # once
node render.js                      # HTML to PNG masters in ./png
node optimise.js                    # PNG masters to the WebP files the site serves
node og.js                          # link preview images in assets/og
```

## When changing shared parts

The header, footer and `<head>` are repeated in every page, so a change to one needs making in all nine. After changing `styles.css` or either script, update the `?v=` date on their links in every page so browsers fetch the new file.
