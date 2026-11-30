# Gauthier Bofi — Portfolio

Personal portfolio of **Gauthier Bendedji Bofi**, AI engineer and full-stack developer based in Kinshasa (DR Congo): computer vision, LLM/RAG, robotics (ROS, PySimVerse), data engineering and web/mobile apps.

Every project is shown as a live three.js scene: its story plays on the screen of a 3D device, in three steps you can click.

## Run locally

Any static server works, for example:

```
python -m http.server 4173
```

Then open http://localhost:4173. No build step and no dependencies; three.js and the fonts load from public CDNs.

## Publish with GitHub Pages

1. Push this folder to a repository (for example `portfolio`).
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. The site appears at `https://<your-username>.github.io/<repository>/`.

## Edit the content

All text lives in `data.js`:

| List | What it holds |
|---|---|
| `profile` | Name, role, intro, links |
| `projects` | Featured projects (`repo` = GitHub repository name) |
| `practice` | Training projects, grouped by topic |
| `skills` | Skill groups |
| `experience` | Work and education |
| `events` | Talks, hackathons, conferences (the section appears with the first event) |

Add an event:

```js
events: [
  { date: "2026-01-15", title: "Event name", place: "City", description: "What I did.", link: "" },
],
```

Story sentences for each project are in `scenes.js` (`window.STORIES`), and the screen animations in `art.js` (`window.ART.views`, one function per project title). A project without its own animation is still shown on a 3D device.

## Files

| File | Role |
|---|---|
| `index.html` | Page structure |
| `style.css` | Industrial dark design |
| `data.js` | Content |
| `app.js` | Builds the page from `data.js` |
| `art.js` | Animated screen content per project |
| `scenes.js` | three.js devices, hero drone and animation loop |

The scenes are illustrations of each project's purpose, not recordings of the real apps.
