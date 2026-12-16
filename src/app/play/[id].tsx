import { Stack, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  CastButton,
  CastState,
  MediaPlayerState,
  MediaRepeatMode,
  useCastDevice,
  useCastState,
  useMediaStatus,
  useRemoteMediaClient,
  useStreamPosition,
} from 'react-native-google-cast';
import { castQueue, formatTime, getClip, SESSION_SECONDS } from '@/lib/clips';
import { colors } from '@/theme';

export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clip = getClip(Number(id));

  if (!clip) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Øvelsen findes ikke.</Text>
      </View>
    );
  }
  return <ClipPlayer key={clip.id} clipId={clip.id} />;
}

function ClipPlayer({ clipId }: { clipId: number }) {
  const clip = getClip(clipId)!;

  // Seconds of the 5 minutes that have been played, on the phone or on the Chromecast.
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const updateElapsed = useCallback((value: number) => {
    const v = Math.min(SESSION_SECONDS, value);
    elapsedRef.current = v;
    setElapsed(v);
  }, []);

  // --- Playback on the phone: the clip on repeat. ---
  const player = useVideoPlayer(clip.url, (p) => {
    p.loop = true;
    p.play();
  });

  // --- Chromecast ---
  const castState = useCastState();
  const client = useRemoteMediaClient();
  const device = useCastDevice();
  const mediaStatus = useMediaStatus();
  const streamPosition = useStreamPosition(0.5);
  const casting = castState === CastState.CONNECTED && client != null;
  // Elapsed seconds when the current Chromecast queue was started; null = nothing loaded.
  const castOffset = useRef<number | null>(null);
  // False from a load until the receiver reports the new queue playing, so the status of an
  // earlier queue (e.g. the finished one before Start forfra) is never read as this one's.
  const castStarted = useRef(false);

  const loadOnCast = useCallback(
    (offset: number) => {
      if (!client) return;
      castOffset.current = offset;
      castStarted.current = false;
      client
        .loadMedia({
          autoplay: true,
          queueData: {
            items: castQueue(clip, SESSION_SECONDS - offset),
            startIndex: 0,
            repeatMode: MediaRepeatMode.OFF,
          },
        })
        .catch(() => {
          castOffset.current = null;
        });
    },
    [client, clip],
  );

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    updateElapsed(SESSION_SECONDS);
    player.pause();
    if (castOffset.current != null) client?.stop().catch(() => {});
    castOffset.current = null;
  }, [client, player, updateElapsed]);

  // Phone clock: counts only while the phone is playing (not while paused or casting).
  useEffect(() => {
    if (casting || done) return;
    const timer = setInterval(() => {
      if (!player.playing) return;
      const next = elapsedRef.current + 0.25;
      if (next >= SESSION_SECONDS) finish();
      else updateElapsed(next);
    }, 250);
    return () => clearInterval(timer);
  }, [casting, done, finish, player, updateElapsed]);

  // Connected: stop the phone and send the rest of the 5 minutes to the Chromecast.
  useEffect(() => {
    if (!casting || doneRef.current || castOffset.current != null) return;
    player.pause();
    loadOnCast(elapsedRef.current);
  }, [casting, loadOnCast, player]);

  // Disconnected: continue on the phone from where the Chromecast was.
  useEffect(() => {
    if (casting || castOffset.current == null) return;
    castOffset.current = null;
    if (!doneRef.current) player.play();
  }, [casting, player]);

  // Chromecast clock: runs played before the current one, plus the position in it.
  useEffect(() => {
    if (!casting || castOffset.current == null || !mediaStatus || doneRef.current) return;
    const state = mediaStatus.playerState;
    if (state === MediaPlayerState.PLAYING || state === MediaPlayerState.PAUSED) castStarted.current = true;
    if (!castStarted.current) return;
    const index = mediaStatus.queueItems.findIndex((i) => i.itemId === mediaStatus.currentItemId);
    if (index < 0) return;
    const value = castOffset.current + index * clip.duration + (streamPosition ?? 0);
    const lastItem = index === mediaStatus.queueItems.length - 1;
    const endedOnReceiver = lastItem && state === MediaPlayerState.IDLE;
    if (value >= SESSION_SECONDS - 0.25 || endedOnReceiver) finish();
    else updateElapsed(value);
  }, [casting, clip.duration, finish, mediaStatus, streamPosition, updateElapsed]);

  // Leaving the screen stops what this screen started on the Chromecast.
  const clientRef = useRef(client);
  clientRef.current = client;
  useEffect(
    () => () => {
      if (castOffset.current != null) clientRef.current?.stop().catch(() => {});
    },
    [],
  );

  function restart() {
    doneRef.current = false;
    setDone(false);
    updateElapsed(0);
    if (casting) {
      loadOnCast(0);
    } else {
      player.currentTime = 0;
      player.play();
    }
  }

  const castPaused = mediaStatus?.playerState === MediaPlayerState.PAUSED;
  const remaining = SESSION_SECONDS - elapsed;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: clip.title,
          headerRight: () => <CastButton style={styles.cast} tintColor={colors.text} />,
        }}
      />

      <View style={styles.videoArea}>
        {casting ? (
          <View style={styles.center}>
            <Text style={styles.castTitle}>Afspiller på tv</Text>
            <Text style={styles.castDevice}>{device?.friendlyName ?? 'Chromecast'}</Text>
          </View>
        ) : (
          <VideoView
            style={styles.video}
            player={player}
            contentFit="contain"
            nativeControls={!done}
            allowsPictureInPicture={false}
          />
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(elapsed / SESSION_SECONDS) * 100}%` }]} />
        </View>
        <Text style={styles.time}>
          {done ? 'Færdig – godt gået!' : `${formatTime(remaining)} tilbage`}
        </Text>

        {done ? (
          <Pressable style={styles.button} onPress={restart} accessibilityRole="button">
            <Text style={styles.buttonText}>Start forfra</Text>
          </Pressable>
        ) : casting ? (
          <Pressable
            style={styles.button}
            accessibilityRole="button"
            onPress={() => (castPaused ? client.play() : client.pause()).catch(() => {})}
          >
            <Text style={styles.buttonText}>{castPaused ? 'Fortsæt' : 'Pause'}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  text: { color: colors.text, fontSize: 17 },
  cast: { width: 28, height: 28 },
  videoArea: { flex: 1 },
  video: { flex: 1 },
  castTitle: { color: colors.text, fontSize: 24, fontWeight: '700' },
  castDevice: { color: colors.muted, fontSize: 17 },
  footer: { padding: 20, paddingBottom: 40, gap: 12 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: colors.card, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.accent },
  time: { color: colors.text, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: { color: colors.background, fontSize: 17, fontWeight: '700' },
});
