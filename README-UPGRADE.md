# NIKHIL Growth Journal: Complete integrated upgrade

This delivery includes the updated GitHub Pages PWA, the Android companion source, and a GitHub Actions workflow to build a debug APK.

## Included modules
- Academic Command Centre: upload PDF, images, Excel, Word DOCX, CSV and TXT; review extracted content; manually confirm class, exam, assignment, internal assessment and practical entries.
- Weekly class recurrence and one-time events.
- Confirmed classes feed the adaptive daily routine as calendar constraints.
- Confirmed assignments create submission tasks.
- Confirmed exams create revision checkpoints 14, 7, 3 and 1 days before the exam, plus syllabus-topic tasks when notes are supplied.
- Study timer, routine countdown and exercise timer.
- Android UsageStatsManager screen-time view and native timer-completion notifications.
- Existing habits, tasks, routine, analytics, expenses, journal and backup/import.

## Important: protect data first
Before replacing files or moving from Chrome PWA to Android companion:
1. Open the current app in Chrome.
2. Growth → Backup & settings → Export backup (.json).
3. Keep the JSON file.
Replacing static website files does not itself erase localStorage. Chrome and Android WebView use separate local storage, so import the JSON backup inside the companion after installation. The two containers do not automatically sync in this version.

## 1. Deploy PWA
Extract `pwa-github-pages-update.zip`. Upload the seven files inside to the root of the existing GitHub repository, replacing files with the same names. Commit to `main`; Pages stays `/(root)`.

## 2. Add Android source
Upload `android-companion-source.zip` to the repository root. This archive contains the Gradle Android project at its root.

## 3. Add GitHub Actions workflow
Create `.github/workflows/android-build.yml` and paste the supplied `android-build.yml` file. Commit to `main`. Run the workflow from Actions, then download the `NIKHIL-Growth-Journal-Android-debug` artifact. Extract the artifact ZIP to obtain the debug APK.

## 4. Install and grant permission
Install the APK on your Android phone. Open Growth → Digital Wellbeing → Grant usage access. Enable Usage Access for NIKHIL. Growth Journal in Android Settings, return and tap Refresh phone usage. Allow notifications. Exact alarms may require the Allow precise alerts button and Android's Alarms & reminders access.

## Academic document handling
The PWA extracts text locally in the browser using PDF.js, Mammoth, SheetJS and Tesseract.js. These parser libraries are loaded from public CDNs. Documents are not posted to a server by this app. Extracted text is shown for review; the app does not silently infer and save dates or times. Confirm each class/exam/deadline with the Academic event form. This human review is intentional to avoid corrupting your calendar with OCR mistakes.

## Validation status
The PWA JavaScript passes Node syntax validation. Android source has not been built or installed in this environment. Run the supplied GitHub Actions workflow or open the project in Android Studio to compile and test the APK on-device.
