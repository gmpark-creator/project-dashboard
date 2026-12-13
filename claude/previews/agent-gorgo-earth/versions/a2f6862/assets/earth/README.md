# Earth imagery

The globe uses locally bundled historical Earth observation composites, not a live satellite feed. Geometry, atmospheric lighting, stars and navigation are rendered by the application. No Google Earth imagery or Google assets are included.

## Surface

- `surface-nasa-5400.jpg`: NASA Earth Observatory, Blue Marble: Next Generation with Topography and Bathymetry, June 2004. 5400 × 2700, geographic/equirectangular, longitude −180° to +180°, north at the top. The ocean relief is a shaded bathymetric visualization, not a photograph of the sea floor.
- Producer: Reto Stöckli, NASA Goddard Space Flight Center / NASA Earth Observatory.
- Original, downloaded unchanged: https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/june/world.topo.bathy.200406.3x5400x2700.jpg
- Dataset and credits: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/
- Methodology: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/
- NASA media guidance: https://www.nasa.gov/nasa-brand-center/images-and-media/

## Supporting layers

- `clouds.png`: 1024 × 512 cloud composite distributed in the official Three.js examples: https://threejs.org/examples/textures/planets/earth_clouds_1024.png
- `ocean-mask.jpg`: 2048 × 1024 ocean specular mask distributed in the official Three.js examples: https://threejs.org/examples/textures/planets/earth_specular_2048.jpg
- Underlying Blue Marble image credits: NASA Goddard Space Flight Center, Reto Stöckli (land surface, shallow water, clouds), Robert Simmon (ocean color and compositing). https://science.nasa.gov/resource/blue-marble/
- These are static illustration layers. The lighting is oriented for readability, and does not indicate the current sun position or weather. Mapzen elevation remains the source for existing land/movement checks; it no longer determines the visible coastline resolution.

Downloaded 2026-11-08 KST. `sources.json` records the source URL and SHA-256 of each included binary. Existing Mapzen/OpenStreetMap licensing and data downloads remain in `credits.html`.
