# liligu.com

Source for Lili Gu's personal website, served by GitHub Pages at https://www.liligu.com.

## How it's built

The pages are plain HTML, built by a small Python script from the pieces in `src/`.
Edit the files in `src/`, never the `.html` files at the top of the repository (those are generated).

| To change… | Edit |
|---|---|
| A page's content | `src/pages/<page>.html` (`home.html` is the big LILI GU title and the reel) |
| The filmography list | the `FILMS` list at the top of `src/js/film.js` |
| The look of the site | `src/site.css` |
| Something on every page (fonts, sharing image, footer) | `src/parts/` |
| The menu, page titles, or Google descriptions | `PAGES` at the top of `build.py` |

Then run `python3 build.py` and commit everything, including the regenerated pages and `assets/`.

If you forget to run the build, GitHub does it for you: the "Build and check site" action
(`.github/workflows/build.yml`) rebuilds the pages on every change to `main`, and on a pull request it
shows a red X if the pages are out of date or a page points to a missing image. You can run the same
check yourself with `python3 tools/check_site.py`.

## Folders

- `img/` photos, film stills (WebP), and Tim's watercolor title, dividers, and icons
- `media/` the short looping videos at the top of Film and Commercial
- `fonts/` the site's fonts (League Spartan for the title of each page; Martian Mono for the small all-caps labels; Manrope for everything else; Open Font License)
- `assets/` the generated, shared style and script files (names carry a fingerprint so browsers fetch new versions right away)
- `training/`, `logger/`, `lili-training.html`, `healthy-lili.html` Lili's training app and its pages (separate from the portfolio; not built by `build.py`)
