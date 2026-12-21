# NIKHIL. | The Growth Journal

A mobile-first, installable Progressive Web App for personal routines, tasks, habits, study logs, college timetable blocks, wellbeing, expenses and reflection.

## Deploy with GitHub Pages

1. Create a new **public** GitHub repository, for example `nikhil-growth-journal`.
2. Upload every file and folder in this project to the repository root (not the ZIP file itself).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish. The site URL will normally be `https://YOUR-USERNAME.github.io/nikhil-growth-journal/`.
7. Open that URL in Chrome on Android. Use the browser menu → **Install app** or **Add to Home screen**.

## Data and privacy

- App records are stored in the browser's localStorage on the device where the app is used.
- GitHub Pages hosts only the app files. It does not receive your journal, tasks or expenses through this app.
- Export a JSON backup regularly. Clearing browser data or changing device can remove locally stored records.
- This first version has no account sync or cross-device backup.

## Included

- Daily routine from 07:00 to 23:00 with flexible college hours
- Tasks with dates, areas and priorities
- Daily habits across academics, UPSC, intellectual, physical, emotional and creative goals
- College timetable blocks and study session logs
- Mood check-in, journal and daily review
- Water, exercise and sleep logging
- Expense tracker
- JSON export/import and offline service worker

## Important

The routine timeline is a suggested framework, not a fixed timetable. Edit the schedule in `app.js` if your actual class timings or personal routine change.
