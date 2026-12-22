# NIKHIL. Growth Journal — Integrated Upgrade

This release combines:
- Existing daily dashboard, tasks, habits, routine editor, protected wake/sleep anchors, dynamic college-aware scheduling, wellbeing, expenses and journal.
- Android companion bridge for on-device Digital Wellbeing usage statistics and background timer-completion notifications.
- Study, routine countdown and exercise timers.
- Academic Command Centre for class timetables, examinations, assignments, internal assessments, practicals and syllabus notes.

## Academic Command Centre

Upload PDF, JPG/PNG/WEBP, XLS/XLSX, DOCX, CSV or TXT. PDF text, Word, Excel and text extraction run in the browser. Images use Tesseract.js OCR. The parsing libraries are loaded from public CDNs when the app opens; document content is processed in the browser and is not uploaded by this code.

**Review-first behaviour:** extracted text is displayed for review. It does not silently create calendar entries. Confirm classes, exams and deadlines through the academic event form. Weekly classes can be entered as recurring events. Confirmed classes appear in the daily routine and are treated as scheduling constraints.

Confirmed assignments create submission tasks. Confirmed exams automatically create 14-, 7-, 3- and 1-day revision checkpoints, plus topic tasks when syllabus topics are supplied in the notes. You can also use Generate / refresh exam preparation tasks. The app avoids duplicating generated tasks.

## Deploy PWA

Upload all files in this folder to the root of your existing GitHub Pages repository, replacing same-named files. Keep `main` and `/(root)`.

## Preserve data

Before deployment or changing app container, export a JSON backup from Growth → Backup & settings. Browser localStorage is not erased by replacing static files. Chrome and Android WebView have separate local storage, so import the backup in the companion after installing it.

## Android companion

The `android-companion-source.zip` project is a Kotlin Android Studio project. Build it in Android Studio or use the supplied GitHub Actions workflow. The companion loads the hosted GitHub Pages PWA in a restricted WebView and exposes only the documented native functions for usage stats, Android settings and timer alerts.

## Limitations

- The app does not automatically connect to a university's private timetable system or email. Upload documents or enter events manually.
- OCR quality depends on scan quality, language, layout and the downloaded OCR model. Always review extracted text and manually confirm event date/time.
- Current academic parsing is document-text extraction plus human confirmation, not guaranteed automatic semantic timetable interpretation.
- Usage Access shows Android foreground usage totals only after the user grants permission.
- Timer notifications can be delayed if exact-alarm permission is unavailable or disabled.
- No server account, cloud sync, analytics SDK or telemetry is included.


## Horizontal dashboard upgrade
The Today screen now includes a horizontally scrollable wellbeing strip (mood, sleep, energy, focus and phone screen time), horizontal navigation, horizontal daily metric cards and quick actions. The Wellbeing navigation shortcut opens the existing Body & mind / Digital Wellbeing area in More. Screen time is populated after the user explicitly taps Refresh phone usage inside the Android companion. Existing localStorage keys and data schema are unchanged.
