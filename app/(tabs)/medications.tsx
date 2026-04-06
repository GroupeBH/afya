import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { BrandHeader, SurfaceCard } from '@/components/afya-primitives';
import { EmptyStateCard, PrescriptionCard } from '@/components/clinical-cards';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { selectAccessToken, selectAuth, selectIsAuthenticated } from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchMyPatientProfile, fetchPatientPrescriptions } from '@/services/redux-query/operations';
import { selectMyPatientProfile, selectActivePatientPrescriptions } from '@/services/redux-query/selectors';
import type { Prescription } from '@/services/api/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type MedicationPlanItem = {
  id: string;
  name: string;
  dosage: string;
  detail: string;
  period: 'morning' | 'evening';
  time: string;
};

export default function MedicationsScreen() {
  const router = useRouter();
  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patientProfile = useAppSelector(selectMyPatientProfile);
  const prescriptions = useAppSelector(selectActivePatientPrescriptions);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [takenMap, setTakenMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isAuthenticated || auth.user?.role !== 'PATIENT' || patientProfile || !accessToken) {
      return;
    }

    void fetchMyPatientProfile(dispatch, accessToken).catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : 'Impossible de charger le profil patient.');
    });
  }, [accessToken, auth.user?.role, dispatch, isAuthenticated, patientProfile]);

  useEffect(() => {
    if (!isAuthenticated || auth.user?.role !== 'PATIENT' || !patientProfile?.id || !accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    void fetchPatientPrescriptions(dispatch, accessToken, patientProfile.id, { page: 1, limit: 20 })
      .catch((requestError) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Impossible de charger les prescriptions.'
        );
      })
      .finally(() => setLoading(false));
  }, [accessToken, auth.user?.role, dispatch, isAuthenticated, patientProfile?.id]);

  const planItems = buildMedicationPlan(prescriptions);
  const completedCount = planItems.filter((item) => takenMap[item.id]).length;
  const morningItems = planItems.filter((item) => item.period === 'morning');
  const eveningItems = planItems.filter((item) => item.period === 'evening');
  const reminderCount = prescriptions.reduce((count, prescription) => count + (prescription.reminders?.length ?? 0), 0);
  const latestPrescriptions = [...prescriptions]
    .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
    .slice(0, 2);

  function toggleMedication(id: string) {
    setTakenMap((currentMap) => ({
      ...currentMap,
      [id]: !currentMap[id],
    }));
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <BrandHeader />

      <View style={styles.heading}>
        <ThemedText type="title" style={styles.title}>
          Medications
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.mutedText }]}>
          Traitements et rappels issus du backend Afya
        </ThemedText>
      </View>

      {!isAuthenticated ? (
        <EmptyStateCard
          icon="lock"
          title="Connexion requise"
          body="Connectez-vous avec un compte patient pour afficher vos prescriptions et rappels actifs."
          actionLabel="Aller a l accueil"
          onAction={() => router.replace('/')}
        />
      ) : auth.user?.role === 'DOCTOR' ? (
        <EmptyStateCard
          icon="medical-services"
          title="Suivi pense pour les patients"
          body="Les prescriptions se consultent et se creent depuis les dossiers patients cote medecin."
          actionLabel="Ouvrir mes patients"
          onAction={() => router.push('/patients')}
        />
      ) : (
        <>
          <SurfaceCard style={styles.progressCard}>
            <ThemedText style={[styles.sectionLabel, { color: theme.primaryDeep }]}>SUIVI DU JOUR</ThemedText>
            <View style={styles.progressRow}>
              <View style={styles.progressCopy}>
                <ThemedText style={styles.progressValue}>
                  {completedCount}/{planItems.length || 0}
                </ThemedText>
                <ThemedText style={[styles.progressCaption, { color: theme.mutedText }]}>prises marquees</ThemedText>
              </View>
              <View style={[styles.progressIconWrap, { backgroundColor: theme.surfaceSoft }]}>
                <MaterialIcons name="medical-services" size={26} color={theme.surfaceRaised} />
              </View>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: theme.surfaceSoft }]}>
              <View
                style={[
                  styles.progressBar,
                  {
                    backgroundColor: theme.primary,
                    width: `${planItems.length === 0 ? 0 : (completedCount / planItems.length) * 100}%`,
                  },
                ]}
              />
            </View>
            <ThemedText style={[styles.summaryText, { color: theme.mutedText }]}>
              {prescriptions.length} prescription(s) active(s) . {reminderCount} rappel(s) programme(s)
            </ThemedText>
          </SurfaceCard>

          {error ? (
            <SurfaceCard tone="danger">
              <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>
            </SurfaceCard>
          ) : null}

          {loading ? (
            <SurfaceCard tone="soft">
              <ThemedText>Synchronisation des prescriptions...</ThemedText>
            </SurfaceCard>
          ) : null}

          {!loading && planItems.length === 0 ? (
            <EmptyStateCard
              icon="medication"
              title="Aucune prescription active"
              body="Votre medecin n a pas encore ajoute de traitement ou de rappel dans votre dossier."
            />
          ) : (
            <>
              {morningItems.length > 0 ? (
                <MedicationSection
                  title="MATIN"
                  items={morningItems}
                  takenMap={takenMap}
                  onToggle={toggleMedication}
                />
              ) : null}
              {eveningItems.length > 0 ? (
                <MedicationSection
                  title="SOIR"
                  items={eveningItems}
                  takenMap={takenMap}
                  onToggle={toggleMedication}
                />
              ) : null}
            </>
          )}

          {latestPrescriptions.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <ThemedText type="subtitle">Ordonnances recentes</ThemedText>
                <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>
                  Backend synchronise
                </ThemedText>
              </View>

              {latestPrescriptions.map((prescription) => (
                <PrescriptionCard key={prescription.id} prescription={prescription} compact />
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

function MedicationSection({
  title,
  items,
  takenMap,
  onToggle,
}: {
  title: string;
  items: MedicationPlanItem[];
  takenMap: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <ThemedText style={[styles.sectionLabel, { color: theme.mutedText }]}>{title}</ThemedText>
        <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>{items.length} traitement(s)</ThemedText>
      </View>

      {items.map((item) => (
        <SurfaceCard key={item.id} style={styles.medicationCard}>
          <View style={styles.medicationCopy}>
            <View style={styles.medicationHeader}>
              <ThemedText style={styles.medicationName}>{item.name}</ThemedText>
              <ThemedText style={[styles.timeText, { color: theme.primaryDeep }]}>{item.time}</ThemedText>
            </View>
            <ThemedText style={[styles.medicationMeta, { color: theme.mutedText }]}>
              {item.dosage} . {item.detail}
            </ThemedText>
          </View>
          <Pressable
            onPress={() => onToggle(item.id)}
            style={({ pressed }) => [
              styles.checkbox,
              {
                backgroundColor: takenMap[item.id] ? theme.primary : theme.surfaceSoft,
                opacity: pressed ? 0.84 : 1,
              },
            ]}>
            {takenMap[item.id] ? <MaterialIcons name="check" size={18} color="#FFFFFF" /> : null}
          </Pressable>
        </SurfaceCard>
      ))}
    </View>
  );
}

function buildMedicationPlan(prescriptions: Prescription[]) {
  const items: MedicationPlanItem[] = [];

  prescriptions.forEach((prescription) => {
    prescription.medications.forEach((medication, medicationIndex) => {
      const reminders = (prescription.reminders ?? []).filter(
        (reminder) => reminder.medication_name.trim().toLowerCase() === medication.name.trim().toLowerCase()
      );

      if (reminders.length > 0) {
        reminders.forEach((reminder, reminderIndex) => {
          const schedule = deriveScheduleFromDate(reminder.remind_at);
          items.push({
            id: `${prescription.id}-${medicationIndex}-${reminderIndex}`,
            name: medication.name,
            dosage: medication.dosage,
            detail: `${medication.frequency} . ${medication.duration_days} jour(s)`,
            period: schedule.period,
            time: schedule.time,
          });
        });

        return;
      }

      const fallbackSchedule = deriveFallbackSchedule(medication.frequency);
      items.push({
        id: `${prescription.id}-${medicationIndex}`,
        name: medication.name,
        dosage: medication.dosage,
        detail: `${medication.frequency} . ${medication.duration_days} jour(s)`,
        period: fallbackSchedule.period,
        time: fallbackSchedule.time,
      });
    });
  });

  return items.sort((left, right) => left.time.localeCompare(right.time));
}

function deriveScheduleFromDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { period: 'morning' as const, time: 'Selon ordonnance' };
  }

  const hours = date.getHours();

  return {
    period: hours >= 15 ? ('evening' as const) : ('morning' as const),
    time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
  };
}

function deriveFallbackSchedule(frequency: string) {
  const normalized = frequency.toLowerCase();

  if (normalized.includes('soir') || normalized.includes('night') || normalized.includes('evening')) {
    return { period: 'evening' as const, time: '18:00' };
  }

  return { period: 'morning' as const, time: 'Selon ordonnance' };
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 136,
    gap: 18,
  },
  heading: {
    gap: 4,
  },
  title: {
    fontSize: 36,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  progressCard: {
    gap: 14,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionMeta: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressCopy: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  progressValue: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
  },
  progressCaption: {
    fontSize: 14,
    lineHeight: 18,
  },
  progressIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 999,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 18,
  },
  medicationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  medicationCopy: {
    flex: 1,
    gap: 4,
  },
  medicationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  medicationName: {
    flex: 1,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
  },
  timeText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
  medicationMeta: {
    fontSize: 14,
    lineHeight: 18,
  },
  checkbox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
