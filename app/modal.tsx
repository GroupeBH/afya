import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { StatusChip, SurfaceCard } from '@/components/afya-primitives';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Layout } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const reminders = [
  'Appelez immediatement les secours ou rendez-vous au centre de sante le plus proche.',
  'Gardez la personne assise ou allongee, dans un environnement calme et bien aere.',
  'Partagez les symptomes, la temperature, les traitements en cours et les allergies connues.',
];

export default function ModalScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  return (
    <ThemedView style={[styles.container, { backgroundColor: theme.background }]}>
      <SurfaceCard style={styles.card}>
        <StatusChip label="Urgence medicale" tone="danger" icon="priority-high" />
        <ThemedText type="title" style={styles.title}>
          Chaque minute compte.
        </ThemedText>
        <ThemedText style={{ color: theme.mutedText }}>
          Si vous observez une douleur thoracique, une detresse respiratoire, une perte de
          connaissance ou un saignement important, ne restez pas seul.
        </ThemedText>

        <View style={styles.list}>
          {reminders.map((item) => (
            <View key={item} style={styles.row}>
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <ThemedText style={styles.rowText}>{item}</ThemedText>
            </View>
          ))}
        </View>

        <Link href="/" dismissTo style={styles.link}>
          <ThemedText type="link">Retour a l accueil</ThemedText>
        </Link>
      </SurfaceCard>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Layout.spacing.lg,
    justifyContent: 'center',
  },
  card: {
    gap: Layout.spacing.md,
  },
  title: {
    maxWidth: 320,
  },
  list: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  rowText: {
    flex: 1,
    lineHeight: 24,
  },
  link: {
    marginTop: Layout.spacing.sm,
    paddingVertical: 8,
  },
});
