# RenderGap 3D Audio Tracks

This directory stores real ambient audio tracks (`.mp3`) for the RenderGap 3D experience.

## Supported Tracks
- `schools.mp3` — Gentle, inspiring ambient track for the Schools / Science sector.
- `entertainment.mp3` — Energetic, futuristic synth/ambient track for Entertainment & VR gaming venues.
- `realestate.mp3` — Modern, airy, prestigious architectural lounge track for Real Estate & Interior Spaces.
- `ambient.mp3` *(optional)* — Shared fallback track played if a sector-specific track is not present.

## Free Royalty-Free Sources
You can download high-quality, royalty-free background ambient MP3s from:
- [Pixabay Music](https://pixabay.com/music/search/ambient/) (Free for commercial use, no attribution required)
- [Mixkit Ambient Free](https://mixkit.co/free-stock-music/ambient/) (Free stock music)
- [Free Music Archive](https://freemusicarchive.org/genre/Ambient/)

## Safe Fallback Behavior
If any `.mp3` file is missing, the player fails silently with zero errors and zero uncaught promise rejections. The website will continue to run cleanly and stably.
