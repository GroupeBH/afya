import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/app-button';
import { AppTextInput } from '@/components/app-text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Layout } from '@/constants/theme';
import { selectAccessToken, selectIsAuthenticated } from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchConversation, sendMessageWithReduxQuery } from '@/services/redux-query/operations';
import { selectActiveConversation } from '@/services/redux-query/selectors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function ChatScreen() {
  const params = useLocalSearchParams<{ userId?: string; name?: string }>();
  const otherUserId = params.userId ?? '';
  const displayName = params.name ?? 'Conversation';
  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector(selectAccessToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const conversation = useAppSelector(selectActiveConversation);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !otherUserId || !accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    void fetchConversation(dispatch, accessToken, otherUserId, { page: 1, limit: 50 })
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Impossible de charger la conversation.'
        );
      })
      .finally(() => setLoading(false));
  }, [accessToken, dispatch, isAuthenticated, otherUserId]);

  const sortedMessages = useMemo(
    () =>
      [...conversation].sort(
        (left, right) => new Date(left.created_at).getTime() - new Date(right.created_at).getTime()
      ),
    [conversation]
  );

  async function handleSend() {
    if (!message.trim() || !otherUserId || !accessToken) {
      return;
    }

    setSending(true);
    setError(null);

    try {
      await sendMessageWithReduxQuery(dispatch, accessToken, {
        recipient_id: otherUserId,
        content: message.trim(),
      });
    } catch (sendError) {
      setError(
        sendError instanceof Error ? sendError.message : 'Impossible d envoyer le message.'
      );
      setSending(false);
      return;
    }

    setMessage('');
    try {
      await fetchConversation(dispatch, accessToken, otherUserId, { page: 1, limit: 50 });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Impossible de charger la conversation.'
      );
    }
    setSending(false);
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: String(displayName) }} />

      <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
        <ThemedText type="subtitle">Conversation</ThemedText>
        <ThemedText style={{ color: theme.mutedText }}>
          Cible backend: `GET /chat/conversations/:otherUserId` et `POST /chat/messages`
        </ThemedText>
        {loading ? <ThemedText>Chargement...</ThemedText> : null}
        {error ? <ThemedText style={{ color: theme.error }}>{error}</ThemedText> : null}
      </ThemedView>

      <View style={styles.thread}>
        {sortedMessages.length === 0 && !loading ? (
          <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
            <ThemedText>Aucun message pour le moment.</ThemedText>
          </ThemedView>
        ) : null}

        {sortedMessages.map((item) => {
          const isOutgoing = item.recipient_id === otherUserId;

          return (
            <ThemedView
              key={item.id}
              style={[
                styles.messageCard,
                {
                  backgroundColor: isOutgoing ? theme.infoSurface : theme.surface,
                  alignSelf: isOutgoing ? 'flex-end' : 'flex-start',
                },
              ]}>
              <ThemedText style={styles.messageRole}>{item.sender_role}</ThemedText>
              <ThemedText>{item.content}</ThemedText>
              <ThemedText style={[styles.messageTime, { color: theme.mutedText }]}>
                {new Date(item.created_at).toLocaleString()}
              </ThemedText>
            </ThemedView>
          );
        })}
      </View>

      <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
        <AppTextInput
          label="Nouveau message"
          placeholder="Ecrire un message"
          value={message}
          onChangeText={setMessage}
          multiline
        />
        <AppButton
          title="Envoyer"
          onPress={handleSend}
          loading={sending}
          disabled={!message.trim()}
        />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: Layout.spacing.lg,
    gap: Layout.spacing.lg,
  },
  card: {
    borderRadius: Layout.radius.md,
    padding: Layout.spacing.lg,
    gap: Layout.spacing.md,
  },
  thread: {
    gap: Layout.spacing.sm,
  },
  messageCard: {
    maxWidth: '84%',
    borderRadius: Layout.radius.md,
    padding: Layout.spacing.md,
    gap: 6,
  },
  messageRole: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  messageTime: {
    fontSize: 12,
    lineHeight: 16,
  },
});
