import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { SurfaceCard } from '@/components/afya-primitives';
import { AppButton } from '@/components/app-button';
import { AppTextInput } from '@/components/app-text-input';
import { EmptyStateCard, MedicalRecordCard, PrescriptionCard } from '@/components/clinical-cards';
import { ThemedText } from '@/components/themed-text';
import { Colors, Layout } from '@/constants/theme';
import { selectAccessToken, selectAuth, selectIsAuthenticated } from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  addConsultationWithReduxQuery,
  addPrescriptionWithReduxQuery,
  fetchPatientById,
  fetchPatientPrescriptions,
  fetchPatientRecords,
} from '@/services/redux-query/operations';
import {
  selectActivePatientPrescriptions,
  selectActivePatientRecords,
  selectSelectedPatient,
} from '@/services/redux-query/selectors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function PatientDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ patientId?: string; name?: string; userId?: string }>();
  const patientId = params.patientId ?? '';
  const patientName = params.name ?? 'Patient';
  const patientUserId = params.userId ?? '';

  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patient = useAppSelector(selectSelectedPatient);
  const records = useAppSelector(selectActivePatientRecords);
  const prescriptions = useAppSelector(selectActivePatientPrescriptions);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submittingConsultation, setSubmittingConsultation] = useState(false);
  const [submittingPrescription, setSubmittingPrescription] = useState(false);

  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [consultationNotes, setConsultationNotes] = useState('');
  const [temperature, setTemperature] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [durationDays, setDurationDays] = useState('7');
  const [instructions, setInstructions] = useState('');
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [reminderTime, setReminderTime] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !patientId || !accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    void Promise.all([
      fetchPatientById(dispatch, accessToken, patientId),
      fetchPatientRecords(dispatch, accessToken, patientId, { page: 1, limit: 20 }),
      fetchPatientPrescriptions(dispatch, accessToken, patientId, { page: 1, limit: 20 }),
    ])
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : 'Impossible de charger le dossier clinique.');
      })
      .finally(() => setLoading(false));
  }, [accessToken, dispatch, isAuthenticated, patientId]);

  const isDoctor = auth.user?.role === 'DOCTOR';

  async function handleAddConsultation() {
    if (!patientId || !diagnosis.trim()) {
      return;
    }

    if (!accessToken) {
      setActionError('Connexion requise.');
      return;
    }

    setSubmittingConsultation(true);
    setActionError(null);
    setActionMessage(null);

    try {
      await addConsultationWithReduxQuery(dispatch, accessToken, {
        patient_id: patientId,
        symptoms: splitList(symptoms),
        diagnosis: diagnosis.trim(),
        notes: consultationNotes.trim() || undefined,
        vital_signs: buildVitalSigns({ temperature, bloodPressure }),
        follow_up_date: followUpDate.trim() || undefined,
      });
      await fetchPatientRecords(dispatch, accessToken, patientId, { page: 1, limit: 20 });

      setSymptoms('');
      setDiagnosis('');
      setConsultationNotes('');
      setTemperature('');
      setBloodPressure('');
      setFollowUpDate('');
      setActionMessage('Consultation ajoutee au dossier patient.');
    } catch (submitError) {
      setActionError(
        submitError instanceof Error ? submitError.message : 'Impossible d ajouter la consultation.'
      );
    } finally {
      setSubmittingConsultation(false);
    }
  }

  async function handleAddPrescription() {
    const trimmedMedicationName = medicationName.trim();
    const trimmedDosage = dosage.trim();
    const trimmedFrequency = frequency.trim();
    const parsedDuration = Number(durationDays);

    if (
      !patientId ||
      !trimmedMedicationName ||
      !trimmedDosage ||
      !trimmedFrequency ||
      !Number.isFinite(parsedDuration) ||
      parsedDuration <= 0
    ) {
      return;
    }

    if (!accessToken) {
      setActionError('Connexion requise.');
      return;
    }

    setSubmittingPrescription(true);
    setActionError(null);
    setActionMessage(null);

    const reminderAt = reminderTime.trim() ? buildReminderTimestamp(reminderTime.trim()) : null;

    try {
      await addPrescriptionWithReduxQuery(dispatch, accessToken, {
        patient_id: patientId,
        medications: [
          {
            name: trimmedMedicationName,
            dosage: trimmedDosage,
            frequency: trimmedFrequency,
            duration_days: parsedDuration,
            instructions: instructions.trim() || undefined,
          },
        ],
        reminders: reminderAt
          ? [
              {
                medication_name: trimmedMedicationName,
                remind_at: reminderAt,
                message: `Prendre ${trimmedMedicationName}`,
              },
            ]
          : undefined,
        notes: prescriptionNotes.trim() || undefined,
        starts_at: new Date().toISOString(),
        ends_at: buildPrescriptionEndDate(parsedDuration),
      });
      await fetchPatientPrescriptions(dispatch, accessToken, patientId, { page: 1, limit: 20 });

      setMedicationName('');
      setDosage('');
      setFrequency('');
      setDurationDays('7');
      setInstructions('');
      setPrescriptionNotes('');
      setReminderTime('');
      setActionMessage('Prescription ajoutee et synchronisee.');
    } catch (submitError) {
      setActionError(
        submitError instanceof Error ? submitError.message : 'Impossible de creer la prescription.'
      );
    } finally {
      setSubmittingPrescription(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: String(patientName) }} />

      <SurfaceCard style={styles.heroCard}>
        <ThemedText type="subtitle">Fiche patient</ThemedText>
        {error ? <ThemedText style={{ color: theme.danger }}>{error}</ThemedText> : null}
        {loading && !patient ? <ThemedText>Chargement du dossier clinique...</ThemedText> : null}

        {patient ? (
          <>
            <View style={styles.heroGrid}>
              <InfoTile label="Nom" value={`${patient.first_name} ${patient.last_name}`} />
              <InfoTile label="Age" value={`${calculateAge(patient.date_of_birth)}`} />
              <InfoTile label="Genre" value={patient.gender} />
              <InfoTile label="Groupe" value={patient.blood_type || 'N/A'} />
            </View>

            <View style={styles.metaStack}>
              <ProfileLine label="Allergies" value={patient.allergies?.join(', ') || 'Aucune'} />
              <ProfileLine
                label="Conditions chroniques"
                value={patient.chronic_conditions?.join(', ') || 'Aucune'}
              />
              <ProfileLine
                label="Contact urgence"
                value={
                  patient.emergency_contact
                    ? `${patient.emergency_contact.name} - ${patient.emergency_contact.phone}`
                    : 'Non renseigne'
                }
              />
            </View>

            <View style={styles.heroActions}>
              {patientUserId ? (
                <AppButton
                  title="Ouvrir la conversation"
                  onPress={() =>
                    router.push({
                      pathname: '/chat/[userId]',
                      params: { userId: patientUserId, name: patientName },
                    })
                  }
                />
              ) : null}
              <AppButton
                title="Actualiser"
                onPress={() =>
                  router.replace({
                    pathname: '/patient/[patientId]',
                    params: { patientId, name: patientName, userId: patientUserId },
                  })
                }
                variant="secondary"
              />
            </View>
          </>
        ) : null}
      </SurfaceCard>

      {actionError ? (
        <SurfaceCard tone="danger">
          <ThemedText style={{ color: theme.danger }}>{actionError}</ThemedText>
        </SurfaceCard>
      ) : null}

      {actionMessage ? (
        <SurfaceCard tone="sky">
          <ThemedText style={{ color: theme.primaryDeep }}>{actionMessage}</ThemedText>
        </SurfaceCard>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Historique medical</ThemedText>
          <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>
            {records.length} consultation(s)
          </ThemedText>
        </View>

        {records.length === 0 && !loading ? (
          <EmptyStateCard
            icon="folder-open"
            title="Aucune consultation"
            body="Aucune consultation n a encore ete enregistree pour ce patient."
          />
        ) : (
          [...records]
            .sort((left, right) => new Date(right.consultation_date).getTime() - new Date(left.consultation_date).getTime())
            .map((record) => <MedicalRecordCard key={record.id} record={record} />)
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Prescriptions</ThemedText>
          <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>
            {prescriptions.length} active(s)
          </ThemedText>
        </View>

        {prescriptions.length === 0 && !loading ? (
          <EmptyStateCard
            icon="medication"
            title="Aucune prescription"
            body="Aucune ordonnance n a encore ete creee pour ce patient."
          />
        ) : (
          [...prescriptions]
            .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
            .map((prescription) => <PrescriptionCard key={prescription.id} prescription={prescription} />)
        )}
      </View>

      {isDoctor ? (
        <>
          <SurfaceCard tone="soft" style={styles.formCard}>
            <ThemedText type="subtitle">Ajouter une consultation</ThemedText>
            <ThemedText style={{ color: theme.mutedText }}>
              Le backend verifie que ce patient est bien lie au medecin connecte.
            </ThemedText>

            <AppTextInput
              label="Symptomes"
              hint="Separez les symptomes par des virgules"
              value={symptoms}
              onChangeText={setSymptoms}
            />
            <AppTextInput label="Diagnostic" value={diagnosis} onChangeText={setDiagnosis} />
            <AppTextInput
              label="Notes cliniques"
              value={consultationNotes}
              onChangeText={setConsultationNotes}
              multiline
            />

            <View style={styles.formGrid}>
              <AppTextInput label="Temperature" value={temperature} onChangeText={setTemperature} />
              <AppTextInput label="Tension" value={bloodPressure} onChangeText={setBloodPressure} />
            </View>

            <AppTextInput
              label="Date de suivi"
              hint="Format attendu: 2026-04-12"
              value={followUpDate}
              onChangeText={setFollowUpDate}
            />

            <AppButton
              title="Enregistrer la consultation"
              onPress={handleAddConsultation}
              loading={submittingConsultation}
              disabled={!diagnosis.trim()}
            />
          </SurfaceCard>

          <SurfaceCard tone="soft" style={styles.formCard}>
            <ThemedText type="subtitle">Creer une prescription</ThemedText>
            <ThemedText style={{ color: theme.mutedText }}>
              Chaque prescription peut inclure un rappel horaire immediatement visible cote patient.
            </ThemedText>

            <AppTextInput label="Medicament" value={medicationName} onChangeText={setMedicationName} />
            <View style={styles.formGrid}>
              <AppTextInput label="Dosage" value={dosage} onChangeText={setDosage} />
              <AppTextInput label="Frequence" value={frequency} onChangeText={setFrequency} />
            </View>
            <View style={styles.formGrid}>
              <AppTextInput
                label="Duree en jours"
                value={durationDays}
                onChangeText={setDurationDays}
                keyboardType="number-pad"
              />
              <AppTextInput
                label="Heure du rappel"
                hint="HH:mm"
                value={reminderTime}
                onChangeText={setReminderTime}
              />
            </View>
            <AppTextInput label="Instructions" value={instructions} onChangeText={setInstructions} />
            <AppTextInput
              label="Notes d ordonnance"
              value={prescriptionNotes}
              onChangeText={setPrescriptionNotes}
              multiline
            />

            <AppButton
              title="Creer la prescription"
              onPress={handleAddPrescription}
              loading={submittingPrescription}
              disabled={!medicationName.trim() || !dosage.trim() || !frequency.trim() || !durationDays.trim()}
            />
          </SurfaceCard>
        </>
      ) : null}
    </ScrollView>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.infoTile, { backgroundColor: theme.surfaceSoft }]}>
      <ThemedText style={[styles.infoLabel, { color: theme.mutedText }]}>{label}</ThemedText>
      <ThemedText style={styles.infoValue}>{value}</ThemedText>
    </View>
  );
}

function ProfileLine({ label, value }: { label: string; value: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.profileLine}>
      <ThemedText type="defaultSemiBold">{label}</ThemedText>
      <ThemedText style={[styles.profileValue, { color: theme.mutedText }]}>{value}</ThemedText>
    </View>
  );
}

