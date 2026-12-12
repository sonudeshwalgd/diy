# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Versioning

Bump the version in `app.json` for every push.

# Disabled items snapshot

- `data/disabledItemsSnapshot.ts` is generated from the backend (`/restaurants`,
  then each restaurant's `/items/disabled` and `/items/hidden`).
- Regenerate it before every deploy with `npm run sync:disabled`. The
  `npm run build:web` command runs this first, so use it as the deploy build
  command.
- If the snapshot fetch fails during a deploy, the script keeps the previously
  committed snapshot instead of failing the build.
- At runtime the app seeds availability from the snapshot immediately, then
  overlays the AsyncStorage cache and finally the live API responses. While the
  live calls are in flight (or if they fail), the snapshot/cache keeps items
  disabled without waiting for the network.

# Restaurant staff routes

- Kitchen order list: `/orders/:slug`
- Item availability: `/items/disabled/:slug`
- Flowers uses the `flowers` slug. Its staff key is configured in `diy_be` via
  `RESTAURANT_FLOWERS_STAFF_KEYS` / `RESTAURANT_FLOWERS_STAFF_KEY` (default
  `flw02`) and provisioned with `npm run setup:flowers`.
