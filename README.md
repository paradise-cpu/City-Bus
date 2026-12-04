# Cambodia City Bus — prototype

A responsive, front-end prototype for a friendlier Phnom Penh bus experience. Built with plain HTML, CSS, and JavaScript so it runs without a build step or API key.

## Run locally

Open `index.html` in a browser or serve the repository directory with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Included interactions

- Responsive page navigation for Home, Explore Routes, Bus Map, Bus Stops, How to Ride, Service Updates, and Preferences.
- Journey search with location suggestions, swap, browser geolocation permission, and sample route results.
- Selectable SVG schematic map stops, route filtering, route explorer search, stop details, and zoom controls.
- English/Khmer language toggle (core interface), light/dark theme, and locally saved favorites/preferences.
- Keyboard-operable navigation and map stops, visible focus states, reduced-motion support, and accessible form labels.

## Data and limitations

Everything in `app.js` is explicitly **demonstration data**. This prototype is not connected to Cambodia City Bus or any official transport feed. Route paths are schematic; durations and walking distances are illustrative; schedules, fares, arrival estimates, disruptions, and vehicle locations are not provided or claimed to be live or verified. Do not rely on this prototype for trip operations.

No framework or external mapping dependency is required. Google Fonts are an optional network resource; system fallbacks are included.
