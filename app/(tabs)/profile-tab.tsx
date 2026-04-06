import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { BrandHeader, SurfaceCard } from '@/components/afya-primitives';
import { AppButton } from '@/components/app-button';
import { EmptyStateCard, MedicalRecordCard } from '@/components/clinical-cards';
import { ThemedText } from '@/components/themed-text';
import { Colors, Layout } from '@/constants/theme';
import {
  clearSession,
  selectAccessToken,
  selectAuth,
  selectIsAuthenticated,
  selectRefreshToken,
} from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  fetchDoctorPatients,
  fetchMyDoctorProfile,
  fetchMyPatientProfile,
  fetchPatientRecords,
  logoutWithReduxQuery,
} from '@/services/redux-query/operations';
import {
  selectActivePatientRecords,
  selectDoctorPatients,
  selectDoctorPatientsMeta,
  selectMyDoctorProfile,
  selectMyPatientProfile,
} from '@/services/redux-query/selectors';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function ProfileTabScreen() {
  const router = useRouter();
  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const refreshToken = useAppSelector(selectRefreshToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patientProfile = useAppSelector(selectMyPatientProfile);
  const doctorProfile = useAppSelector(selectMyDoctorProfile);
  const records = useAppSelector(selectActivePatientRecords);
  const doctorPatients = useAppSelector(selectDoctorPatients);
  const doctorPatientsMeta = useAppSelector(selectDoctorPatientsMeta);

  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsError, setPatientsError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !auth.user || !accessToken) {
      return;
    }

    if (auth.user.role === 'PATIENT' && !patientProfile) {
      void fetchMyPatientProfile(dispatch, accessToken).catch((loadError) => {
        setRecordsError(
          loadError instanceof Error ? loadError.message : 'Impossible de charger le profil patient.'
        );
      });
    }

    if (auth.user.role === 'DOCTOR') {
      if (!doctorProfile) {
        void fetchMyDoctorProfile(dispatch, accessToken).catch((loadError) => {
          setPatientsError(
            loadError instanceof Error ? loadError.message : 'Impossible de charger le profil medecin.'
          );
        });
      }

      setPatientsLoading(true);
      setPatientsError(null);

      void fetchDoctorPatients(dispatch, accessToken, { page: 1, limit: 6 })
        .catch((loadError) => {
          setPatientsError(
            loadError instanceof Error
              ? loadError.message
              : 'Impossible de charger les patients lies.'
          );
        })
        .finally(() => setPatientsLoading(false));
    }
  }, [accessToken, auth.user, dispatch, doctorProfile, isAuthenticated, patientProfile]);

  useEffect(() => {
    if (!isAuthenticated || auth.user?.role !== 'PATIENT' || !patientProfile?.id || !accessToken) {
      return;
    }

    setRecordsLoading(true);
    setRecordsError(null);

    void fetchPatientRecords(dispatch, accessToken, patientProfile.id, { page: 1, limit: 20 })
      .catch((loadError) => {
        setRecordsError(
          loadError instanceof Error
            ? loadError.message
            : 'Impossible de charger l historique medical.'
        );
      })
      .finally(() => setRecordsLoading(false));
  }, [accessToken, auth.user?.role, dispatch, isAuthenticated, patientProfile?.id]);

  async function handleLogout() {
    if (!accessToken) {
      dispatch(clearSession());
      router.replace('/');
      return;
    }

    await logoutWithReduxQuery(dispatch, accessToken, refreshToken);
    router.replace('/');
  }

  const isDoctor = auth.user?.role === 'DOCTOR';
  const displayName =
    patientProfile?.first_name && patientProfile?.last_name
      ? `${patientProfile.first_name} ${patientProfile.last_name}`
      : doctorProfile?.first_name && doctorProfile?.last_name
        ? `${doctorProfile.first_name} ${doctorProfile.last_name}`
        : 'Elena Mwamba';

  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const hasProfile = auth.user?.role === 'PATIENT' ? Boolean(patientProfile) : Boolean(doctorProfile);

  const statBlocks = isDoctor
    ? [
        { label: 'EXPERIENCE', value: `${doctorProfile?.years_of_experience ?? 0}` },
        { label: 'PATIENTS', value: `${doctorPatientsMeta?.total ?? doctorPatients.length}` },
      ]
    : [
        { label: 'AGE', value: `${patientProfile ? calculateAge(patientProfile.date_of_birth) : 42}` },
        { label: 'SEX', value: patientProfile?.gender ? patientProfile.gender.slice(0, 1).toUpperCase() : 'F' },
      ];

  const detailRows = isDoctor
    ? [
        {
          icon: 'medical-services' as const,
          label: 'Specialite',
          value: doctorProfile?.specialty ?? 'A completer',
        },
        {
          icon: 'local-hospital' as const,
          label: 'Hopital',
          value: doctorProfile?.hospital ?? 'A completer',
        },
      ]
    : [
        {
          icon: 'water-drop' as const,
          label: 'Blood Type',
          value: patientProfile?.blood_type ?? 'Non renseigne',
        },
        {
          icon: 'shield' as const,
          label: 'Contact urgence',
          value: patientProfile?.emergency_contact?.name ?? 'Non renseigne',
        },
      ];

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <BrandHeader />

      <View style={styles.hero}>
        <View style={[styles.avatarWrap, { backgroundColor: theme.surfaceRaised }]}>
          <ThemedText style={styles.avatarText}>{initials}</ThemedText>
          <View style={[styles.editBadge, { backgroundColor: theme.primary }]}>
            <MaterialIcons name="edit" size={12} color="#FFFFFF" />
          </View>
        </View>
        <ThemedText type="subtitle" style={styles.name}>
          {displayName}
        </ThemedText>
        <ThemedText style={[styles.location, { color: theme.mutedText }]}>
          {isDoctor ? doctorProfile?.hospital ?? 'Kinshasa, DRC' : 'Kinshasa, DRC'}
        </ThemedText>
      </View>

      {!isAuthenticated ? (
        <EmptyStateCard
          icon="lock"
          title="Connexion requise"
          body="Connectez-vous pour synchroniser votre dossier medical et vos historiques."
          actionLabel="Retour a l accueil"
          onAction={() => router.replace('/')}
        />
      ) : null}

      {isAuthenticated && !hasProfile ? (
        <SurfaceCard tone="sky" style={styles.bannerCard}>
          <ThemedText type="subtitle">Completer le profil</ThemedText>
          <ThemedText style={{ color: theme.mutedText }}>
            Ajoutez vos informations medicales de base pour personnaliser le suivi clinique.
          </ThemedText>
          <AppButton title="Ouvrir le dossier" onPress={() => router.push('/profile')} />
        </SurfaceCard>
      ) : null}

      <View style={styles.statsRow}>
        {statBlocks.map((item) => (
          <SurfaceCard key={item.label} style={styles.statCard}>
            <ThemedText style={[styles.statLabel, { color: theme.mutedText }]}>{item.label}</ThemedText>
            <ThemedText style={[styles.statValue, { color: theme.primaryDeep }]}>{item.value}</ThemedText>
          </SurfaceCard>
        ))}
      </View>

      <View style={styles.detailStack}>
        {detailRows.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [
              styles.detailRow,
              {
                backgroundColor: theme.surface,
                opacity: pressed ? 0.93 : 1,
              },
            ]}>
            <View style={[styles.detailIcon, { backgroundColor: theme.accentSoft }]}>
              <MaterialIcons name={item.icon} size={18} color={theme.primaryDeep} />
            </View>
            <View style={styles.detailCopy}>
              <ThemedText style={[styles.detailLabel, { color: theme.mutedText }]}>{item.label}</ThemedText>
              <ThemedText style={styles.detailValue}>{item.value}</ThemedText>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={theme.mutedText} />
          </Pressable>
        ))}
      </View>

      {isDoctor ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Patients lies</ThemedText>
            <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>
              {doctorPatientsMeta?.total ?? doctorPatients.length} total
            </ThemedText>
          </View>

          {patientsError ? (
            <SurfaceCard tone="danger">
              <ThemedText style={{ color: theme.danger }}>{patientsError}</ThemedText>
            </SurfaceCard>
          ) : null}

          {patientsLoading ? (
            <SurfaceCard tone="soft">
              <ThemedText>Chargement des patients lies...</ThemedText>
            </SurfaceCard>
          ) : null}

          {!patientsLoading && doctorPatients.length === 0 ? (
            <EmptyStateCard
              icon="groups"
              title="Aucun patient lie"
              body="Le backend ne renvoie encore aucun patient pour ce medecin."
            />
          ) : (
            doctorPatients.slice(0, 3).map((patient) => {
              const name = `${patient.first_name} ${patient.last_name}`;

              return (
                <Pressable
                  key={patient.id}
                  onPress={() =>
                    router.push({
                      pathname: '/patient/[patientId]',
                      params: { patientId: patient.id, name, userId: patient.user_id },
                    })
                  }
                  style={({ pressed }) => [
                    styles.patientRow,
                    {
                      backgroundColor: theme.surface,
                      opacity: pressed ? 0.93 : 1,
                    },
                  ]}>
                  <View style={[styles.patientAvatar, { backgroundColor: theme.surfaceSoft }]}>
                    <ThemedText style={[styles.patientAvatarText, { color: theme.primaryDeep }]}>
                      {name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </ThemedText>
                  </View>
                  <View style={styles.patientCopy}>
                    <ThemedText style={styles.patientName}>{name}</ThemedText>
                    <ThemedText style={[styles.patientMeta, { color: theme.mutedText }]}>
                      {patient.gender} . {patient.blood_type || 'Groupe inconnu'}
                    </ThemedText>
                  </View>
                  <MaterialIcons name="chevron-right" size={20} color={theme.mutedText} />
                </Pressable>
              );
            })
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Historique medical</ThemedText>
            <ThemedText style={[styles.sectionMeta, { color: theme.mutedText }]}>
              {records.length} consultation(s)
            </ThemedText>
          </View>

          {recordsError ? (
            <SurfaceCard tone="danger">
              <ThemedText style={{ color: theme.danger }}>{recordsError}</ThemedText>
            </SurfaceCard>
          ) : null}

          {recordsLoading ? (
            <SurfaceCard tone="soft">
              <ThemedText>Chargement de l historique medical...</ThemedText>
            </SurfaceCard>
          ) : null}

          {!recordsLoading && records.length === 0 ? (
            <EmptyStateCard
              icon="folder-open"
              title="Aucune consultation pour le moment"
              body="Votre historique medical apparaitra ici des qu un medecin ajoutera une consultation."
            />
          ) : (
            [...records]
              .sort((left, right) => new Date(right.consultation_date).getTime() - new Date(left.consultation_date).getTime())
              .slice(0, 3)
              .map((record) => <MedicalRecordCard key={record.id} record={record} compact />)
          )}
        </View>
      )}

      <View style={styles.menuStack}>
        <MenuItem
          icon="description"
          label="Mon dossier medical"
          danger={false}
          onPress={() => router.push('/profile')}
        />
        {isDoctor ? (
          <MenuItem icon="groups" label="Mes patients" danger={false} onPress={() => router.push('/patients')} />
        ) : null}
        <MenuItem icon="settings" label="Settings" danger={false} onPress={() => router.push('/profile')} />
        <MenuItem icon="logout" label="Sign Out" danger onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

function MenuItem({
  icon,
  label,
  danger,
  onPress,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  danger: boolean;
  onPress: () => void;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        {
          backgroundColor: danger ? theme.dangerSoft : theme.surface,
          opacity: pressed ? 0.94 : 1,
        },
      ]}>
      <View style={[styles.menuIcon, { backgroundColor: danger ? 'rgba(197,31,46,0.12)' : theme.surfaceSoft }]}>
        <MaterialIcons name={icon} size={18} color={danger ? theme.danger : theme.primaryDeep} />
      </View>
      <ThemedText style={[styles.menuLabel, { color: danger ? theme.danger : theme.text }]}>{label}</ThemedText>
      <MaterialIcons name="chevron-right" size={20} color={theme.mutedText} />
    </Pressable>
  );
}

function calculateAge(dateValue: string) {
  const today = new Date();
  const birthDate = new Date(dateValue);

  if (Number.isNaN(birthDate.getTime())) {
    return 42;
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 136,
    gap: 18,
  },
  hero: {
    alignItems: 'center',
    gap: 4,
  },
  avatarWrap: {
    width: 94,
    height: 94,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
  },
  editBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    textAlign: 'center',
  },
  location: {
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
  },
  bannerCard: {
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    gap: 4,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  statValue: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
  },
  detailStack: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Layout.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  detailIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCopy: {
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  detailValue: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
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
  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Layout.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  patientAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientAvatarText: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
  patientCopy: {
    flex: 1,
    gap: 2,
  },
  patientName: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  patientMeta: {
    fontSize: 14,
    lineHeight: 18,
  },
  menuStack: {
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Layout.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
});
