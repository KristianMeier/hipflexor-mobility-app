# MobilitetTilKontorkroppen

A personal iPhone app with 9 mobility exercises. Tapping an exercise plays its clip on repeat
until 5 minutes have passed. The only feature beyond that is Chromecast. Login: `demo` / `demo`
(checked on the phone; there is no backend).

| | |
|---|---|
| App | Expo SDK 58, Expo Router, expo-video, react-native-google-cast (Default Media Receiver `CC1AD845`) |
| Videos | Static MP4 files on Vercel: https://mobilitet-videos.vercel.app/videos/01.mp4 … 09.mp4 |
| Build | EAS (cloud), TestFlight. Same setup as Talewalk. |

## How the 5 minutes work

- **On the phone**: `player.loop = true`, and a clock that only runs while the video plays stops it at 5:00.
- **On a Chromecast**: the app sends a queue with the clip back to back, the last run cut with
  `playbackDuration` so the queue lasts exactly the time that is left. The Chromecast stops on its own,
  also when the phone is locked. The player screen also sends `stop` at 5:00.
- Connecting or disconnecting mid-session keeps the time already done.

## Videos

1. Put the recordings in `videos/` (they are in git), named so they sort: `1.mp4`, `2.mp4`, … (a number first).
2. `npm run videos` writes `video-host/public/videos/NN.mp4` (lossless remux with faststart; non-H.264 files are re-encoded)
   and `src/lib/clips.generated.ts` with each clip's length.
3. `cd video-host && vercel.cmd --prod --yes` publishes them.
4. A new app build is needed only if the number of clips or their lengths changed.

## Commands

```
npm ci
npm run check            # typecheck, tests, iOS bundle
npx.cmd eas-cli@latest build -p ios --profile production --auto-submit
```

Chromecast needs a native build; it does not work in Expo Go.
