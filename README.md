<p align="center">
  <img src="assets/icon.png" width="88" alt="CampusPal mascot in a green hat">
</p>

<h1 align="center">CampusPal</h1>

<p align="center">
  <strong>Find a friend between classes. Turn a free half hour into a walk.</strong>
</p>

<p align="center">
  React Native · Expo SDK 58 · TypeScript · Node.js 24 · SQLite
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="docs/local-development.md">Local development</a> ·
  <a href="docs/deployment.md">Deployment</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <img src="docs/screenshots/map.png" width="30%" alt="Daytime campus with friends at the café and library">
  <img src="docs/screenshots/leaderboard.png" width="30%" alt="Weekly walking leaderboard and collectible badges">
  <img src="docs/screenshots/shop.png" width="30%" alt="Accessory stall with a live avatar preview">
</p>

CampusPal is a private social app for small groups of students. Share a break, agree on a meeting place and record a walk together. Every kilometre earns a kilometre to spend in the shop. Your place on the leaderboard depends on what you walked, so you can give a friend a gift without losing your rank.

## Quick start

Use **Node.js 24 LTS** and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the QR code in an Expo SDK 58 compatible client on the same trusted Wi-Fi. This starts Metro on port 8081 and the API on 8787. SQLite initializes automatically. No cloud account or API key is needed for local development.

**Prefer a browser?** Run `npm run dev:web` instead and open [localhost:8081](http://localhost:8081). Try two accounts in a normal window and a private window. The [local development guide](docs/local-development.md) covers installation, phone and emulator networking, test data, troubleshooting and screenshots.

## A break between classes

1. **Find your circle.** Create a circle, tap **You** and share its private code. A friend can choose **Join with a code**. Each circle supports up to 32 people.
2. **Find time together.** Choose a spot, a 15–120 minute window and an activity. Friends can see how much time overlaps for walking, lunch, coffee or studying. The illustrated campus switches between day and night.
3. **Make a plan.** Use a private chat to send an invitation, a landmark or an optional location pin. Confirm, decline or end the plan. Chats support photos, replies, hearts, read receipts and typing indicators.
4. **Walk together.** After accepting, each person starts their own recorder. Keep the app visible. Check pace, pause and resume, then finish after at least 10 m. Solo walks count too.
5. **See your progress.** Compare the last 7, 30 or 365 days. Tap the chart for a personal goal, daily distances, streak and shareable recap.
6. **Make the avatar yours.** Collect nine badges, wear one or send it in a chat. Tap or drag accessories onto your avatar. Preview a gift on a friend before spending your distance.

<p align="center">
  <img src="docs/screenshots/night.png" width="30%" alt="Night map with illuminated paths and a confirmed meetup">
  <img src="docs/screenshots/badges.png" width="30%" alt="First steps badge earned on a shared walk">
  <img src="docs/screenshots/gift.png" width="30%" alt="Bow tie previews and remaining balance before sending a gift">
</p>

<p align="center">
  <a href="docs/screenshots/welcome.png">Welcome screen</a> ·
  <a href="docs/screenshots/week.png">Weekly recap</a>
</p>

The screenshots come from the running web client at phone dimensions. The test suite creates its own accounts and simulates movement. A fresh installation starts empty.

## Run the checks

```sh
npx playwright install chromium
npm run verify
```

This checks formatting and types, runs the Node test suite, exports Android, iOS and web bundles, then exercises the browser client against an isolated API. The [test guide](docs/local-development.md#4-run-checks) lists smaller commands for individual changes. Native bundle export checks compilation. Physical-device testing and signing are separate [release steps](docs/deployment.md#release-checks).

## Inside the repository

| Path | Responsibility |
| --- | --- |
| [App.tsx](App.tsx) | Session lifecycle, navigation, foreground synchronization and recovery |
| [src/](src/) | Mobile screens, reusable controls, motion, location handling and API client |
| [src/model.ts](src/model.ts) | Shared product rules, types, movement filtering and weekly totals |
| [server/](server/) | HTTP endpoints, SQLite migrations, access checks and local startup |
| [tests/](tests/) | Domain, persistence, privacy and multi-session browser tests |
| [docs/](docs/) | Development, deployment and screenshots |

## Privacy and release status

- Map avatars represent **named spots** chosen by members. Sharing a precise pin is a separate action inside a private invitation. The walking trail stays in memory on the recording device.
- The API stores messages and photos in SQLite. Chat access is restricted to participants. Messages do not have end-to-end encryption.
- Availability and chat updates run while the app is open. Walking uses foreground GPS. The service trusts client distance within speed and time limits and does not verify physical proximity.
- This repository runs locally and includes a [Dockerfile](Dockerfile) and [EAS profiles](eas.json). A hosted service, signed builds, push notifications, institutional verification and password recovery are outside the current release.

## Design credit

[Designer_Elo’s interaction study](https://x.com/Designer_Elo/status/2134952866984894897) inspired the visual direction. Some friend and badge stickers were extracted from the supplied recording. The campus illustrations, main character, storefront and controls were built separately. The source recording and its chat photos are excluded. Confirm artwork rights or replace the reference-derived stickers before public distribution.
