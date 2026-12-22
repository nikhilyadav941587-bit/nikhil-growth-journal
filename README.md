# NIKHIL. | The Growth Journal

Mobile-first PWA for daily routines, tasks, habits, college timetable, study logs, wellbeing, expenses and reflection.

## Publish on GitHub Pages
Upload every file in this folder to the root of the existing public repository and deploy `main` / `(root)` in Settings → Pages.

## Data
The PWA stores data in browser localStorage on the device/browser profile. Export a JSON backup before changing browser or installing the Android companion. Browser storage and Android WebView storage are separate; import the backup inside the companion after installing it.

## Timer studio
Study, routine countdown and exercise timers use wall-clock end times so they recover after a page refresh. The Android companion schedules a notification alarm. Browser-only mode cannot guarantee timer alerts after the browser is closed.

## Android Digital Wellbeing
The website cannot directly read Android usage statistics. Open the same hosted PWA inside the Android companion app, grant Usage Access in Android Settings, then use Growth → Digital wellbeing → Refresh phone usage. Usage data is read on demand and remains on-device.

## Privacy
No analytics SDK, account sync, server upload or remote telemetry is included. App usage stats are requested only when the user taps Refresh and are rendered locally.
