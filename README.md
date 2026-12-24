# re1fly.github.io

Portfolio and CV of Pahrefly Fattah Affandi: https://re1fly.github.io

A paper plane flies a 3D papercraft map of Java and Bali as you scroll through each job. Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
| --- | --- |
| `index.html` | All text: introduction, journey cards, projects, CV, contact |
| `style.css` | Colours (top of the file), layout, project scene motion, print layout for the PDF |
| `ui.js` | Navigation, skills chart data, project scenes, copy and print buttons |
| `scene.js` | The 3D map: stops, camera positions, plane, landmarks |
| `map-data.js` | Coastline and relief shapes |
| `vendor/three.min.js` | three.js r160 |

To run it locally, serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

Coastlines are from Natural Earth (public domain). Mountain heights are approximate. three.js is used under the MIT License.
