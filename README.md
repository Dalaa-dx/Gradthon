# رحلة الخريج · Graduate Journey

A clickable, Arabic (right-to-left) prototype of a graduation-journey app. It takes a graduate from checking their graduation status, through the stations before the ceremony (gown, invitations, rehearsal, parking, buses, the gate), into the stadium (procession, seating) and out again. It works on both desktop and phone screens.

The university in it, «جامعة الأفق» (Ufuq University), is made up. Names, dates and places are only examples, and nothing typed into the pages is sent anywhere.

## Run it locally

It is a static site with no build step. Serve the folder with any static server and open the address it prints:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk mostly works too, but a local server is more reliable.

## Publish with GitHub Pages

1. Push this folder to a GitHub repository, with `index.html` at the root.
2. In the repository, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, and pick `main` with the `/ (root)` folder.
3. After a minute the site is live at `https://<your-user>.github.io/<repo-name>/`.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Structure

```
index.html              Landing page with a "Start" button
screens.html            List of every screen
D_*.dc.html             One file per screen (see the table below)
assets/vendor/          React 18.3.1 and the runtime that draws the screens
assets/fonts/           IBM Plex Sans Arabic
assets/images/          Photos used on the welcome and story screens
```

Each screen is a self-contained HTML file: its markup, its styles (inside `<helmet>`), and a small `class Component extends DCLogic` script at the bottom with its state and behaviour. Edit a screen by editing its file. Screens link to each other by file name, so keep the names if you rename anything.

| File | Screen |
| --- | --- |
| `D_Welcome.dc.html` | Welcome, choose graduate or visitor |
| `D_Verify.dc.html` | Check graduation status (student ID) |
| `D_Congrats.dc.html` | Congratulations |
| `D_Story.dc.html` | The story, scrolling memories |
| `D_Journey.dc.html` | Your journey, 3 phases |
| `D_Profile.dc.html` | Your details (gender, degree, college) |
| `D_Home.dc.html` | Home dashboard, countdown and calendar |
| `D_Main.dc.html` | Station 1, graduation status |
| `D_Station02.dc.html` | Station 2, gown appointment |
| `D_Station03.dc.html` | Station 3, gown pickup |
| `D_Station04.dc.html` | Station 4, invitations |
| `D_Station05.dc.html` | Station 5, rehearsal |
| `D_Station06.dc.html` | Station 6, parking |
| `D_Station07.dc.html` | Station 7, buses |
| `D_Station08.dc.html` | Station 8, road to the gate |
| `D_Procession.dc.html` | Procession |
| `D_Station09.dc.html` | Seating |
| `D_Station11.dc.html` | After the ceremony |
| `D_Announcements.dc.html` | Announcements |
| `D_Message.dc.html` | My message on the big screen |
| `D_AlbumCamera.dc.html` | Album camera filter |
| `D_Album.dc.html` | Album |

## Phone layout

The screens were designed at phone size and scaled up for desktop. Each screen has a `@media (max-width:700px)` block at the end of its `<helmet>` styles that turns the desktop scaling off on phones and tightens the top bar.

## Credits

- [React](https://react.dev) 18.3.1, MIT licence.
- [IBM Plex Sans Arabic](https://github.com/IBM/plex), SIL Open Font Licence 1.1.
- Photos come from the original design. Check that you have the right to use them before publishing the site publicly.
