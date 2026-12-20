# TELUGU FUNNY GAMES

A bilingual college arcade for the browser and Android. The same five games run from local files in both versions. No account, server, API keys, database or ad network is required.

## Play now

Open [docs/index.html](docs/index.html) in a recent browser. Select the yellow **Play Now** button to start Naughty Student. Choose a card image to see the rules or its yellow triangle to play immediately. On phones the menu contains the app link. The globe changes languages during play. Sound is off until enabled.

For a consistent browser storage origin, serve the site from the project root.

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Visit [the local site](http://127.0.0.1:8080). Stop the server with Ctrl+C. Saved scores are specific to the browser origin. Opening a different URL or using the native app starts a separate local history.

| Game | How to play | Scoring |
| --- | --- | --- |
| Naughty Student | Press and hold the green button or Space. Let go on yellow and wait out red. Finish three pranks in 45 seconds with three lives. | Up to 100 per level plus remaining whole or partial seconds on a win. A catch costs one life and some progress. |
| Wrong Answer Only | Avoid the single literal answer in each of five questions. | 50 per silly answer. |
| Telugu Funny Quiz | Solve five riddles with 15 seconds per question. | 50 per correct answer plus the remaining seconds rounded up. |
| Truth or Dare | Add 2–6 names, take two turns each and pass the phone. Any player may pass. | 50 per completed prompt. Individual winners are highlighted and the team score enters the leaderboard. |
| Lucky Spin | Spin three times. Do the challenge to claim the value under the pointer or skip it. | 25–100 per completed challenge. |

The two social games use self-reported completion. Points have no cash value. The daily challenge changes at local midnight. Scores, daily completions, six achievements and preferences are saved under `tfg.campus.v1` in localStorage. The leaderboard keeps the best ten rounds per game on the device. Set a name through **Leaderboard** before playing. Clearing the browser's site data or the Android app's storage resets this history. The app and website do not sync.

Contact opens the user's email composer addressed to arunkumarreddyseelam@gmail.com. The player reviews and sends the draft. Score sharing opens the native share sheet when available and falls back to copying text. Sending messages requires a compatible app and connectivity.

## Android installation

Download [TeluguFunnyGames.apk](docs/downloads/TeluguFunnyGames.apk) from **Get App** or copy that file to Android. Open the APK on the phone, review the source and accept installation if trusted. Restore any temporary install permission after use. Version 1.0.0 supports API 24 or higher with an up-to-date Android System WebView. The universal APK includes ARMv7, ARM64 and x86-64. All five games, fonts, art, sounds and local scores work without network access.

## Publish the website with GitHub Pages

1. Create a GitHub repository. Upload the contents of the project folder, including `docs/downloads/TeluguFunnyGames.apk`. Keep signing files out of the repository. The ZIP is for transport and should be extracted before uploading.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/docs**, then **Save**. The empty `docs/.nojekyll` file keeps the site static.
4. Open the link GitHub shows after deployment. Test **Get App → Download APK** and a game such as `#play/student`. All paths are relative, so a repository subdirectory works.
5. When the games change, rebuild the APK and commit the updated site and APK together. Pages publishes subsequent changes from the selected branch.

See [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for more details.

## Build the Flutter app

The build used Flutter 3.47.7, Dart 3.13.5, JDK 21, Android SDK platform 36, Build Tools 36.0.0 and NDK 28.2.13676358. Install the matching tools and ensure Flutter, the SDK, Java and `keytool` are available. The first build may download dependencies. Start in the directory containing `pubspec.yaml`.

```powershell
flutter doctor -v
flutter pub get
flutter analyze
flutter devices
flutter run
```

Use a connected Android device or an emulator for `flutter run`. The Flutter project includes Android sources, the dependency lockfile and Gradle configuration. The Flutter CLI supplies missing generated wrappers as needed.

### Windows release signing

Use a **private folder outside the repository**. The following example assumes the current folder is the original project inside the supplied outputs directory, on the original Windows account.

```powershell
flutter pub get
.\tools\release.ps1 -SigningDirectory ..\..\work\signing-private
```

The script creates a new private key only for an empty signing directory. On subsequent runs, use the **same directory and Windows account**. The two original private files, `campus.p12` and `campus.dpapi`, are under `work/signing-private` in the original workspace, outside the source ZIP, website and APK. The password uses Windows account protection. Preserve these files and back up the key with a safely recovered password before migrating machines or removing the workspace. Do not publish them. If you extracted only the ZIP on a new computer, choosing a new empty private folder creates a different signing identity. An APK signed with a different key cannot update an existing installation in place.

For an existing externally managed PKCS12 keystore, set `TFG_KEYSTORE` to its absolute path and `TFG_PASSWORD` to the store and key password using your private build environment. The expected key alias is `campus`. On any supported build host run `flutter pub get` and `flutter build apk --release --no-pub`. Copy `build/app/outputs/flutter-apk/app-release.apk` to `docs/downloads/TeluguFunnyGames.apk`. The Windows script performs this copy automatically. Bump the version and build number in `pubspec.yaml` before the next release and update the visible version on the download page.

See [Flutter Android release guidance](https://docs.flutter.dev/deployment/android) and [webview_flutter](https://pub.dev/packages/webview_flutter). Run `apksigner verify --verbose --print-certs docs/downloads/TeluguFunnyGames.apk` using Android Build Tools to inspect the APK.

Run `python tools/verify_apk.py` after each release build to compare the bundled assets against the site and print the APK checksum. The included [release test report](TESTING.md) describes the checks for this build.

## Run the browser regression tests

Node.js and Playwright are needed only for testing. In a development checkout run the following commands.

```powershell
npm install --no-save --package-lock=false playwright@1.61.1
npx playwright install chromium
node test/arcade.cjs
```

The test runs in an isolated browser profile. Set `TFG_BROWSER` to use an existing Chromium executable, `TFG_URL` for a served index URL and `TFG_SHOTS` for an existing folder to save screenshots. The tests cover real pointer, touch and keyboard input, both languages, phone and desktop layouts, the APK download, replay, losing lives, quiz timeout, team scoring, spin alignment, daily completion, sharing text and persisted high scores. They do not send messages.

## Source guide

- [Architecture](ARCHITECTURE.md) describes the static routes, game clock, data model and Android boundary.
- `docs/js/content.js` contains game rules, labels and the contact address. The Android email action in `MainActivity.kt` uses the same address.
- `docs/js/decks.js` contains twelve cards per question game, twelve truths, twelve dares and eight spin challenges. The first option in each question is the literal answer in both languages.
- `docs/js/games.js` handles shared round state and Naughty Student. `docs/js/party.js` handles the other four modes.
- `docs/css/` contains the responsive layout and game animations. `docs/art/` contains local WebP illustrations and the original SVG mark.
- `lib/main.dart` hosts the offline content and handles lifecycle events. `android/` contains the Android project and native intents.
- [Artwork notes](ARTWORK.md) record the image generation prompts. Font and Lucide license notices are in [docs/fonts](docs/fonts/).
