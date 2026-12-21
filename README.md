<p align="center">
  <img src="docs/screenshots/cover.jpg" width="100%" alt="CampusPal · Walk, focus and discover new worlds with your circle">
</p>

<p align="center">
  React Native · Expo SDK 58 · TypeScript · Node.js 24 · SQLite · PostgreSQL
</p>

<p align="center">
  <a href="#android-beta">Android beta</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-atlas">Worlds</a> ·
  <a href="docs/local-development.md">Local development</a> ·
  <a href="docs/deployment.md">Deployment</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

A little boat is waiting on the lake at **Campus Green**. One spark takes your circle to **Baobab Bay**. You can earn it in 15 seconds. Later, a friend walks to class and another settles down to study. By the time you come back, the circle might have opened **Koi Garden**.

CampusPal gives a private group of up to 32 people a shared illustrated world. You can start on your own. Discoveries belong to everyone and each person chooses where to visit. You can spend kilometres on glasses, send gifts and take days off without losing a single island.

<p align="center">
  <img src="docs/screenshots/welcome.png" width="30%" alt="CampusPal by night">
  <img src="docs/screenshots/voyage.gif" width="30%" alt="From a short focus session to collecting a spark, opening the postcard and visiting Baobab Bay">
  <img src="docs/screenshots/garden.png" width="30%" alt="A visit to Koi Garden">
</p>

<p align="center"><em>The first crossing, recorded in the app with the countdown shortened for playback.</em></p>

## Android beta

Install the signed ARM64 APK shared by your organizer. If the app asks for a server, paste the organizer’s HTTPS Render address. Then choose **Create a circle** or **Join with a code**. The server address connects everyone to the same installation. The private code selects your group.

