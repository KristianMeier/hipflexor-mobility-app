// Prepares the recordings in videos/ for the web and writes the app's clip list.
//
//   npm run videos
//
// 1. Takes every .mp4/.mov in videos/, sorted by the number in its name (1.mp4, 2.mp4, ... 10.mp4).
// 2. Writes video-host/public/videos/01.mp4, 02.mp4, ... with the index at the front of the file
//    ("faststart"), so playback starts before the whole file is downloaded. Audio and picture are
//    copied as they are (no quality loss); a .mov or a non-H.264 file is re-encoded to H.264/AAC.
// 3. Reads each clip's length and writes src/lib/clips.generated.ts.
// Then deploy the host: `cd video-host && vercel.cmd --prod --yes`.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const src = join(root, 'videos');
const out = join(root, 'video-host', 'public', 'videos');

const files = readdirSync(src)
  .filter((f) => /\.(mp4|mov|m4v)$/i.test(f))
  .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0) || a.localeCompare(b));
if (files.length === 0) throw new Error(`No videos in ${src}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const probe = (file, entries) =>
  execFileSync('ffprobe', ['-v', 'error', ...entries, '-of', 'default=nw=1:nk=1', file], {
    encoding: 'utf8',
  }).trim();

const clips = files.map((file, i) => {
  const input = join(src, file);
  const name = `${String(i + 1).padStart(2, '0')}.mp4`;
  const codec = probe(input, ['-select_streams', 'v:0', '-show_entries', 'stream=codec_name']);
  const copy = codec === 'h264' && /\.mp4$/i.test(file);
  const codecArgs = copy
    ? ['-c', 'copy']
    : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k'];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', input, ...codecArgs, '-movflags', '+faststart', join(out, name)]);
  const duration = Number(probe(join(out, name), ['-show_entries', 'format=duration']));
  console.log(`${file} -> ${name} (${duration.toFixed(1)} s${copy ? '' : ', re-encoded'})`);
  return { file: name, duration: Math.round(duration * 1000) / 1000 };
});

writeFileSync(
  join(root, 'src', 'lib', 'clips.generated.ts'),
  `// Written by scripts/prepare-videos.mjs. Do not edit by hand: run \`npm run videos\`.\n` +
    `export const CLIP_FILES: { file: string; duration: number }[] = ${JSON.stringify(clips, null, 2)};\n`,
);
console.log(`\n${clips.length} clips ready in video-host/public/videos`);
