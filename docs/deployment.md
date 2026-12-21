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
