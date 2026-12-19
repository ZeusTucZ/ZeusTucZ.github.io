# Lorenzo Orrante · Portfolio

[Visit the portfolio](https://zeustucz.github.io/) · [Résumé](https://zeustucz.github.io/assets/resume.pdf?v=d056efa8e656) · [LinkedIn](https://www.linkedin.com/in/lorenzo-orrante/)

I study Computer Science at Tecnológico de Monterrey. My projects range from computer vision for drones to simulation, developer tools and mobile apps.

## Projects

| Project | Explore | Source |
| --- | --- | --- |
| Adaptive Traffic Signals | [Run Signal Lab](https://zeustucz.github.io/adaptive-traffic-signal-optimization/) | [Python controllers and data](https://github.com/ZeusTucZ/adaptive-traffic-signal-optimization) |
| Shark Tank Simulator | [Watch the pitch](https://github.com/ZeusTucZ/shark-tank-multiagent#demo) | [Unity and AI agents](https://github.com/ZeusTucZ/shark-tank-multiagent) |
| Cáritas de Monterrey | [Watch the demo](https://github.com/CaritasProject/IOS-Project-Caritas#demo) | [iPad and API](https://github.com/CaritasProject/IOS-Project-Caritas) · [iPhone](https://github.com/CaritasProject/Caritas-Telefonista-Recolector) |
| Drone Navigation | [Case study](https://zeustucz.github.io/#project-autonomous-drone-navigation) | [Tello gate detection](https://github.com/ZeusTucZ/reto-tello-gates) |
| agent-eval | [Case study](https://zeustucz.github.io/#project-agent-eval) | [Evaluation harness](https://github.com/ZeusTucZ/agent-eval) |
| Race Car Telemetry | [Dashboard](assets/projects/telemetry-dashboard.jpg) | Source unavailable |
| Lux | [Case study](https://zeustucz.github.io/#project-lux-local-ai-meeting-assistant) | [Meeting assistant](https://github.com/ZeusTucZ/Guadalahacks-2026) |
| Smart Mirror | [Case study](https://zeustucz.github.io/#project-smart-mirror) | [On-device recognition](https://github.com/danihdz11/Smart-Mirror) |

## Running the portfolio

Serve the root with `python3 -m http.server 8000`. Open http://localhost:8000. GitHub Pages serves the same files directly from the main branch.

The HTML contains project summaries and case study templates. Keep the fragment IDs stable for shared links. The runtime is split across:

- `portfolio.css` for responsive layouts, themes and reduced motion
- `portfolio.js` for navigation, dialog history, theme preferences and lazy loading
- `labs.js` for the eight project interactions
- `src/aircraft.js` for the procedural Three.js quadcopter. Run `npm install` and `npm run build` after editing the model, and commit the resulting `aircraft.js` bundle. The rest of the site requires no build step.

## Content and assets

The quadcopter is a concept model, independent of the Tello airframe and VantTec hardware. Its static fallback is a render of the same scene. The mountain backdrop and project thumbnails are AI-generated illustrations. DM Sans is [locally licensed](assets/OFL.txt). The bundled 3D code includes [Three.js](assets/three-LICENSE.txt).

The Cáritas screens come from the project's public demo with fictional donor records. Signal timings are illustrative. The [traffic benchmarks](https://github.com/ZeusTucZ/adaptive-traffic-signal-optimization) and [agent-eval results](https://zeustucz.github.io/agent-eval/results/) are reported separately from the simulated examples. The local AI, mirror and gate interactions require no microphone or camera.

Before deployment, check both theme settings, narrow screens, keyboard navigation, reduced motion, WebGL-disabled rendering, each case study fragment, the four benchmark windows and both résumé links.
