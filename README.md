# رحلة الخريج — Graduate Journey

A step-by-step guide for KFUPM graduates on graduation day. It walks the graduate through every station: graduation status, gown appointment and pickup, invitations, rehearsal, parking, buses, the route to the gate, the procession, seating and after the ceremony. It also has a shared memories album, announcements and "my message on the screen".

It's a static website: plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

### Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, go to **Settings → Pages**. Under **Source**, pick your branch (e.g. `main`) and the `/ (root)` folder.
3. The site goes live at `https://<user>.github.io/<repo>/`.

## Project structure

```
index.html            Start page that links to every screen (mobile + desktop)
screens/              One page per screen
  Welcome_E3.html     0   · Welcome (mobile)
  Verify.html         0.5 · Verification
  Congrats.html       0.7 · Congratulations
  Journey.html        0.8 · Your journey map
  Main.html           1   · Graduation status
  Station02.html      2   · Gown appointment
  Station03.html      3   · Gown pickup (Station03_Female.html = female version)
  …                   4–11, Home, Album, Announcements, Messages
  D_*.html            Desktop versions of the same screens
js/dc-lite.js         Small template + state runtime used by every screen
css/screen.css        Shared page shell (centers each screen)
assets/fonts/         KFUPM and IBM Plex Sans Arabic fonts
assets/images/        Photos and illustrations
assets/media/         Video and audio
```

## How a screen is built

Each page in `screens/` has two parts:

- **`<template id="view">`**: the markup, with placeholders:
  - `{{ name }}` inserts a value.
  - `<sc-if value="{{ cond }}">` shows a block only when the condition is true.
  - `<sc-for list="{{ items }}" as="item">` repeats a block for each item.
  - `onClick="{{ handler }}"` attaches an event handler.
- **`<script>`**: a `Component` class (`extends DCLogic`) whose `renderVals()` returns the values the template uses. It keeps interactive state with `this.state` and `this.setState()`, works like a React class component, and is mounted with `DC.mount(Component, defaults)`.

`js/dc-lite.js` renders the template and updates the page in place when the state changes. The file header documents the full syntax.

### Settings through the URL

Each screen's settings can be changed with query parameters, for example:

- `screens/Station03.html?gender=طالبة` shows the female outfit guide.
- `screens/Station03.html?college=كلية إدارة الأعمال` changes the college.

## Notes

- The screens are a clickable prototype. Names, dates and links such as the attendance form use placeholder values (`[اسم الخريج]`, `example.com`) until they're connected to real data.
- The procession and seating screens use the Google Fonts "IBM Plex Sans" font, loaded from the internet.

## `demo-neutral/`

A second, self-contained copy of the prototype with neutral branding (a made-up «جامعة الأفق» instead of KFUPM), used for the shareable try-it demo. It has its own README and can be served on its own, for example at `https://<user>.github.io/<repo>/demo-neutral/`.
