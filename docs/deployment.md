# Hosting and native builds

[CampusPal](../README.md) · [Local development](local-development.md)

The simplest setup runs **one Node 24 process** serving the API and the exported web app on the same origin. Mobile clients point to this origin. SQLite needs persistent local storage. Circle update listeners and rate limits live in process memory, so additional replicas would require shared coordination.

## Private Android beta

1. Create a **Free** Neon PostgreSQL project and a **Free** Render web service in the same region. Use a workspace with paid usage blocked. Check account limits before each build. An exhausted free quota can interrupt service.
2. Grant Render access to this repository through Git Deployment Credentials. Select `main`, the root [Dockerfile](../Dockerfile), one instance, manual deploys and `/health`. [render.yaml](../render.yaml) records the equivalent Blueprint settings.
3. Set `DATABASE_URL` in Render with the private Neon connection string. Leave TLS enabled. Never include this string in Expo, the APK, a screenshot or the repository.
4. Verify `https://<service>.onrender.com/health` and sign in on two clients. Check a shared spark and a world visit. The free web service can sleep. Persistent data lives in PostgreSQL.
5. Share only the signed APK and public HTTPS origin with invited testers. The organizer creates a circle and shares its code privately. Use distinct accounts on each device.

A standalone release built without `EXPO_PUBLIC_API_URL` asks for an HTTPS Render origin. It checks the CampusPal health response before saving the address in SecureStore. Verify the domain with the organizer before entering credentials. An APK built with a fixed origin skips this step. Development builds continue to use Metro host discovery.

The private beta targets ARM64 Android phones running Android 7 or newer. No Expo Go installation is needed. Keep the signing key private and use it again for in-place updates. A different signing key requires uninstalling the previous build. Finish any active walk first.

## Start the service

From a checkout with Node 24 and npm, run `npm ci` then `npm run web`. The command builds the web client into `dist/` and serves it on port 8787. On later starts, `npm run server` serves the existing export. Set `PORT` before launching to change the standalone server port.

For Docker, run the following from the repository root.

```sh
docker build -t campuspal .
docker run -d --name campuspal --restart unless-stopped -p 127.0.0.1:8787:8787 -v campuspal-data:/app/data campuspal
curl -fsS http://127.0.0.1:8787/health
```

The health endpoint checks SQLite and returns `{"ok":true,"service":"campuspal","version":1}`. The container runs as the Node user. Ensure any bind mount is writable by that user. Keep the data volume when replacing a container.

## Upgrade a circle

With no deployment variables, the server uses SQLite. On Render or when `DATABASE_URL` is set, it uses PostgreSQL. A Render instance needs the database URL. The hosted health check reports process availability and avoids connecting to the database. Check an authenticated state request against a test account after deployment.

Back up the database and rehearse the upgrade on a copy. Both drivers run [worlds.sql](../server/worlds.sql) at startup. This imports each existing member’s recorded metres once and credits one spark for every complete 100 m per member. A later restart preserves the stored circle total, including contributions from former members.

Deploy the API and bundled web client together. The native app needs the updated API before it can read journey state. The container includes the shared model and journey files. Verify a focus claim from a second session and restart the server to confirm the world selection persists.

## Configure the public origin

- Put the service behind HTTPS and keep the database directory outside the served `dist/` directory. Use one origin for the web client and `/api/`.
- Forward the Authorization header, allow POST bodies up to the application limit of 1,500,000 bytes and disable caching for API traffic. Avoid logging request bodies or tokens.
- Allow the server to hold a `POST /api/changes` request for ten seconds. The client allows eighteen seconds for the update request and up to ninety seconds for sign-in, registration and initial sync while a free service wakes up.
- Sign-up and login limits use the immediate peer IP. A reverse proxy can make clients share one quota. Review throttling before opening registration to larger groups.
- Back up `data/campus.sqlite` using SQLite-aware backups, or stop the service and copy the entire data directory. Rehearse restoring a backup in isolation. Startup applies additive schema changes. Take a backup before upgrades and pair a rollback with a compatible database.

## Data lifecycle

| Data | Behaviour |
| --- | --- |
| Session | Native tokens use SecureStore. Browser tokens use local storage. Server sessions expire after 30 days. Sign-out revokes the current token. |
| Availability | A chosen spot and activity are visible to the circle until the window ends or the user stops sharing. |
| Invitations | A recipient has two hours to accept. Acceptance opens a two-hour window to start together. A precise pin is optional. The server clears ended or expired pins on the next state snapshot. Notes remain in chat. |
| Walks | Recorded distance and pause state are checkpointed locally. The trail is held in memory. Completed walks store summaries including elapsed active time, local date and optional walking partner. |
| Focus and worlds | Each member has a selected island, home colour, distance total, focus earnings and one optional start time and duration. An unclaimed timer survives a restart. Circle sparks stay after individual deletion. Deleting the last account removes the voyage. |
| Messages | The client receives up to 100 recent messages per conversation and retrieves photos separately. The limit controls the response size, not retention. |
| Account deletion | Deleting an account removes its conversations for both participants, its walks, sessions and owned items. Other members keep their own histories. Backups need a separate retention policy. |

