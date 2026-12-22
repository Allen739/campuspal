<p align="center">
  <img src="docs/screenshots/cover.jpg" width="100%" alt="CampusPal. Walk, focus and discover new worlds with your circle.">
</p>

<p align="center">
  <strong><a href="https://github.com/Allen739/campuspal/releases/download/v1.0.1-beta.2/CampusPal-1.0.1-arm64.apk">Download the Android beta</a></strong> ·
  <a href="https://campuspal-10t1.onrender.com/">Open the web app</a> ·
  <a href="#quick-start">Run locally</a> ·
  <a href="docs/deployment.md">Deploy</a>
</p>

# CampusPal

CampusPal turns walks and study breaks into a shared adventure for a private circle of up to 32 people. Walk to class or finish a focus timer and your circle earns sparks. The first spark takes everyone from Campus Green to Baobab Bay. Two more open Koi Garden.

Everyone unlocks the same islands, even when friends are on different schedules. Each person chooses where to explore, how to decorate their cottage and when to meet up.

## Android beta 2 · 1.0.1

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

### Install or update

1. On an **ARM64 phone running Android 7 or later**, sign in to GitHub with repository access and open [Beta 2](https://github.com/Allen739/campuspal/releases/tag/v1.0.1-beta.2). Choose **CampusPal-1.0.1-arm64.apk** under **Assets**. Invited testers without repository access can get the signed APK from their organizer.
2. Open the APK. If you installed Beta 1, choose **Update**. Keep the existing installation in place. This build uses the same package and signing key.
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

Unused metres carry over to your next walk. A focus timer can finish while your phone is locked. Return to collect the reward. Ending the session early discards it. You can walk or focus on one account at a time.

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
| [Standalone teaser](index.html) | Open the file directly for an offline tour. It has no signup form and stores no waitlist entries. |
| [React Native app](App.tsx) | Expo builds the Android, iOS and web clients. The [hosted web app](https://campuspal-10t1.onrender.com/) runs the exported web client. |
| [API](server/index.mjs) | The Node.js server serves the web export, checks circle membership and records activity. [Storage](server/storage.mjs) uses SQLite locally or PostgreSQL when configured. |
| [Worlds](src/journey.ts) | Shared rules calculate destinations. [The atlas](src/Atlas.tsx) previews islands and [the map](src/Map.tsx) displays people and places. |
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

- Circle members see shared discoveries. An active focus timer and the selected home colour belong to the account. Deletion removes personal progress. The circle keeps the aggregate sparks until its last member leaves.
- The route stays in memory on the recording phone. The server stores completed walk summaries. Distance checks use elapsed time and speed limits. They cannot verify physical proximity or concentration.
- Messages and photos are available to participants. Chat does not provide end-to-end encryption. Optional invitation coordinates expire with the meetup.
- This repository includes a [Dockerfile](Dockerfile) and [EAS profiles](eas.json). Review the [deployment and release checks](docs/deployment.md) before distribution. Push notifications, institutional verification and password recovery are outside this build.

## Design credit

[Designer_Elo’s interaction study](https://x.com/Designer_Elo/status/2134952866984894897) inspired the visual direction. CampusPal’s eight characters, accessories and achievement badges are drawn in code with `react-native-svg`. The illustrated campus backgrounds and launcher artwork use separate image assets.
