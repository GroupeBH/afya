import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { AppButton } from '@/components/app-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Layout } from '@/constants/theme';
import { selectAccessToken, selectAuth, selectIsAuthenticated } from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchDoctorPatients } from '@/services/redux-query/operations';
import { selectDoctorPatients, selectDoctorPatientsMeta } from '@/services/redux-query/selectors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function PatientsScreen() {
  const router = useRouter();
  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patients = useAppSelector(selectDoctorPatients);
  const meta = useAppSelector(selectDoctorPatientsMeta);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || auth.user?.role !== 'DOCTOR' || !accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    void fetchDoctorPatients(dispatch, accessToken, { page: 1, limit: 20 })
      .catch((requestError) => {
        setError(
          requestError instanceof Error ? requestError.message : 'Impossible de charger les patients.'
        );
      })
      .finally(() => setLoading(false));
  }, [accessToken, auth.user?.role, dispatch, isAuthenticated]);

  if (!isAuthenticated || auth.user?.role !== 'DOCTOR') {
    return (
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
        <Stack.Screen options={{ title: 'Patients' }} />
        <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
          <ThemedText type="subtitle">Acces reserve aux medecins</ThemedText>
          <ThemedText style={{ color: theme.mutedText }}>
            Cette vue consomme `GET /doctors/patients` et n est disponible que pour les comptes
            medecins.
          </ThemedText>
          <AppButton title="Retour" onPress={() => router.back()} />
        </ThemedView>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: 'Mes patients' }} />

      <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
        <ThemedText type="subtitle">Liste des patients lies</ThemedText>
        <ThemedText style={{ color: theme.mutedText }}>
          {meta ? `${meta.total} patient(s) trouves` : 'Chargement de la liste clinique'}
        </ThemedText>
        {error ? <ThemedText style={{ color: theme.error }}>{error}</ThemedText> : null}
        {loading ? <ThemedText>Chargement...</ThemedText> : null}
      </ThemedView>

      {patients.length === 0 && !loading ? (
        <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
          <ThemedText>Aucun patient lie pour le moment.</ThemedText>
        </ThemedView>
      ) : null}

      {patients.map((patient) => {
        const name = `${patient.first_name} ${patient.last_name}`;

        return (
          <ThemedView key={patient.id} style={[styles.card, { backgroundColor: theme.surface }]}>
            <ThemedText type="subtitle">{name}</ThemedText>
            <View style={styles.row}>
              <ThemedText type="defaultSemiBold">Genre</ThemedText>
              <ThemedText style={{ color: theme.mutedText }}>{patient.gender}</ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText type="defaultSemiBold">Groupe sanguin</ThemedText>
              <ThemedText style={{ color: theme.mutedText }}>
                {patient.blood_type || 'Non renseigne'}
              </ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText type="defaultSemiBold">Contact urgence</ThemedText>
              <ThemedText style={[styles.valueText, { color: theme.mutedText }]}>
                {patient.emergency_contact?.phone || 'Non renseigne'}
              </ThemedText>
            </View>
            <View style={styles.actionRow}>
              <AppButton
                title="Voir profil"
                onPress={() =>
                  router.push({
                    pathname: '/patient/[patientId]',
                    params: { patientId: patient.id, name, userId: patient.user_id },
                  })
                }
                variant="secondary"
              />
              <AppButton
                title="Messagerie"
                onPress={() =>
                  router.push({
                    pathname: '/chat/[userId]',
                    params: { userId: patient.user_id, name },
                  })
                }
              />
            </View>
          </ThemedView>
        );
      })}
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Layout.spacing.md,
  },
  valueText: {
    flex: 1,
    textAlign: 'right',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Layout.spacing.sm,
  },
});
