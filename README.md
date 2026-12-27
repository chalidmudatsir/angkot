# Angkot Medan — startup fix

Replace the repository root files with these files while preserving the folder structure.

Important fix: the game render loop starts immediately. OpenStreetMap is loaded asynchronously with a 9-second timeout, so an unavailable/slow Overpass service cannot leave the loading screen stuck.

This remains a playable prototype/foundation, not a completed full-city simulator. Realistic full-city road/building coverage, AI traffic, career missions, complete physics and licensed 3D assets require further implementation.

Map data © OpenStreetMap contributors (ODbL): https://www.openstreetmap.org/copyright