## Native builds

1. Verify the HTTPS origin and health response from a phone outside the development network.
2. Set `EXPO_PUBLIC_API_URL` in the **native build environment** to the server origin, for example `https://campus.example.org`. Omit `/api`. The value is bundled into the client and must be public.
3. Review the bundle identifiers, permissions and icon in [app.json](../app.json). Connect the project to the intended Expo account and configure signing credentials.
4. For a signed Android preview APK, use the `preview` profile in [eas.json](../eas.json) with `npx eas-cli build -p android --profile preview`. Cloud builds use the configured Expo account. Use the production profile when preparing store builds.

## Release checks

- Run `npm run verify` from a clean installation. Test the deployed API, backups and restart recovery.
- On a physical Android phone and iPhone, test denied location access, a short outdoor walk, weak GPS, pause and resume, backgrounding, and recovery after connection loss.
- Use two accounts to check invitation expiry, optional directions, private photo delivery, gifts, sign-out and deletion. Test large text and reduced motion.
- Resolve artwork rights, moderation and abuse reporting, account recovery, privacy disclosures and retention before broader distribution. The current design assumes a small group of trusted invitees.

## From Beta 2 to over-the-air updates

The published 1.0.1 APK predates the updates and notification modules. A Git push cannot add native modules to that binary. Install one new signed build using the existing Android application ID and signing key. Version 1.1.0 uses version code 3. Confirm it is higher than every previously distributed code. Back up the signing key privately.

1. Back up the hosted database. Deploy the new server before the mobile build. Check two test accounts against the deployed origin. Startup creates the trails, milestones, postcards, devices and deliveries tables. A trail belongs to one member and world. Virtual movement never earns walking distance.
2. In Expo, create or identify the CampusPal project in the intended account. Set its public UUID as `EXPO_PUBLIC_PROJECT_ID` locally and in the matching Expo preview and production environments. Set `EXPO_PUBLIC_API_URL` to the correct HTTPS API origin for each. Keep these values consistent between builds and updates. [app.config.js](../app.config.js) uses the project ID to configure the update URL. Local development without it keeps OTA disabled.
3. Use an EAS preview build, or set `CAMPUSPAL_CHANNEL=preview` for a locally signed native build. Keep the signing key from Beta 2. Import that key when switching to EAS Build. A new key cannot install over the existing APK. Inspect the public Expo config and verify the channel, runtime policy, URL and package identity before signing.
4. In the GitHub repository, set the variable `EXPO_PUBLIC_PROJECT_ID` and the Actions secret `EXPO_TOKEN` for the intended project. A public UUID can appear in app config. The access token stays in CI. Protect the production environment with reviewers.
5. Run **CampusPal Android update** manually on main with **preview**. For automatic preview publishing on main after client, source or artwork changes, set the repository variable `AUTO_PREVIEW=true`. The workflow runs verification first. Changes to server code require a server deployment. No automatic production release is configured.
6. Launch the signed preview online, allow the update to download, then fully close and reopen. Confirm the intended change and check offline startup. Use **production** on the same tested commit only after checking the release. An incompatible fingerprint requires a new binary. To undo a compatible update, republish the previous known-good update to the affected channel from Expo.

See [EAS Update setup](https://docs.expo.dev/eas-update/getting-started/) and [runtime versions](https://docs.expo.dev/eas-update/runtime-versions/).

## Circle notifications

Use a signed build configured for the same Expo project. Follow [Expo push setup](https://docs.expo.dev/push-notifications/push-notifications-setup/) to configure Firebase Cloud Messaging for Android or APNs for iOS. Supply the Android Firebase client file through the build environment as `GOOGLE_SERVICES_JSON` (file path). Keep the FCM service-account key and APNs credentials in the credentials manager.

Set `CAMPUSPAL_PUSH=on` for the API. Set server-only `EXPO_ACCESS_TOKEN` when Expo push security is enabled. Use an always-on process for timely delivery. A sleeping free server cannot drain its queue. On each phone, open the profile and choose **Meetups and gifts**, **Direct messages**, or both. Android 13+ needs notification permission.

- Use two different accounts on signed phones. Background the receiver. Send an invitation, tap the notification and confirm it opens the correct conversation. Accept and verify the sender receives confirmation. Repeat with a gift and a direct message. Verify disabled categories remain silent.
- The server stores per-session tokens and preferences. The provider receives generic lock-screen text and numeric routing IDs. It receives no chat contents, coordinates or photo data. Unsent jobs expire after one hour. Ticket receipts are polled from 15 minutes after acceptance. Transient failures retry with backoff, so duplicate delivery is possible.
- Signing out online removes that session’s registration. Deleting an account removes its subscriptions and pending jobs. Session expiry and invalid-device receipts are checked by the worker. Local sign-out while offline cannot revoke a remote session immediately. Re-enable notification preferences after signing back in.
