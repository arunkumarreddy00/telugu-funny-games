# Telugu Funny Games

## One game library

The static site in docs/ runs from a folder, a GitHub Pages subpath or Flutter's asset bundle. Relative URLs, ordered classic scripts and hash routes keep deep links usable without a server rewrite. Android bundles the HTML, CSS, JavaScript, fonts and artwork individually. The downloadable APK lives in docs/downloads/ and is excluded from the app bundle.

## Responsibilities

* index.html owns the navigation, page and accessible modal hosts.
* js/content.js holds bilingual game metadata. js/decks.js provides replayable question decks and party prompts.
* js/core.js owns preferences, scoring, local rankings, the daily target and synthesized audio.
* js/games.js owns the active round and Naughty Student. js/party.js extends the same round with the two question decks, group play and the wheel. A single clock advances timed play and suspends when the document is hidden. Switching language repaints the same round.
* js/app.js owns hash navigation, page rendering, feedback, profile editing and sharing.
* lib/main.dart hosts a local-only WebView. Android routes system sharing and email through a small method channel.

## Persistence and deployment

Each device saves a player name, preferences, game records, daily completions and awards in localStorage. Pass-and-play uses the same screen. No remote accounts or analytics are needed. Publishing the docs folder serves the site and APK together. The browser and app each have their own data store.
