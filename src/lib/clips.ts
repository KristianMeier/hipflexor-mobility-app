import type { MediaQueueItem, MediaStreamType } from 'react-native-google-cast';
import { CLIP_FILES } from './clips.generated';

/** Served by the Vercel project in video-host/. Public, because a Chromecast cannot log in. */
export const VIDEO_BASE_URL = 'https://mobilitet-videos.vercel.app/videos';

/** Every exercise repeats until this much time has passed. */
export const SESSION_SECONDS = 5 * 60;

export type Clip = {
  id: number;
  title: string;
  url: string;
  /** Length of one run of the clip, in seconds. */
  duration: number;
};

export const CLIPS: Clip[] = CLIP_FILES.map((c, i) => ({
  id: i + 1,
  title: `Øvelse ${i + 1}`,
  url: `${VIDEO_BASE_URL}/${c.file}`,
  duration: c.duration,
}));

export function getClip(id: number): Clip | undefined {
  return CLIPS.find((c) => c.id === id);
}

/** How many times a clip plays in a session (the last run may be cut short). */
export function repeatCount(duration: number, total = SESSION_SECONDS): number {
  return Math.max(1, Math.ceil(total / duration));
}

/**
 * The Chromecast queue for one session: the clip back to back until `total` seconds, the last
 * run cut with playbackDuration. The Chromecast then stops on its own after 5 minutes, also when
 * the phone is locked. (The player screen also sends stop at 5 minutes, in case a receiver
 * ignores playbackDuration.)
 */
export function castQueue(clip: Clip, total = SESSION_SECONDS): MediaQueueItem[] {
  const n = repeatCount(clip.duration, total);
  const lastLength = total - (n - 1) * clip.duration;
  return Array.from({ length: n }, (_, i) => {
    const item: MediaQueueItem = {
      autoplay: true,
      preloadTime: 5,
      mediaInfo: {
        contentUrl: clip.url,
        contentType: 'video/mp4',
        // MediaStreamType.BUFFERED, written as its value so this file has no native import.
        streamType: 'buffered' as MediaStreamType,
        streamDuration: clip.duration,
        metadata: {
          type: 'generic',
          title: clip.title,
          subtitle: 'Mobilitet til kontorkroppen',
        },
      },
    };
    if (i === n - 1 && lastLength < clip.duration - 0.5) item.playbackDuration = lastLength;
    return item;
  });
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
