# 🌤️ SKYCAST — Live Weather

A free weather web app by **RubelBuilds**. No API key, no sign-up.

**Live:** https://rubelbuilds.github.io/SKYCAST/

## Features
- 📍 Live weather for your current location (with permission)
- 🔎 City search with suggestions + quick cities
- 📅 7-day forecast and next-24-hours view
- 🌡️ Temperature (°C/°F), feels-like, humidity, wind, rain chance, UV, pressure
- 🌅 Sunrise & sunset times
- 🎨 Animated sky — rain, snow, drifting clouds, sunshine
- 📱 Responsive mobile design, dark / light theme (saved)

## Tech
- HTML, CSS, JavaScript (no build step, GitHub Pages ready)
- Weather data: [Open-Meteo](https://open-meteo.com/) free API (no key)
- City search: Open-Meteo Geocoding API
- Location name: BigDataCloud reverse geocoding

Open `index.html` in a browser, or deploy the folder to GitHub Pages
(Settings → Pages → Deploy from branch `main` / root).

## 📱 Android APK

An Android (WebView) version lives in [`android/`](android/) — same app, installable on a phone, with location permission for current-location weather.

To build the APK: add `.github/workflows/build-apk.yml` (GitHub Actions, Gradle `assembleDebug` in `android/`), then download the **SKYCAST-debug-APK** artifact from the Actions tab, unzip, and install `app-debug.apk`.
