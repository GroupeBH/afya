import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusChip, SurfaceCard } from '@/components/afya-primitives';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { MedicalRecord, Prescription } from '@/services/api/types';

export function EmptyStateCard({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <SurfaceCard tone="soft" style={styles.emptyCard}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.surfaceRaised }]}>
        <MaterialIcons name={icon} size={20} color={theme.primaryDeep} />
      </View>
      <ThemedText type="subtitle">{title}</ThemedText>
      <ThemedText style={[styles.bodyText, { color: theme.mutedText }]}>{body}</ThemedText>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [
            styles.inlineAction,
            {
              backgroundColor: theme.surface,
              opacity: pressed ? 0.92 : 1,
            },
          ]}>
          <ThemedText style={[styles.inlineActionText, { color: theme.primaryDeep }]}>{actionLabel}</ThemedText>
        </Pressable>
      ) : null}
    </SurfaceCard>
  );
}

export function MedicalRecordCard({
  record,
  compact = false,
}: {
  record: MedicalRecord;
  compact?: boolean;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const symptoms = record.symptoms?.filter(Boolean) ?? [];
  const vitalEntries = Object.entries(record.vital_signs ?? {});

  return (
    <SurfaceCard style={compact ? styles.compactCard : styles.card}>
      <View style={styles.topRow}>
        <ThemedText style={[styles.metaText, { color: theme.mutedText }]}>
          {formatDateTime(record.consultation_date)}
        </ThemedText>
        <StatusChip label="Consultation" tone="warning" icon="medical-services" />
      </View>

      <ThemedText style={styles.cardTitle}>{record.diagnosis}</ThemedText>

      {symptoms.length > 0 ? (
        <View style={styles.block}>
          <ThemedText style={[styles.blockLabel, { color: theme.mutedText }]}>Symptomes</ThemedText>
          <ThemedText style={styles.bodyText}>{symptoms.join(', ')}</ThemedText>
        </View>
      ) : null}

      {record.notes ? (
        <View style={styles.block}>
          <ThemedText style={[styles.blockLabel, { color: theme.mutedText }]}>Notes</ThemedText>
          <ThemedText style={styles.bodyText}>{record.notes}</ThemedText>
        </View>
      ) : null}

      {vitalEntries.length > 0 ? (
        <View style={styles.block}>
          <ThemedText style={[styles.blockLabel, { color: theme.mutedText }]}>Constantes</ThemedText>
          <View style={styles.tagWrap}>
            {vitalEntries.map(([key, value]) => (
              <View key={key} style={[styles.statPill, { backgroundColor: theme.surfaceSoft }]}>
                <ThemedText style={[styles.statPillText, { color: theme.primaryDeep }]}>
                  {formatLabel(key)}: {value}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {record.follow_up_date && !compact ? (
        <View style={[styles.followUpRow, { backgroundColor: theme.infoSurface }]}>
          <MaterialIcons name="event" size={16} color={theme.primaryDeep} />
          <ThemedText style={[styles.followUpText, { color: theme.primaryDeep }]}>
            Suivi recommande le {formatDate(record.follow_up_date)}
          </ThemedText>
        </View>
      ) : null}
    </SurfaceCard>
  );
}

export function PrescriptionCard({
  prescription,
  compact = false,
}: {
  prescription: Prescription;
  compact?: boolean;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const reminderCount = prescription.reminders?.length ?? 0;

  return (
    <SurfaceCard style={compact ? styles.compactCard : styles.card}>
      <View style={styles.topRow}>
        <ThemedText style={[styles.metaText, { color: theme.mutedText }]}>
          {formatDateTime(prescription.created_at)}
        </ThemedText>
        {reminderCount > 0 ? (
          <StatusChip label={`${reminderCount} rappel${reminderCount > 1 ? 's' : ''}`} tone="success" icon="alarm" />
        ) : (
          <StatusChip label="Sans rappel" tone="neutral" icon="notifications-off" />
        )}
      </View>

      <ThemedText style={styles.cardTitle}>Prescription active</ThemedText>

      <View style={styles.medicationStack}>
        {prescription.medications.map((medication) => (
          <View key={`${medication.name}-${medication.dosage}`} style={[styles.medicationRow, { backgroundColor: theme.surfaceSoft }]}>
            <View style={styles.medicationCopy}>
              <ThemedText style={styles.medicationName}>{medication.name}</ThemedText>
              <ThemedText style={[styles.bodyText, { color: theme.mutedText }]}>
                {medication.dosage} . {medication.frequency} . {medication.duration_days} jour(s)
              </ThemedText>
            </View>
            {medication.instructions ? (
              <ThemedText style={[styles.instructionsText, { color: theme.primaryDeep }]}>
                {medication.instructions}
              </ThemedText>
            ) : null}
          </View>
        ))}
      </View>

      {prescription.notes && !compact ? (
        <View style={styles.block}>
          <ThemedText style={[styles.blockLabel, { color: theme.mutedText }]}>Notes</ThemedText>
          <ThemedText style={styles.bodyText}>{prescription.notes}</ThemedText>
        </View>
      ) : null}
    </SurfaceCard>
  );
}

function formatDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date indisponible';
  }

  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatLabel(value: string) {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  compactCard: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
  },
  block: {
    gap: 4,
  },
  blockLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 22,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statPillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  followUpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  followUpText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  medicationStack: {
    gap: 10,
  },
  medicationRow: {
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  medicationCopy: {
    gap: 4,
  },
  medicationName: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  instructionsText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'flex-start',
    gap: 10,
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineAction: {
    minHeight: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  inlineActionText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
});
