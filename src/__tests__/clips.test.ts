import { castQueue, CLIPS, formatTime, repeatCount, SESSION_SECONDS } from '@/lib/clips';
import { checkCredentials } from '@/lib/auth';

const length = (items: ReturnType<typeof castQueue>, duration: number) =>
  items.reduce((sum, item) => sum + (item.playbackDuration ?? duration), 0);

describe('clips', () => {
  it('has the 9 hosted clips in order', () => {
    expect(CLIPS).toHaveLength(9);
    expect(CLIPS[0]!.url).toBe('https://mobilitet-videos.vercel.app/videos/01.mp4');
    expect(CLIPS[8]!.url).toBe('https://mobilitet-videos.vercel.app/videos/09.mp4');
  });

  it.each(CLIPS)('the Chromecast queue for $title lasts exactly 5 minutes', (clip) => {
    const items = castQueue(clip);
    expect(items).toHaveLength(repeatCount(clip.duration));
    expect(length(items, clip.duration)).toBeCloseTo(SESSION_SECONDS, 0);
    expect(items.every((i) => i.mediaInfo.contentUrl === clip.url)).toBe(true);
  });

  it('sends only the time that is left after playing on the phone', () => {
    const clip = CLIPS[0]!;
    expect(length(castQueue(clip, 100), clip.duration)).toBeCloseTo(100, 0);
  });

  it('formats time', () => {
    expect(formatTime(300)).toBe('5:00');
    expect(formatTime(61)).toBe('1:01');
  });
});

describe('login', () => {
  it('accepts only demo/demo', () => {
    expect(checkCredentials('demo', 'demo')).toBe(true);
    expect(checkCredentials(' Demo ', 'demo')).toBe(true);
    expect(checkCredentials('demo', 'x')).toBe(false);
  });
});
