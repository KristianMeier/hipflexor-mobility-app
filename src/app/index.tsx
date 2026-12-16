import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { checkCredentials, isLoggedIn, setLoggedIn } from '@/lib/auth';
import { colors } from '@/theme';

export default function Login() {
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    isLoggedIn().then((yes) => {
      if (yes) router.replace('/exercises');
      else setChecking(false);
    });
  }, []);

  async function submit() {
    if (!checkCredentials(username, password)) {
      setError(true);
      return;
    }
    await setLoggedIn(true);
    router.replace('/exercises');
  }

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.center}>
      <View style={styles.form}>
        <Text style={styles.title}>Mobilitet til{'\n'}kontorkroppen</Text>
        <TextInput
          style={styles.input}
          placeholder="Brugernavn"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          value={username}
          onChangeText={(t) => {
            setUsername(t);
            setError(false);
          }}
        />
        <TextInput
          style={styles.input}
          placeholder="Adgangskode"
          placeholderTextColor={colors.muted}
          secureTextEntry
          textContentType="password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(false);
          }}
          onSubmitEditing={submit}
          returnKeyType="go"
        />
        {error ? <Text style={styles.error}>Forkert brugernavn eller adgangskode.</Text> : null}
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
          onPress={submit}
        >
          <Text style={styles.buttonText}>Log ind</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  form: { width: '100%', maxWidth: 360, paddingHorizontal: 24, gap: 12 },
  title: { color: colors.text, fontSize: 32, fontWeight: '700', marginBottom: 24 },
  input: {
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
  },
  error: { color: colors.danger, fontSize: 15 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: colors.background, fontSize: 17, fontWeight: '700' },
});
