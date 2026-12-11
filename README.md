# ZWEI · GARAGE — an E30 & E34 enthusiast site

A static site (no build step, no dependencies) presenting a BMW E30 (Alpinweiss)
and a BMW E34 (Sterlingsilber): blueprint drawing sheets, engines, gearboxes,
diffs, chassis, wheels, colour books, trivia, a restoration log and photo galleries.

## Structure

```
index.html                     landing page: the diptych, Check Control, file cabinet, the pair
e30.html                       Akte 01 · E30 technical file + gallery + film
e34.html                       Akte 02 · E34 technical file + gallery
e34-restoration.html           Akte 02b · restoration photo log, 7 chapters
e34-restoration-videos.html    Akte 02c · restoration video log
diffs.html                     Sperre · LSD or open, chassis by chassis
history.html                   Chronik · 3er & 5er generations to scale

assets/css/zwei.css            the one stylesheet (themes: t-dark, t-paper, t-sterling)
assets/js/zwei.js              menu, rev-counter scroll bar, lightbox, scrollspy, Check Control

photos/
  e30/gallery/                 full-size photos      (+ thumbs/ — same filename, ~1000 px)
  e30/videos/                  clips
  e30/blueprints/              side / front / plan / rear .png + the source sheet
  e34/gallery/                 full-size photos      (+ thumbs/)
  e34/restoration/             workshop photos       (+ thumbs/)
  e34/videos/                  restoration clips
  e34/blueprints/              side / front / plan / rear .png + the source sheet
  _archive/                    unique originals not used by any page (kept, not served)
```

Every photo exists exactly once. A gallery tile points at `…/thumbs/<name>` for
the grid and `…/<name>` for the full-size view in the lightbox.

## Adding photos

1. Put the full-size JPEG in the right folder, e.g. `photos/e30/gallery/`.
2. Put a ~1000 px wide copy with the **same filename** in its `thumbs/` folder.
3. Copy one `<figure>` line in the page's gallery and change the filename and caption:

```html
<figure class="reveal"><a class="ph" href="photos/e30/gallery/NAME.jpeg"><img src="photos/e30/gallery/thumbs/NAME.jpeg" alt="Caption" loading="lazy" decoding="async"><span class="no">24</span><figcaption>Caption</figcaption></a></figure>
```

Before adding, check it isn't already there: the same picture sent twice over
WhatsApp arrives with a new name (`…_1.jpeg`, `… (3).mp4`).

## Deploying on GitHub Pages

Push to the repository's `main` branch; Pages serves the root. File and folder
names are case-sensitive on Pages, so keep everything lowercase.

## Notes

- Private enthusiast site; not affiliated with BMW AG. No logos or badges are
  used, only text, original line work and the owner's photos.
- Blueprint drawings: Hamster3D.
- Spec tables list the common European variants; figures are approximate
  factory values and vary by market and model year.
