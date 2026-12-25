# re1fly.github.io

Portfolio and CV of Pahrefly Fattah Affandi: https://re1fly.github.io

One online checkout, drawn twice: the business view on the left, the technical view on the right, with a line you can drag between them. Jobs, projects and skills follow the same two sides. Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
| --- | --- |
| `index.html` | All text: introduction, jobs, projects, skills, CV, contact |
| `style.css` | Colours (top of the file), layout, print layout for the PDF |
| `ui.js` | Navigation, the draggable lines, the ship map, copy and print buttons |
| `scene.js` | The 3D town: buildings, phone screen, and the steps of the checkout |
| `map-data.js` | Coastline shapes for the ship map |
| `vendor/three.min.js` | three.js r160 |
| `second-portfolio/` | The first version of the site, a 3D papercraft map of Java and Bali: https://re1fly.github.io/second-portfolio/ |
| `leia-portfolio/` | A pixel art portfolio for Leia Pataporn Berlin, hosted here for now: https://re1fly.github.io/leia-portfolio/ |

To run it locally, serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

The checkout and all figures in the pictures are samples, not a real system. Coastlines are from Natural Earth (public domain). three.js is used under the MIT License.
