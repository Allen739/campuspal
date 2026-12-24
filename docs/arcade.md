# Island deliveries in CampusPal 1.2

## Play with a friend

Sign in to your CampusPal account or create a circle. Send your friend the private invitation code from your profile. Two players in different circles can compete by opting into **Ranks → World**. Joining the world board exposes your display name, avatar, current accessories, scores and best replays to signed-in players. Leave from the same control. Your circle always sees your game results.

On **Play**, drag anywhere on the water in the direction of travel, then release. Launch straight up for the first delivery. Aim up and left for the second, banking off the shore. Lily pads change your direction. Story mode has unlimited retries and a light bulb to reveal the route. **Postcards** lets you replay completed routes and reread the story. **Awards** shows nine game achievements with a shortcut to the original collection.

Collect all three envelopes in one shot. Every delivery scores 600 plus up to 100 per envelope for accuracy and 300 for the star. The maximum is 1,200 per route and 14,400 across the story. In **Daily Cup**, everyone receives the same seven routes on a given UTC date. Three consecutive starred deliveries restore one lost heart. A run ends at zero hearts or seven wins. Each successful delivery saves the run so far. Your best run of the day counts.

## Rankings and replays

- **Circle** uses CampusPal’s existing change notifications. **World** shows the first 50 players plus your own row. The open world board checks for changes every 20 seconds while active. Tap refresh to update immediately.
- **Story** sums personal bests. **Today**, **7 days**, **30 days** and **Year** sum best daily cups over the last 1, 7, 30 and 365 UTC dates. These periods include today. Tied players share a place. The point gap includes the point needed to move ahead.
- Tap a name to watch their saved story runs and today’s best cup shots. **Race** overlays a ghost on a story route you have unlocked. Match or beat their score with your own launch. Ghost runs are asynchronous.
- Tap the footprints icon in **Ranks** for the original walking leaderboard. Walking records, circle sparks and purchases stay separate from game points.

## Local verification

Use Node 24 and npm. Run commands from the repository root. No production credentials are required. Start with a fresh development database for manual play.

```sh
npm ci
npm run typecheck
npm test
npx expo export --platform web --max-workers 2
npx playwright install chromium
node tests/arcade.cjs
node tests/mobile.cjs
```

The browser tests start their own HTTP servers with in-memory storage. Set `CHROMIUM_PATH` to use an existing browser and `CAPTURE_DIR` to save screen captures. For manual play, run `npm run web` and open the printed local URL. Test two accounts in separate browser profiles.

## Service design

The authenticated `POST /api/arcade` endpoint accepts progress, story, cup, visibility, board and replay operations. Play requires a connection. Failed saves have an explicit retry. The client sends angles in tenths of a degree. The server uses the shared simulation in `src/arcade/game.ts` and the authenticated account to calculate points. It rejects invalid paths, locked story routes, expired cup dates and shots after the end of a run. Only better results replace bests. These checks cannot prove a human made a shot or detect omitted misses in a fabricated client.

The existing server applies the additive schema in `server/arcade.sql` at startup. Game data occupies one profile row per participant and at most one cup row per player per UTC date. Account deletion removes both. Keep existing course geometry stable or migrate stored angles before changing it. The production Docker image includes the same simulation as the client. No additional worker, database, push provider or keep-awake service is needed. The shared service can sleep or hit free usage limits.