function splitList(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildVitalSigns({
  temperature,
  bloodPressure,
}: {
  temperature: string;
  bloodPressure: string;
}) {
  const entries: Record<string, string> = {};

  if (temperature.trim()) {
    entries.temperature = temperature.trim();
  }

  if (bloodPressure.trim()) {
    entries.blood_pressure = bloodPressure.trim();
  }

  return Object.keys(entries).length > 0 ? entries : undefined;
}

function buildReminderTimestamp(timeValue: string) {
  const [hours, minutes] = timeValue.split(':').map(Number);
  const date = new Date();

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return new Date().toISOString();
  }

  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function buildPrescriptionEndDate(durationDaysValue: number) {
  const date = new Date();
  date.setDate(date.getDate() + durationDaysValue);
  return date.toISOString();
}

function calculateAge(dateValue: string) {
  const today = new Date();
  const birthDate = new Date(dateValue);

  if (Number.isNaN(birthDate.getTime())) {
    return 0;
  }

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDelta = today.getMonth() - birthDate.getMonth();

  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }

  return age;
}

const styles = StyleSheet.create({
  page: {
    padding: Layout.spacing.lg,
    gap: Layout.spacing.lg,
    paddingBottom: 120,
  },
  heroCard: {
    gap: 16,
  },
  heroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoTile: {
    minWidth: '47%',
    flex: 1,
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  infoValue: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
  },
  metaStack: {
    gap: 10,
  },
  profileLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  profileValue: {
    flex: 1,
    textAlign: 'right',
  },
  heroActions: {
    gap: 10,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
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
  formCard: {
    gap: 16,
  },
  formGrid: {
    flexDirection: 'row',
    gap: 12,
  },
});