The first request can take a minute when the free service has been idle. For hosting, signing and phone testing, see the [beta guide](docs/deployment.md#private-android-beta).

## Quick start

Use **Node.js 24** and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open the QR code in an Expo SDK 58 compatible client on the same trusted Wi-Fi. This starts Metro on port 8081 and the local API on 8787. SQLite initializes automatically.

For a browser, run `npm run dev:web` and open [localhost:8081](http://localhost:8081). Use a private window for a second account. See [local development](docs/local-development.md) for phone networking, emulators and troubleshooting.

## The first crossing

<p align="center">
  <img src="docs/screenshots/focus.png" width="30%" alt="Choose a quick breather or a longer focus timer">
  <img src="docs/screenshots/reward.png" width="30%" alt="An unlock postcard with the new island and a button to visit it">
  <img src="docs/screenshots/bay.png" width="30%" alt="The harbour, cottage and lighthouse of Baobab Bay">
</p>

1. **Create a circle** and choose your character. A friend can join with the code in your profile.
2. Tap **Focus** and start the 15-second breather. Follow your pal as the rings expand and settle. Collect the spark and tap **Visit Baobab Bay**.
3. Tap the **paintbrush** to choose a cottage colour. Drag to explore, zoom in or switch to night. Tap the **wind** icon to start another focus session.
4. Open the **world name** on the map. Tap a locked destination for a preview. Two more sparks open Koi Garden, so a five-minute focus session or 200 m of walking will take you there.

Focus works without GPS. Once a timer starts, you can put your phone away and return later to collect. The server checks the deadline and accepts one claim. Ending early discards that session. A walk and a focus timer cannot run together on the same account.

## The atlas

<p align="center">
  <img src="docs/screenshots/atlas.png" width="30%" alt="World atlas showing progress and previews">
  <img src="docs/screenshots/city.png" width="30%" alt="The train passing through Neon Crossing at night">
  <img src="docs/screenshots/beyond.png" width="30%" alt="A numbered island beyond the named worlds">
</p>

| Your circle reaches | Destination | Look for |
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

**How sparks add up** · Every 100 m recorded by a member adds one spark. Leftover metres carry over to their next walk. The one-time breather gives one spark. Focus sessions of 5, 15 and 25 minutes give 2, 6 and 10 sparks. No streak is required.

As the circle approaches each crossing, details appear in the newest world, from flowers and bunting to floating lanterns. Earlier destinations stay open. After Moonflower Isle, a stable number picks a landscape and varies details such as the coastline, tree positions or skyline. There is no final level. These later worlds reuse the illustrated settings.

## A real break with friends

<p align="center">
  <img src="docs/screenshots/leaderboard.png" width="30%" alt="Weekly distance rankings and character podiums">
  <img src="docs/screenshots/badges.png" width="30%" alt="A collectible walking badge">
  <img src="docs/screenshots/shop.png" width="30%" alt="Try on accessories in the shop">
</p>

- **Meet up.** Tap your availability pill to choose a spot, an activity and a time window. A pin represents a chosen campus spot in every world. The illustration is a social map. For directions, add a landmark or share an optional precise pin privately in a walk invitation.
- **Walk together.** Accept an invitation in Chats and start recording on each phone. Keep CampusPal open for foreground GPS. Each member earns their own distance. A 1 km walk gives 10 sparks to the circle and 1 km to spend in the shop.
- **Make your pal yours.** Wear a badge, try an accessory or send a friend a gift. The leaderboard uses distance walked, so shopping never reduces your rank.

<p align="center">
  <a href="docs/screenshots/map.png">Campus by day</a> ·
  <a href="docs/screenshots/night.png">Campus at night</a> ·
  <a href="docs/screenshots/gift.png">Gifting</a> ·
  <a href="docs/screenshots/week.png">Weekly recap</a>
</p>

## How it works

| Area | Implementation |
| --- | --- |
| Progression | [Journey rules](src/journey.ts) calculate thresholds and destinations from the total in constant space. [World storage](server/worlds.sql) imports existing walks once. |
| Worlds | [Island](src/Island.tsx) and [Districts](src/Districts.tsx) draw the scenery in SVG. [Map](src/Map.tsx) layers the avatars, camera and controls. [Atlas](src/Atlas.tsx) handles previews, travel, paint and timers. |
| Motion | [Motion](src/Motion.tsx) shares a clock across map markers. Static scenery is memoized. Ambient loops pause behind sheets and in the background. System reduced motion keeps controls and destinations usable. |
| Activity | [Walk](src/Walk.tsx) manages local tracking. [Shared rules](src/model.ts) filter location samples and calculate the weekly recap. |
| Sync | [App](App.tsx) listens for circle updates in the foreground. [API](server/index.mjs) checks membership, awards sparks and saves totals transactionally. [Storage](server/storage.mjs) supports local SQLite and hosted PostgreSQL. |

The atlas renders five rows at a time. The app constructs the current landscape and, when requested, a preview. The database keeps a circle total and one explorer row per member. Unlocking another island requires no new map download or stored island history.

## Run the checks

```sh
npx playwright install chromium
npm run verify
```

Verification checks formatting and types, runs Node tests including SQLite migration and embedded PostgreSQL, exports Android, iOS and web, and exercises the browser app against an isolated API. The screenshots here come from that flow with test accounts and simulated GPS. A fresh installation starts empty.

For a motion sample and screenshots in a POSIX shell, run `MEASURE_MOTION=1 CAPTURE_DIR=screenshots npm run test:ui`. The optional sample counts animation frame callbacks over three seconds in Koi Garden. Use release builds on physical phones to assess device frame pacing, battery use, haptics and GPS.

## Privacy and release status

- Circle members see shared discoveries. An active focus timer and the selected home colour belong to the account. Deletion removes personal progress. The circle keeps the aggregate sparks until its last member leaves.
- The route stays in memory on the recording phone. The server stores completed walk summaries. Distance checks use elapsed time and speed limits. They cannot verify physical proximity or concentration.
- Messages and photos are available to participants. Chat does not provide end-to-end encryption. Optional invitation coordinates expire with the meetup.
- This repository includes a [Dockerfile](Dockerfile) and [EAS profiles](eas.json). Review the [deployment and release checks](docs/deployment.md) before distribution. Push notifications, institutional verification and password recovery are outside this build.

## Design credit

[Designer_Elo’s interaction study](https://x.com/Designer_Elo/status/2134952866984894897) inspired the visual direction. Some friend and badge stickers were extracted from the supplied recording. The campus illustrations, main character, storefront and controls were built separately. The source recording and its chat photos are excluded. Confirm artwork rights or replace the reference-derived stickers before public distribution.
