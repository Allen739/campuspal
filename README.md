# CampusPal

[**Play CampusPal**](https://allen739.github.io/campuspal/play/) · [Download Android preview](https://allen739.github.io/campuspal/CampusPal-preview.apk) · [How to build and test](docs/sabotage.md) · [Echo Run](https://allen739.github.io/campuspal/play/echo.html) · [Sabotage](https://allen739.github.io/campuspal/play/sabotage.html)

**Kito has 36 seconds to rescue Mango above Dar es Salaam.** Swing from rooftop beacons, break through drones and turn the guard’s attacks back on its cage. Once Mango escapes, a well-timed launch sends him hunting alongside you.

<p align="center">
  <img src="docs/screenshots/flight-swing.webp" width="24%" alt="Kito casting a line above the harbor">
  <img src="docs/screenshots/flight-rooftops.webp" width="24%" alt="Racing over the market at sunset">
  <img src="docs/screenshots/flight-guard.webp" width="24%" alt="The owl attacks near the lighthouse">
  <img src="docs/screenshots/flight-lagoon.webp" width="24%" alt="Kito and Mango crossing the lagoon after the rescue">
</p>

The storm stays over the lighthouse until you break the last lock. Free Mango early and you get more time to hunt drones together over the lagoon.

### Your first flight

| Signal | Move | Result |
| --- | --- | --- |
| Turquoise beacon | Hold anywhere or press Space | Catch a line and swing |
| Gold beacon | Release | Dash through drones. The white flash adds 75 points |
| Pink beacon | Release early | Dive toward a ring worth 850 points |
| Red attack | Let go and stay off the line until impact | Return a shot |
| Blue attack | Keep holding until impact | Return a shot |
| White flash after rescue | Release with a drone ahead | Send Mango to intercept it for 500 points |

Watch the circle close around Kito. The guard fires five times. Return four shots to break the cage. Training in Arcade slows the action and gives you unlimited hearts.

### Play together

- **Race a friend** by sharing a recorded run, or pass the phone to play on the same screen in turns. The challenge works without an account.
- **Choose your controls** in Settings. Hold and release, tap twice or press Space. Turn off extra motion for a steadier camera.
- **Make it yours** with a runner name and five scarf colors. Earn cosmetics through play. They have no effect on speed or scoring.
- **Come back tomorrow** for a new UTC daily course. Records and medals stay on your device. The online Daily Cup is in Sabotage.

The [website](https://allen739.github.io/campuspal/) offers the same game in your browser and as a signed Android preview. The preview updates earlier 2.0 previews and installs separately from [Island Deliveries](https://allen739.github.io/campuspal/island.html). The stable app keeps its own data.

## Quick start for the current game

Serve the repository root over HTTP and open [the local game](http://127.0.0.1:8082/play/). The compiled browser files are included. For code changes, use Node 24, install the dependencies and rebuild.

```sh
npm ci
npm ci --prefix studio
npm run build --prefix studio
npm test
python3 -m http.server 8082 --bind 127.0.0.1
```

See the [development guide](docs/sabotage.md) for browser tests, replay compatibility and Android signing. The Expo instructions further down apply to the older app.

## Arcade · Echo Run and Sabotage

**You set the traps by running.** Take Mango across a tropical pier three times. Every lane you pick at a gate closes there on the next lap. Leave gold for the 4× finish, collect three colors in a row or spend your one steal to cross an echo. Send the route to a friend and see what they do with the last two laps.

<p align="center">
  <img src="docs/screenshots/echo-home.png" width="31%" alt="Mango on the pier in the CampusPal menu">
  <img src="docs/screenshots/echo-pier.png" width="31%" alt="Three lanes of gems on the first lap">
  <img src="docs/screenshots/echo-duel.png" width="31%" alt="A friend's route blocks the left lane on lap two">
</p>

Echo Run is a 3D preview that uses WebGL 2. Scores stay on your device. A challenge link includes your route and nickname so a friend can race without an account. The two preview modes share coins and outfits on the same installation.

**Sabotage** is a 2D island race with 12 courses, six traps, slow-motion crash replays, nine awards and an online Daily Cup. Clear your own trap before you send it to a friend.

## Island deliveries · Android 1.2.0

<p align="center">
  <img src="docs/screenshots/arcade.jpg" width="100%" alt="CampusPal play menu, live leaderboard and game achievements with example players.">
</p>

<p align="center">
  <strong><a href="https://github.com/Allen739/campuspal/releases/download/v1.2.0/CampusPal-1.2.0-arm64.apk">Download Android 1.2.0</a></strong> ·
  <a href="https://campuspal-10t1.onrender.com/">Open the web app</a> ·
  <a href="#quick-start">Run locally</a> ·
  <a href="docs/deployment.md">Deploy</a>
</p>

A storm has scattered the island mail. Launch your Pal across the water, bank off the shore and collect three letters in one shot. Follow 12 story routes from Baobab Bay to Neon Crossing or race a friend’s best shot. The **Daily Cup** changes at midnight UTC.

**Play the game on the [web](https://campuspal-10t1.onrender.com/) or [install the Android game](https://allen739.github.io/campuspal/).** Sign in with your existing account.

| Menu | What you can do |
| --- | --- |
| Play | Collect postcards and nine new awards. Three starred deliveries in a row restore a heart in the cup. |
| Ranks | Watch replays, race ghosts, and compare scores in your circle or on the opt-in world leaderboard. Tap the footprints to see walking records. |
| Map | Explore your original islands, walk with friends and focus together. |
| Chats and Shop | Invite your circle, send messages and outfit your character. |

[Gameplay, privacy, scoring and local tests](docs/arcade.md)

## Circle adventures

CampusPal turns walks and study breaks into a shared adventure for a private circle of up to 32 people. Walk to class or finish a focus timer and your circle earns sparks. The first spark takes everyone from Campus Green to Baobab Bay. Two more open Koi Garden.

Everyone unlocks the same islands, even when friends are on different schedules. Each person chooses where to explore, how to decorate their cottage and when to meet up.

> **Android 1.2.0** · Use **Play** for the game or **Map → Explore on foot** to start a trail. Push notifications and over-the-air updates are off in this APK. [Release notes](https://github.com/Allen739/campuspal/releases/tag/v1.2.0)

## Explore on foot

Tap **Explore on foot** on the map. Use the arrows to move your character, drag the scenery to look around or pick a destination under **All stops**. Your pal follows the connecting paths. Every island saves your position and its own 15 passport stamps. Explore without sharing a location or turning on GPS.

<p align="center">
  <img src="docs/screenshots/sakura.png" width="36%" alt="Crossing the koi pond at Sakura Pagoda">
  <img src="docs/screenshots/citytrail.png" width="36%" alt="Exploring Neon Crossing beside the Midnight Line train">
</p>

### A postcard for a friend

The wind scattered three letters. Open **Letters** to see where they landed, travel to all three stops and send the island’s illustrated postcard in chat. A new route arrives each day at midnight UTC. Every stop on the way counts toward your passport. On each island, three different stops give your pal a scarf, seven bring a sunbird and all fifteen earn a crown.

### Make a plan and earn a badge

Tap the **paper plane** on the main map to invite someone to study, walk, grab coffee or have lunch. When you’re the first person in the circle, the plane lets you share an invite code. On configured phones, choose which messages, gifts and plans should send alerts in your profile.

There are **18 badges**. Nine reward things you do beyond walking. Try a focus session, confirm a plan, paint your cottage roof, spend saved distance on a gift or visit the trails of three islands. Open **Leaderboard → Badges** to check progress, wear a favourite or show it to a friend.

<p align="center">
  <img src="docs/screenshots/passport.png" width="36%" alt="Campus Green passport after visiting three stops">
  <img src="docs/screenshots/badges.png" width="36%" alt="First steps badge with options to wear it or show a friend">
</p>

<details>
<summary><strong>Previous Android release · Beta 2 · 1.0.1</strong></summary>

The mascot has a new lime hat, a brighter expression and a turquoise background that fills the shape your launcher chooses. The same face welcomes you in the app and on the teaser page.

<p align="center">
  <img src="docs/screenshots/launcher.png" width="692" alt="Preview of the new CampusPal icon in a circle, a rounded square, a themed circle and at home screen size">
</p>

Android 8 and later can apply a launcher shape directly to the artwork. On supported Android 13+ launchers, the themed version follows your wallpaper colours. Android 7 uses the fallback icon.

### Try a look in the shop

Tap a pair of glasses, headphones or the bow tie to preview it before spending any distance. Try a character who already wears glasses. The new frames replace the original pair and follow the tilt of the face. Tap **Cancel** to restore your previous look.

<p align="center">
  <a href="docs/screenshots/wardrobe.webp"><img src="docs/screenshots/wardrobe.webp" width="580" alt="All eight characters, each shown with five accessories and a badge"></a>
</p>

</details>

## Install or update CampusPal

1. On an **ARM64 phone running Android 7 or later**, [download the signed APK](https://github.com/Allen739/campuspal/releases/download/v1.2.0/CampusPal-1.2.0-arm64.apk).
2. Open the APK. If you already have CampusPal, choose **Update**. Keep the existing installation in place. This build uses the same package and signing key.
3. Choose **Create a circle** or **Join with a code**. Returning users can sign in to their existing accounts. Keep your circle code private.

The release APK connects to [the hosted CampusPal service](https://campuspal-10t1.onrender.com/) automatically. The first connection may take a minute after the service has been idle. If a custom build asks for a server address, confirm it with your organizer before signing in.

## Your first island

<p align="center">
  <img src="docs/screenshots/welcome.png" width="30%" alt="CampusPal welcome screen with the new mascot">
  <img src="docs/screenshots/bay.png" width="30%" alt="First destination at Baobab Bay">
  <img src="docs/screenshots/garden.png" width="30%" alt="Cherry trees and a pond in Koi Garden">
</p>

Tap **Focus** and try the one-time 15-second breather. When the timer ends, collect your spark and tap **Visit Baobab Bay**. Tap the world name to preview the next island or the paintbrush to change your cottage colour.

| Activity | Sparks for your circle |
| --- | ---: |
| First 15-second breather | 1 |
| Every 100 m walked | 1 |
| 5 minutes of focus | 2 |
| 15 minutes of focus | 6 |
| 25 minutes of focus | 10 |

For real walks, choose **GPS walk**, allow location access and keep CampusPal open. The tracker shows how far you are from your next spark. Finish to save the distance. For example, 65 m today and 35 m tomorrow earn one spark together. Moving your character on a trail never adds GPS distance.

A focus timer can finish while your phone is locked. Return to collect the reward. Ending the session early discards it. You can walk or focus on one account at a time.

### Explore with friends

- **Meet up** by choosing a campus spot, activity and time window. The map pin shows your chosen spot. You can add a precise location to a private walk invitation.
- **Walk together** by accepting an invitation in Chats. Start recording on each phone and keep CampusPal open for GPS. Each person earns their own distance.
- **Spend your kilometres** on accessories or gifts. Purchases leave your [weekly distance ranking](docs/screenshots/leaderboard.png) and shared sparks intact.

<p align="center">
  <a href="docs/screenshots/map.png">Campus by day</a> ·
  <a href="docs/screenshots/night.png">Campus at night</a> ·
  <a href="docs/screenshots/badges.png">Badges</a> ·
  <a href="docs/screenshots/shop.png">Shop</a> ·
  <a href="docs/screenshots/gift.png">Gifts</a> ·
  <a href="docs/screenshots/week.png">Weekly recap</a>
</p>

<details>
<summary><strong>See the full island guide and unlock thresholds</strong></summary>


<p align="center">
  <img src="docs/screenshots/atlas.png" width="30%" alt="World atlas showing progress and previews">
  <img src="docs/screenshots/city.png" width="30%" alt="The train passing through Neon Crossing at night">
  <img src="docs/screenshots/beyond.png" width="30%" alt="A numbered island beyond the named worlds">
</p>

| Circle sparks | Destination | Look for |
| ---: | --- | --- |
| 0 | Campus Green | Familiar meeting spots and the little boat |
| 1 | Baobab Bay | A lighthouse between the baobabs |
| 3 | Koi Garden | Cherry blossoms, a temple and swimming koi |
| 8 | Willow Woods | A mill among green canopies |
| 14 | Neon Crossing | A rail line, lanterns and illuminated windows |
| 24 | Coral Cove | A pink shoreline and a giant flower |
| 50 | Amber Valley | Orchard trees and an autumn windmill |
| 90 | Snowbell Peak | Snow-covered evergreens |
| 150 | Cloudhaven | A striped balloon above the clouds |
| 240 | Moonflower Isle | A flower on a violet shore |
| 300 and every 60 sparks after | Numbered islands | Variations on the nine landscapes beyond campus |


As the circle approaches each crossing, details appear in the newest world, from flowers and bunting to floating lanterns. Earlier destinations stay open. After Moonflower Isle, a stable number picks a landscape and varies details such as the coastline, tree positions or skyline. There is no final level. These later worlds reuse the illustrated settings.

</details>

## Quick start

Use Node.js 24 and npm. From the root of this repository, run the following commands.

```sh
npm ci
npm run dev:web
```

Open [localhost:8081](http://localhost:8081). The API runs on port 8787 and creates a local SQLite database on first use. To test two accounts, open a private browser window for the second one.

For a phone, stop the web development server and run `npm run dev`. Scan the QR code with an Expo SDK 58 compatible client on the same trusted network. See [local development](docs/local-development.md) for emulators, network setup and troubleshooting.

### What runs where

| Part | Purpose |
| --- | --- |
| [Standalone teaser](index.html) | Open the file directly for the three-screen tour. It has no signup form and stores no waitlist entries. |
| [React Native app](App.tsx) | Expo builds the Android, iOS and web clients. The [hosted web app](https://campuspal-10t1.onrender.com/) runs the exported web client. |
| [API](server/index.mjs) | The Node.js server serves the web export, checks circle membership and records activity. [Storage](server/storage.mjs) uses SQLite locally or PostgreSQL when configured. |
| [Worlds](src/journey.ts) | Shared rules calculate destinations. [The atlas](src/Atlas.tsx) previews each destination. [The map](src/Map.tsx) displays people and places. [The trail](src/world/Trail.tsx) handles travel and the passport. |
| [Character artwork](src/Pal.tsx) | The map, shop, chats and profiles share a portrait component. [Accessories](src/Wearables.tsx) and [badges](src/Badge.tsx) use the same vector artwork in previews and on the character. |
| [Icon configuration](app.json) | Android combines a [transparent foreground](assets/adaptive-foreground.png) with a solid background. The [themed layer](assets/adaptive-monochrome.png) supplies the silhouette. The [startup screen](plugins/withLauncherSplash.js) reuses the launcher art. |

### Verify a change

```sh
npx playwright install chromium
npm run verify
```

This checks formatting and TypeScript, runs the Node tests with SQLite and embedded PostgreSQL, exports all three clients and exercises the web app against an isolated API. The screenshots use test accounts and simulated GPS. Test GPS, haptics and launcher behaviour on a physical phone before wider distribution.

To check motion, run `MEASURE_MOTION=1 npm run test:ui`. The browser test samples frame intervals in Koi Garden and on a map with eight members. Compare runs on the same machine. For Android, profile the release build on a phone. Try each accessory with reduced motion on and off. The preview uses a native spring for the nod and skips it when motion is reduced. Only larger portraits blink, keeping small map markers still.

Changing an installed launcher icon requires a new native build. Keep the signing key private, increase the Android version code and check that the new APK installs over the previous release. See [hosting and native builds](docs/deployment.md) and [contributing](CONTRIBUTING.md).

## Privacy and release status

- Circle members can see game results and best shots. Joining World allows all signed-in players to see your display name, avatar, scores and replays. Leave World at any time from Ranks.

- Circle members see shared discoveries. An active focus timer and the selected home colour belong to the account. Deletion removes personal progress. The circle keeps the aggregate sparks until its last member leaves.
- The route stays in memory on the recording phone. The server stores completed walk summaries. Distance checks use elapsed time and speed limits. They cannot verify physical proximity or concentration.
- Messages and photos are available to participants. Chat does not provide end-to-end encryption. Optional invitation coordinates expire with the meetup.
- This repository includes a [Dockerfile](Dockerfile) and [EAS profiles](eas.json). Review the [deployment and release checks](docs/deployment.md) before distribution. Push alerts require [provider configuration](docs/deployment.md#circle-notifications) and opt-in on each device. Institutional verification and password recovery are outside this build.

## Design credit

[Designer_Elo’s interaction study](https://x.com/Designer_Elo/status/2134952866984894897) inspired the visual direction. CampusPal’s eight characters, accessories and achievement badges are drawn in code with `react-native-svg`. Campus Green and the walkable trails use layered vector illustrations. The perspective is 2.5D. The launcher uses separate image assets.
