# CampusPal

Meet a friend between classes, decide where to start and turn a walk into badges and new looks. CampusPal is a React Native and Expo app for private student circles. The Node.js server stores each circle in SQLite. A new installation starts empty.

## Try it with a friend

Use Node.js 24.3 or newer in the Node 24 line and npm. From the repository root run

```sh
npm ci
npm run dev
```

This starts the API on port 8787 and Expo on port 8081. Keep both devices and the computer on the same trusted Wi-Fi network. Open the Expo QR code on each phone with an SDK 58 compatible client. Allow the computer to accept local connections on those ports. Use temporary credentials during development because local HTTP traffic is unencrypted.

For a browser session, run `npm run web` separately with port 8787 free. Open [localhost](http://localhost:8787) in a normal and a private window. The server hosts the web build and API together. Browser location requires localhost or HTTPS.

1. Create a circle, choose a face and tap **You** to share the invite code. Ask the other person to choose **Join with a code**.
2. Tap **I’m busy** and pick a meeting spot. It is visible to the circle for one hour or until you stop sharing. The illustrated map shows selected spots, not GPS coordinates. Tap a friend to chat or tap a stacked pin to see everyone there.
3. In **Chats**, send a message, a photo or an avatar wave. The pin button sends a walk invitation. The recipient can accept it within two hours. Each person can then tap **Walk together** and start recording on their own phone within two hours of acceptance.
4. Walk outdoors with location permission and the app in the foreground. Keep the screen awake. Tap the footprints on the map to reopen the recorder. Finish after 10 m or discard the walk. Solo walks count too.
5. Swipe **Leaderboard** to compare the last 7, 30 or 365 days. Tap the chart for history. Open **Badges** to browse, wear or send earned stickers. In **Shop**, try an accessory, then spend recorded distance. Purchases never reduce leaderboard totals.

## Run and verify

| Command | Purpose |
| --- | --- |
| `npm run server` | Start the API and serve an existing web build |
| `npm test` | Check location filtering, circle isolation, messages, walk invitations, balance, account deletion and persistence |
| `npm run check` | Run TypeScript, server tests and production bundle exports for Android, iOS and web |
| `npx playwright install chromium` | Install the browser for the interface test |
| `npm run test:ui` | Build web and exercise two independent sessions against a temporary in-memory server |

The UI test uses simulated movement, a controlled clock and test-only accounts. It checks photo upload, an accepted invitation, a completed walk, ranking, badge sharing and a purchase. Set `CHROMIUM_PATH` to use a local Chromium executable.

## Host the API and web client

The API requires a single writable persistent directory and a single server process. It uses Node’s built-in SQLite support. Start with `npm run web` or use the container.

```sh
docker build -t campuspal .
docker run --name campuspal -p 127.0.0.1:8787:8787 -v campuspal-data:/app/data campuspal
```

Serve port 8787 behind HTTPS. Keep the data volume private and back it up with a SQLite-aware backup. The database includes messages and photos. The client fetches up to 100 recent messages per conversation and refreshes every three seconds in the foreground. Native sessions use SecureStore and web sessions use local storage. Sessions expire after 30 days. Sign out to invalidate a session. Deleting an account removes its conversations from both sides.

For a separate native build, set `EXPO_PUBLIC_API_URL` to the HTTPS server origin without a trailing slash or `/api` in the build environment. Expo development sessions otherwise use the Metro host on port 8787. Configure the API address before building a standalone app. Link your own EAS project, check the identifiers in `app.json` and use `npx eas-cli build -p android --profile preview` to build an installable APK. The production profile is for signed store builds.

## Scope

- Each account belongs to one invite-only circle of up to 32 people. There is no university identity verification, password recovery or push notification service. Treat invite codes as private.
- GPS points stay in memory on the device. Distance is accumulated locally. The server checks elapsed time and walking speed limits, but distances are self-reported. Shared walks use accepted invitations and do not verify physical proximity.
- Chat is access-controlled and stored on the server without end-to-end encryption. The shop uses walking distance only. There is no billing.
- Before public distribution, review privacy and moderation needs, arrange hosting, test on physical devices and confirm rights to the artwork.

## Design credit

The visual reference is [Designer_Elo’s interaction study](https://x.com/Designer_Elo/status/2134952866984894897). Friend and badge stickers were isolated from the supplied recording. The illustrated campus, main character, storefront and controls are drawn or implemented separately. The source recording and its chat photos are excluded.
