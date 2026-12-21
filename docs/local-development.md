# Local development

[CampusPal](../README.md) · [Deployment](deployment.md) · [Contributing](../CONTRIBUTING.md)

One checkout runs the React Native client and the Node API. The first server start creates the SQLite database. You can create an account and a private circle without cloud keys, a database service or an Expo build account.

## 1. Install

Use Git, npm and the latest **Node 24 LTS** patch. The API executes the shared TypeScript model directly and uses Node’s built-in SQLite module. The project pins the Node major in [`.nvmrc`](../.nvmrc).

```sh
git clone https://github.com/Allen739/campuspal.git
cd campuspal
node --version
npm ci
```

The repository is private. Authenticate Git with an account that has access. If you use nvm, run `nvm install` and `nvm use` in the checkout before installing packages. Windows users can run the npm commands in PowerShell.

## 2. Choose one startup command

| Goal | Command | Where to open it |
| --- | --- | --- |
| Browser with Fast Refresh | `npm run dev:web` | [localhost:8081](http://localhost:8081) |
| Expo on a phone, emulator or simulator | `npm run dev` | Use the QR code or Metro shortcuts |
| Browser with an optimized export | `npm run web` | [localhost:8787](http://localhost:8787) after export |
| API only, also serving any existing `dist/` | `npm run server` | [localhost:8787/health](http://localhost:8787/health) |

Each command starts an API on port 8787 by default. Stop the previous command with **Ctrl+C** before switching. The two development commands also run Metro on 8081. Fast Refresh picks up client edits. Restart the command for server or environment changes.

For a quick check, open [the health endpoint](http://127.0.0.1:8787/health). A ready API returns `{"ok":true,"service":"campuspal","version":1}`. From a terminal with curl you can run the following.

```sh
curl -fsS http://127.0.0.1:8787/health
```

### Browser

Start with `npm run dev:web`. It binds the API to loopback and accepts requests from Metro on localhost or 127.0.0.1 at port 8081. Use a normal window and a private window for separate accounts. Browser sessions are scoped to the origin, so switching ports can require signing in again. Use localhost or HTTPS for browser location permission.

The optimized web build calls its own origin. After a client change, rerun `npm run web` to rebuild that version.

### Android phone or iPhone

1. Install an Expo client compatible with SDK 58. Put the computer and phone on the same trusted Wi-Fi. Use disposable development credentials because the LAN setup uses HTTP.
2. Run `npm run dev` and allow inbound connections on TCP 8081 and 8787 on the private network.
3. On the phone, open `http://<computer-LAN-IP>:8787/health` with your computer’s actual Wi-Fi address. Check for the JSON response before debugging the app.
4. Open the Metro QR code in your Expo client. Native development normally infers the API host from Metro. Use the override below if the computer advertises the wrong interface.
5. Grant foreground location when starting a walk. Keep the app visible and use an outdoor route for a device test. If the client rejects cleartext HTTP, use a trusted HTTPS API URL.

### Android emulator and iOS simulator

Start the virtual device first. Run `npm run dev`, then press **a** for Android or **i** for iOS. The iOS simulator requires Xcode on macOS. For the Android Studio emulator, the host computer’s loopback address is reachable at `10.0.2.2`. In the iOS simulator, use `127.0.0.1`. Set a simulated route in the device tools to exercise movement. A static location will record zero distance.

### Override the native API

Create `.env.local` beside `package.json` using [`.env.example`](../.env.example). Set the origin only. The client appends `/api` and the endpoint. Example for Android Studio follows.

```dotenv
EXPO_PUBLIC_API_URL=http://10.0.2.2:8787
```

Restart Expo and reload the app. Use the computer’s LAN IP on physical phones. Remove the override to restore discovery. Expo bundles public environment values into the client, so keep credentials out of this file. The browser uses the local development API or the deployed web origin.

For separate terminals, run `npm run server` in one and `npm start` in another for native work. The standalone server accepts `PORT`. If you change it, update the native override too. The combined development commands use fixed ports.

## 3. Exercise a real circle

1. Create a circle in the first session. Tap **You** and copy the invitation code.
2. In the other session choose **Join with a code**. Use a distinct username. Both accounts should appear in **Chats**.
3. Pick **Café** and **Walk** in availability, then set a duration. Check that the other session shows the person on the map. Choose a different activity and check the icon changes.
4. Send an invitation with a landmark and accept it on the other device. Check the confirmed plan, reaction and reply from both sides.
5. Start a walk on one device. Move at walking pace for at least 10 metres, pause, resume and finish. Open **Leaderboard** and tap the chart icon. Check the distance and change the goal.
6. Restart the API and sign back in. Confirm the same history and messages are present. End availability to hide the map marker.

### Check the worlds

In a new circle, open the world name on the map and preview Neon Crossing. Return to the map, choose **Focus** and start a 15-second breather. Close the sheet, reload, then collect one spark. Visit Baobab Bay, tap the paintbrush and change the cottage colour. Confirm a second member can visit the bay independently. A five-minute timer or 200 more metres opens Koi Garden.

Use `MEASURE_MOTION=1 npm run test:ui` for an optional three-second sample in the garden. The standard browser flow uses reduced motion. The sample temporarily enables motion and verifies that transforms change. Compare frame intervals on the same hardware under similar loads.

The automated interface test covers longer distances and shop purchases with simulated GPS and a controlled clock. Regular development starts with zero balances and no generated friends.

## 4. Run checks

```sh
npm test
npm run check
npx playwright install chromium
npm run verify
```

| Command | Coverage |
| --- | --- |
| `npm run format:check` | Check source formatting without editing files |
| `npm run format` | Apply the repository’s Prettier configuration |
| `npm run typecheck` | Strict TypeScript checks |
| `npm test` | Node tests with isolated SQLite and embedded PostgreSQL databases |
| `npm run check` | Formatting, types, Node tests and all three platform exports |
| `npm run test:ui` | Rebuild web and run the phone-sized Chromium flow |
| `npm run verify` | Run the full check followed by the interface test using the same export |

Run `npx playwright install chromium` once after installation or after a Playwright upgrade. On a Linux machine missing browser libraries, use `npx playwright install --with-deps chromium` with appropriate system privileges. Set `CHROMIUM_PATH` to an existing compatible executable if needed. The browser test starts its own temporary server on a free port. It leaves your development data alone.

To inspect screenshots, use `CAPTURE_DIR=screenshots npm run test:ui` in a POSIX shell. In PowerShell, set `$env:CAPTURE_DIR = "screenshots"` first. Review the generated images before copying selected files to `docs/screenshots/`.

## 5. Manage local data

The SQLite file lives at `data/campus.sqlite`. Messages, photos, accounts and walks persist across restarts. To start fresh while retaining a backup, stop **all** API processes, rename the entire `data` directory to a location outside the checkout, then restart. Keep the database and any WAL and SHM files together. To restore, stop the API and swap back the original directory. Sign out before switching databases or clear the test client’s site data if a session is stale.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Metro opens but sign-in fails | Open the API health URL from the same device. Check the native override and Wi-Fi client isolation. |
| Port already in use | Stop the earlier server. Each combined command starts its own API. Keep Metro on 8081 for browser development. |
| SQLite or TypeScript import fails | Check `node --version` in the same terminal. Switch to Node 24 and rerun `npm ci`. |
| An edit seems ignored | Restart after server changes. For a stale native Metro cache, start the API separately and run `npm start -- --clear`. |
| GPS is stuck at zero | Check foreground permission, move outdoors and keep the screen visible. Stationary jitter, weak fixes, long gaps and excessive speeds are filtered. |
| A walk is active on another device | Resume on the device that started it. Discarding ends the session everywhere. |
| A friend disappeared | Check the circle code, whether their availability expired, and both devices’ clocks. |
