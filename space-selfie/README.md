# Space Selfie
A mobile-first web experience that combines Esri World Imagery, geocoding, live ISS position telemetry and a shareable illustrative card.

## Data sources
- Esri World Imagery tiles: satellite/aerial basemap (attribution displayed in map).
- Nominatim / OpenStreetMap: place search geocoding.
- Where the ISS at API: current ISS latitude/longitude.

## Scientific limitations
The generated card is a designed composite of a satellite map screenshot and orbital metadata. It is **not** an actual photograph from the ISS, does not calculate the precise camera line-of-sight, cloud cover, horizon geometry, or whether a specific home is resolvable from orbit. ISS surface distance is a great-circle distance, not a visibility distance. ISS altitude is shown as an approximate ~400 km.

## Run
Open index.html in a modern browser or deploy as a static site. Location permission requires HTTPS or localhost.
