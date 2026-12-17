# MobilitetTilKontorkroppen

Personal app for Kristian only. Read README.md first, and `C:\Users\kmia\Documents\Kristian\DEV-SETUP.md`.

- Scope: login (`demo`/`demo`, on the phone), list of exercises, each clip on repeat for 5 minutes, Chromecast. Nothing else.
- Same stack as Talewalk (Expo SDK 58, EAS, TestFlight). iOS only.
- Videos are public static files in the Vercel project `mobilitet-videos` (folder `video-host/`). The recordings in `videos/` are in git; `video-host/public/` is generated.
- `src/lib/clips.generated.ts` is written by `npm run videos`; never edit it by hand.
- Do not strip `NSLocalNetworkUsageDescription`/`NSBonjourServices` (unlike Talewalk): Chromecast discovery needs them.
- Own git repo: check `git rev-parse --show-toplevel` before committing.
- Code, commits and README in English; replies to Kristian in plain Danish. What only Kristian can do goes in `KRISTIAN-TODO.md`.
