import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { BrandHeader, StatusChip, SurfaceCard } from '@/components/afya-primitives';
import { ThemedText } from '@/components/themed-text';
import { Colors, Layout } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type MessageRole = 'assistant' | 'user' | 'analysis';

type Message = {
  id: string;
  role: MessageRole;
  text: string;
  time: string;
  statusLabel?: string;
  statusTone?: 'success' | 'warning' | 'danger';
};

const initialMessages: Message[] = [
  {
    id: 'assistant-1',
    role: 'assistant',
    text: "Bonjour. Je suis votre assistant Afya. Quels symptomes ressentez-vous aujourd'hui ?",
    time: '14:02',
  },
  {
    id: 'user-1',
    role: 'user',
    text: "J'ai une forte fievre depuis hier soir et des douleurs articulaires intenses.",
    time: '14:03',
  },
  {
    id: 'analysis-1',
    role: 'analysis',
    text:
      'Vos symptomes suggerent une possible infection palustre ou virale. Une consultation est recommandee sous 24h.',
    time: '14:03',
    statusLabel: 'Consultation',
    statusTone: 'warning',
  },
];

export default function ExploreScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  function handleSend() {
    const trimmedDraft = draft.trim();

    if (!trimmedDraft) {
      return;
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmedDraft,
      time: formatTime(new Date()),
    };

    const assessment = createAssessment(trimmedDraft);

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setDraft('');

    setTimeout(() => {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `analysis-${Date.now()}`,
          role: 'analysis',
          text: assessment.text,
          time: formatTime(new Date()),
          statusLabel: assessment.statusLabel,
          statusTone: assessment.statusTone,
        },
      ]);
    }, 520);
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <BrandHeader />

      <View style={styles.hero}>
        <View style={[styles.assistantBadge, { backgroundColor: theme.primary }]}>
          <MaterialIcons name="health-and-safety" size={28} color="#FFFFFF" />
        </View>
        <ThemedText type="title" style={styles.title}>
          Analyse des symptomes
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.mutedText }]}>
          Assistant IA . Connecte
        </ThemedText>
      </View>

      <View style={styles.thread}>
        {messages.map((message) => {
          if (message.role === 'analysis') {
            return (
              <View key={message.id} style={styles.analysisWrap}>
                <View style={[styles.analysisRail, { backgroundColor: theme.primaryDeep }]} />
                <SurfaceCard style={styles.analysisCard}>
                  <StatusChip
                    label={`Statut : ${message.statusLabel ?? 'Analyse'}`}
                    tone={message.statusTone}
                    icon="assignment-ind"
                  />
                  <ThemedText style={[styles.messageCopy, { color: theme.text }]}>{message.text}</ThemedText>
                  <View style={[styles.disclaimer, { backgroundColor: theme.surfaceSoft }]}>
                    <MaterialIcons name="info" size={14} color={theme.mutedText} />
                    <ThemedText style={[styles.disclaimerText, { color: theme.mutedText }]}>
                      Ceci n est pas un diagnostic medical.
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.messageTime, { color: theme.mutedText }]}>{message.time}</ThemedText>
                </SurfaceCard>
              </View>
            );
          }

          const isUser = message.role === 'user';

          return (
            <View key={message.id} style={[styles.messageRow, { alignItems: isUser ? 'flex-end' : 'flex-start' }]}>
              <View
                style={[
                  styles.messageBubble,
                  {
                    backgroundColor: isUser ? theme.primary : theme.surface,
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                  },
                ]}>
                <ThemedText style={[styles.messageCopy, { color: isUser ? '#FFFFFF' : theme.text }]}>
                  {message.text}
                </ThemedText>
              </View>
              <ThemedText style={[styles.messageTime, { color: theme.mutedText }]}>{message.time}</ThemedText>
            </View>
          );
        })}
      </View>

      <View style={[styles.composer, { backgroundColor: theme.surface }]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Decrivez vos symptomes ici"
          placeholderTextColor={theme.mutedText}
          style={[styles.composerInput, { color: theme.text }]}
          multiline
        />
        <Pressable
          onPress={handleSend}
          style={({ pressed }) => [
            styles.sendButton,
            {
              backgroundColor: draft.trim() ? theme.primary : theme.surfaceRaised,
              opacity: pressed ? 0.9 : 1,
            },
          ]}>
          <MaterialIcons name="arrow-forward" size={22} color="#FFFFFF" />
        </Pressable>
      </View>
    </ScrollView>
  );
}

function createAssessment(text: string) {
  const normalizedText = text.toLowerCase();

  if (
    normalizedText.includes('respirer') ||
    normalizedText.includes('poitrine') ||
    normalizedText.includes('convulsion') ||
    normalizedText.includes('saignement')
  ) {
    return {
      statusLabel: 'Urgence',
      statusTone: 'danger' as const,
      text: 'Ces symptomes peuvent correspondre a une urgence. Contactez un service de soin immediatement.',
    };
  }

  if (
    normalizedText.includes('fievre') ||
    normalizedText.includes('douleur') ||
    normalizedText.includes('vomissement') ||
    normalizedText.includes('fatigue')
  ) {
    return {
      statusLabel: 'Consultation',
      statusTone: 'warning' as const,
      text: 'Vos symptomes suggerent une evaluation clinique rapide. Une consultation sous 24h est recommandee.',
    };
  }

  return {
    statusLabel: 'Repos',
    statusTone: 'success' as const,
    text: 'Les signes paraissent stables pour le moment. Repos, hydratation et surveillance sont recommandes.',
  };
}

function formatTime(date: Date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 136,
    gap: 18,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
  },
  assistantBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  thread: {
    gap: 18,
  },
  messageRow: {
    gap: 8,
  },
  messageBubble: {
    maxWidth: '88%',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  messageCopy: {
    fontSize: 17,
    lineHeight: 28,
  },
  messageTime: {
    fontSize: 12,
    lineHeight: 16,
  },
  analysisWrap: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
  },
  analysisRail: {
    width: 4,
    borderRadius: 999,
  },
  analysisCard: {
    flex: 1,
    gap: 16,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    borderRadius: Layout.radius.md,
    padding: 10,
  },
  composerInput: {
    flex: 1,
    minHeight: 54,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    lineHeight: 22,
  },
  sendButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
