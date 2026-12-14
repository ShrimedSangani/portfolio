# Shrimed Sangani — Robotics Portfolio

Animated home page (cream, ink, mustard and rust, heavy serif headlines): letter-by-letter hero with resume/GitHub/LinkedIn widgets, a scrolling skills band, an About section with info widgets, a project grid (filter: completed / in progress) that plays each result video, a "My Journey" timeline, and contact. Each project has its own page in three parts: **Project overview**, **How I built it**, and **Result**.

Plain HTML, CSS, and JavaScript. No build step, works offline.

## Look at it locally

Double-click `index.html`, or for the closest match to the live site, run this in the folder:

```bash
python -m http.server 8000
```

and open <http://localhost:8000>.

## Publish to GitHub Pages

1. Open your `portfolio` repository and remove the old site files.
2. Copy everything in this folder (`index.html`, `projects/`, `assets/`, `README.md`) into the repository root.
3. `git add -A`, `git commit -m "New portfolio"`, `git push`.
4. It appears at `https://shrimedsangani.github.io/portfolio/` within a couple of minutes.

## Where things live

```
index.html               Home page
projects/*.html          One page per project (overview, story, result)
assets/css/style.css     Main styles; colors are at the top under :root
assets/css/project.css   Shared layout for the project pages
assets/js/main.js        Shared animations, menu, video playback, copy email
assets/js/home.js        Home page: hero letters, project filter, timeline animation
assets/docs/             Capstone poster PDF
assets/video-home/       Short preview clips for the home page cards
assets/video/            Full videos for the project pages
assets/img/              Photos, plots, thumbnails
assets/Shrimed_Sangani_Resume.pdf
```

## Common edits

- **Add a project to the home page:** copy one `<a class="card6">` block in `#work` in `index.html` and set its `data-status` to `done` or `wip` (filter counts update themselves).
- **About photo:** save a photo as `assets/img/about.jpg` and it appears in the About section automatically.
- **My Journey timeline:** each bar is a `.g-bar` in `#roadmap`; `--s` and `--e` set its start and end year.
- **Edit a project's story:** each step is a `<div class="step">` inside `#how` on that project's page.
- **Replace the resume:** overwrite `assets/Shrimed_Sangani_Resume.pdf` with a file of the same name.
