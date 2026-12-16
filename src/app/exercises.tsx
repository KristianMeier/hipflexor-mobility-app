import { router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { CastButton } from 'react-native-google-cast';
import { setLoggedIn } from '@/lib/auth';
import { CLIPS, SESSION_SECONDS } from '@/lib/clips';
import { colors } from '@/theme';

export default function Exercises() {
  async function logout() {
    await setLoggedIn(false);
    router.replace('/');
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={logout} hitSlop={12} accessibilityRole="button">
              <Text style={styles.logout}>Log ud</Text>
            </Pressable>
          ),
          headerRight: () => <CastButton style={styles.cast} tintColor={colors.text} />,
        }}
      />
      <FlatList
        data={CLIPS}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.intro}>
            Hver øvelse gentages i {SESSION_SECONDS / 60} minutter. Tryk på Cast-ikonet for at
            se den på tv.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
            onPress={() => router.push({ pathname: '/play/[id]', params: { id: String(item.id) } })}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.id}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowSub}>
                {Math.round(item.duration)} sek. · gentages i 5 min
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  intro: { color: colors.muted, fontSize: 15, marginBottom: 8, lineHeight: 21 },
  logout: { color: colors.accent, fontSize: 17 },
  cast: { width: 28, height: 28 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.accent, fontSize: 17, fontWeight: '700' },
  rowTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  rowSub: { color: colors.muted, fontSize: 14, marginTop: 2 },
  chevron: { color: colors.muted, fontSize: 28 },
});
