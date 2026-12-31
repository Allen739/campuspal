# CampusPal · Local development and Android builds

[Play the preview](https://allen739.github.io/campuspal/play/) · [Original game](https://campuspal-10t1.onrender.com/)

## Harbor chase

Start a normal run with Play or choose the daily seed. Hold anywhere to hook the next beacon and release on gold to launch. A white ring marks the center of the timing window. On a keyboard, hold Space and press Escape to pause. Settings offers a tap-to-toggle control and reduced effects. Arcade has a training mode with unlimited hearts and a slower clock. Training never grants unlocks or sends a challenge.

Each launch scores 50 times your chain up to a 5× multiplier. Centered releases earn 75 more. Shards pay 20 and drone hits during a dash pay 240. The mechanical owl fires at simulation seconds 15, 19.8, 24.6, 29.4 and 34. Its warning starts 96 ticks before impact. Red requires released input and blue requires held input for the final 12 ticks through impact. In tap mode, tap to switch states. The first three returns pay 300 each and the fourth frees Mango for 1,500. A missed return costs a heart. After the rescue animation, a centered release can send Mango after an unclaimed drone 70 to 360 units ahead. An interception pays 500. Allow 26 ticks between sorties. Pink beacons offer a short early release window. A successful dive through the low ring adds 850 points and launches Kito back up. Missing the ring breaks the chain. The score also includes distance and 150 per heart left at the finish. Only gameplay determines the score.

- Edit `play/flight.mjs` for the fixed 60 Hz simulation, generation and replay codec. The `#fly=` fragment carries a format version, seed, nickname and bitset of input transitions. It contains no trusted score. A receiver simulates the tape again. Format 3 adds the guard duel, buffered catches, changes to beacon height and Mango interceptions. Formats 1 and 2 retain the previous physics and four late gold launches. Format 2 also supports dives. Keep the legacy replay fixtures passing when changing rules.
- Edit `play/coast.mjs` for camera framing and scenery. Harbor, rooftops and the lighthouse use flight time. The lagoon transition starts five ticks after the last lock breaks and takes 72 ticks. A ghost never drives the weather. The `coast` atlas holds a dhow, palm, roof and lamp in reading order.
- Edit `play/rig.mjs` for the catch, kick, dive, counter and landing poses. Each key stores torso and head angles followed by two wrists and two ankles in local coordinates. The rope shares the wrist target with the arm. Each runner has independent scarf physics. Reduced motion removes spins, camera punches and hit stops, and shows the final landing pose immediately.
- Edit `play/paint.mjs` for Canvas 2D drawing, effects and the guard. The WebP paintings are AI-generated. The `faces`, `gear`, `kit`, `mango` and `warden` atlases use a two-by-two grid. Keep the joint anchors aligned when replacing a quadrant. The score panel has its own animation clock and accepts input throughout the landing. Every new runtime asset must also appear in `studio/mobile.mjs` for offline Android play.
- Edit `studio/sky.ts` for menus, local progress, input and challenge sharing, and `play/sky.css` for responsive layouts. Rebuild `play/sky.js` before serving. Links open on GitHub Pages. Use your local base URL plus the same fragment for development.
- The chase runs without a server. Scores, medal progress and settings stay in local storage. Anyone with a shared link can replay it and see its nickname. No purchases, ads or remote analytics are enabled.

## Echo Run

Tap a lane, swipe, use the arrow keys or press 1–3. Choose a prize at each of nine gates. Each choice locks that lane at that gate on later laps. The red X and the translucent runner mark your past path. Three hits end the run. A hit rewinds one gate without recording a move. Arm **Steal** (or press Space) to reclaim the next blocked prize once per run. Tap it again to disarm. Escape pauses or resumes.

Violet, turquoise and gold are worth 1, 2 and 5. Each lap multiplies prize values by 1, 2 and 4 respectively. Three consecutive different colors earn 12 extra points. Repeating a color starts a new trio with that color. A lap boundary resets the trio. Daily uses the UTC date as its seed.

Finish and share to give a friend your first lap, including its score and blocked lanes. The URL fragment carries the nickname, course seed and the 27 lane choices. Opening a link validates those choices and derives the target score. The receiver plays laps two and three. The challenge is asynchronous and does not authenticate the sender. Records are local. Existing Sabotage links starting with `#s=` still open the 2D game.

## Sabotage

Open **Play** to run the first of 12 courses. Tap once to start, then tap anywhere to jump. On a keyboard use Space or ↑. Tap again on the way up to clear puffers and stacked totems. Run underneath drones. Press P to pause. After a crash, replay the last seconds at half speed or jump straight back in.

In **Sabotage**, choose a free spot on the strip or swipe between positions, pick one of six traps and press **Beat your trap**. After clearing all 20 seconds, share the link. On their device a friend can watch the run, race its ghost and add the next trap. Each link is a snapshot. Two friends can branch off the same link. A full course can still be raced and shared. Choose **Add a trap** after a story run to start a chain on that route.

Stars are worth 50 points and smaller pickups are worth 10. A streak adds up to 20 points per pickup. Finishing adds 500 points, five coins and a coin for each pickup. Your longest combo awards ten extra coins per complete group of ten. Outfits are cosmetic. Coins, records, play counters and settings are local to a browser profile or app installation. Clearing storage clears that progress.

## Local development

Use Node 24 and npm from the repository root.

```sh
npm ci
npm ci --prefix studio
npm run build --prefix studio
npm test
npx playwright install chromium
node tests/sky.cjs
node tests/echo.cjs
node tests/sabotage.cjs
```

If Chromium is already installed, pass its executable path in `CHROMIUM_PATH`. Start `npm run server` in one terminal and `python3 -m http.server 8082 --bind 127.0.0.1 --directory play` in another. Open [localhost](http://127.0.0.1:8082/). The local HTTP game uses port 8787 for rankings. Shared links always point to the public game. Paste a link into **Sabotage** for local testing.

- Echo Run uses Three.js and WebGL 2. Edit `studio/island.mjs` for the procedural character rig, camera, lighting and pier, `studio/echo.ts` for the interface and input and `play/echo.mjs` for the deterministic scoring and replay rules. The browser tests run against the compiled bundles. Rebuild all three games before testing.
- Edit `studio/engine.ts` for Phaser rendering, camera effects and WebGL shading. `play/art.mjs` draws the articulated character and scenery. `play/app.mjs` owns the menu, input, run state, local saves and link flow. `play/ui.mjs` contains icons and procedural sound effects. The static game loads pinned Phaser with an integrity check and falls back to Canvas when unavailable.
- Rebuild `play/sky.js`, `play/game.js` and `play/echo.js` after editing these modules. Publish the HTML, CSS, generated JS, WebP art, SVG, two fonts and license files from `play/` together. The current site uses GitHub Pages. A move to Cloudflare Pages requires updating the challenge URL and preserving existing links.
- The replay format in `play/rules.mjs` uses integer simulation ticks at 60 Hz. Preserve the v1 rules for existing links when introducing incompatible mechanics. No general rigid body simulation is needed for these interactions.

## Android preview

Install JDK 21 and the Android SDK with Platform 35 and the Android build tools. Set `JAVA_HOME` and `ANDROID_HOME`. After the install steps above, run the following on macOS or Linux.

```sh
npm run mobile --prefix studio
cd studio/android
./gradlew :app:assembleDebug
```

Use `gradlew.bat` on Windows. The output is `app/build/outputs/apk/debug/app-debug.apk`. For a release, build `:app:assembleRelease` and sign the unsigned APK with Android's apksigner outside the repository. The preview has its own application ID, `com.allen739.campuspal.sabotage`, so it can coexist with the original app. Android bundles Three.js, Phaser and the game assets for offline play. The board needs a network connection.

## Trust and privacy

A Sabotage link carries the level, chosen nicknames, traps and jump ticks in its URL fragment. Anyone with the link can see these and forward them. The client validates the whole replay before opening a challenge. Nicknames are unverified. Links prove a route has a solution, not who created it.

Daily Cup uses the UTC date. Only opening rankings or explicitly posting or removing a result contacts the board. `POST /api/sabotage` receives a random device key and returns a rotating alias. Posting shares a replay and its recomputed score. The server stores a day-specific hash, ticks and best score. It displays the top 30 and the caller's own result. Players can remove today's entry. Older rows are pruned when new results arrive. No email, existing account or contacts are needed. Validation rejects impossible runs but cannot distinguish scripted play from human taps. Local play counters are never uploaded.

The existing free Render service can sleep. Board reads and posts are optional. Story and challenge runs continue during a cold start or outage. No paid runner, analytics provider or keep-awake job is required.

## Publishing the preview

1. Build both targets with `npm run mobile --prefix studio` and the release Gradle task. Bump the Android version name and code in `studio/mobile.mjs` before releasing a new build.
2. Keep signing keys outside the repo. Verify the package name, certificate fingerprint against the previous preview, APK signature and alignment. Compare the browser assets inside the APK to the committed game files.
3. Deploy the landing page, `island.html`, and the static game assets to the root of the `gh-pages` branch. Publish only the signed APK as `CampusPal-preview.apk` there. The website uses this fixed path. Publishing a new GitHub Release alone will not replace it. The older Island Deliveries page continues to check GitHub Releases.
4. Fetch the public APK after Pages finishes deploying. Compare its SHA-256 to the signed output and verify a real challenge link. Check Android installation, touch controls and offline launch on hardware before promoting to stable.
