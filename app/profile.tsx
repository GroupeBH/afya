import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { AppButton } from '@/components/app-button';
import { AppTextInput } from '@/components/app-text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Layout } from '@/constants/theme';
import { selectAccessToken, selectAuth, selectIsAuthenticated } from '@/features/auth/auth-slice';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { selectMyDoctorProfile, selectMyPatientProfile } from '@/services/redux-query/selectors';
import {
  createDoctorProfileWithReduxQuery,
  createPatientProfileWithReduxQuery,
  fetchMyDoctorProfile,
  fetchMyPatientProfile,
} from '@/services/redux-query/operations';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = Colors[useColorScheme() ?? 'light'];
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patientProfile = useAppSelector(selectMyPatientProfile);
  const doctorProfile = useAppSelector(selectMyDoctorProfile);
  const currentUser = auth.user;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('female');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelationship, setContactRelationship] = useState('');

  const [specialty, setSpecialty] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [hospital, setHospital] = useState('');
  const [experience, setExperience] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !currentUser || !accessToken) {
      return;
    }

    void (async () => {
      try {
        if (currentUser.role === 'PATIENT') {
          await fetchMyPatientProfile(dispatch, accessToken);
        } else if (currentUser.role === 'DOCTOR') {
          await fetchMyDoctorProfile(dispatch, accessToken);
        }
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : 'Impossible de charger le profil.'
        );
      }
    })();
  }, [accessToken, currentUser, dispatch, isAuthenticated]);

  async function handleCreateProfile() {
    if (!auth.user || !accessToken) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      if (auth.user.role === 'PATIENT') {
        await createPatientProfileWithReduxQuery(dispatch, accessToken, {
          first_name: firstName,
          last_name: lastName,
          date_of_birth: dateOfBirth,
          gender,
          blood_type: bloodType || undefined,
          allergies: splitCsv(allergies),
          chronic_conditions: splitCsv(conditions),
          emergency_contact:
            contactName && contactPhone && contactRelationship
              ? {
                  name: contactName,
                  phone: contactPhone,
                  relationship: contactRelationship,
                }
              : undefined,
        });
      } else {
        await createDoctorProfileWithReduxQuery(dispatch, accessToken, {
          first_name: firstName,
          last_name: lastName,
          specialty,
          license_number: licenseNumber,
          hospital,
          years_of_experience: Number(experience || '0'),
        });
      }
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Impossible de creer le profil.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated || !auth.user) {
    return (
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
        <Stack.Screen options={{ title: 'Profil' }} />
        <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
          <ThemedText type="subtitle">Connexion requise</ThemedText>
          <ThemedText style={{ color: theme.mutedText }}>
            Reviens a l accueil pour te connecter au backend Afya.
          </ThemedText>
          <AppButton title="Retour accueil" onPress={() => router.replace('/')} />
        </ThemedView>
      </ScrollView>
    );
  }

  const hasProfile = auth.user.role === 'PATIENT' ? Boolean(patientProfile) : Boolean(doctorProfile);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: 'Mon profil' }} />

      <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
        <ThemedText type="subtitle">Compte</ThemedText>
        <ProfileLine label="Telephone" value={auth.user.phone} />
        <ProfileLine label="Role" value={auth.user.role} />
      </ThemedView>

      {hasProfile ? (
        <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
          <ThemedText type="subtitle">Profil metier</ThemedText>

          {auth.user.role === 'PATIENT' && patientProfile ? (
            <>
              <ProfileLine label="Nom" value={`${patientProfile.first_name} ${patientProfile.last_name}`} />
              <ProfileLine label="Naissance" value={patientProfile.date_of_birth} />
              <ProfileLine label="Genre" value={patientProfile.gender} />
              <ProfileLine label="Groupe sanguin" value={patientProfile.blood_type || 'Non renseigne'} />
              <ProfileLine
                label="Allergies"
                value={patientProfile.allergies?.join(', ') || 'Aucune'}
              />
              <ProfileLine
                label="Conditions chroniques"
                value={patientProfile.chronic_conditions?.join(', ') || 'Aucune'}
              />
              <ProfileLine
                label="Contact urgence"
                value={
                  patientProfile.emergency_contact
                    ? `${patientProfile.emergency_contact.name} - ${patientProfile.emergency_contact.phone}`
                    : 'Non renseigne'
                }
              />
            </>
          ) : null}

          {auth.user.role === 'DOCTOR' && doctorProfile ? (
            <>
              <ProfileLine label="Nom" value={`${doctorProfile.first_name} ${doctorProfile.last_name}`} />
              <ProfileLine label="Specialite" value={doctorProfile.specialty} />
              <ProfileLine label="Numero de licence" value={doctorProfile.license_number} />
              <ProfileLine label="Hopital" value={doctorProfile.hospital} />
              <ProfileLine
                label="Experience"
                value={`${doctorProfile.years_of_experience} an(s)`}
              />
              <AppButton title="Voir mes patients" onPress={() => router.push('/patients')} />
            </>
          ) : null}
        </ThemedView>
      ) : (
        <ThemedView style={[styles.card, { backgroundColor: theme.surface }]}>
          <ThemedText type="subtitle">Completer le profil</ThemedText>
          <ThemedText style={{ color: theme.mutedText }}>
            Ce profil est necessaire pour exploiter les parcours cliniques du backend.
          </ThemedText>

          <AppTextInput label="Prenom" value={firstName} onChangeText={setFirstName} />
          <AppTextInput label="Nom" value={lastName} onChangeText={setLastName} />

          {auth.user.role === 'PATIENT' ? (
            <>
              <AppTextInput
                label="Date de naissance"
                hint="Format attendu: 1994-03-22"
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
              />
              <AppTextInput
                label="Genre"
                hint="female, male ou other"
                value={gender}
                onChangeText={setGender}
              />
              <AppTextInput label="Groupe sanguin" value={bloodType} onChangeText={setBloodType} />
              <AppTextInput
                label="Allergies"
                hint="Separe par des virgules"
                value={allergies}
                onChangeText={setAllergies}
              />
              <AppTextInput
                label="Conditions chroniques"
                hint="Separe par des virgules"
                value={conditions}
                onChangeText={setConditions}
              />
              <AppTextInput
                label="Contact urgence - nom"
                value={contactName}
                onChangeText={setContactName}
              />
              <AppTextInput
                label="Contact urgence - telephone"
                value={contactPhone}
                onChangeText={setContactPhone}
              />
              <AppTextInput
                label="Contact urgence - lien"
                value={contactRelationship}
                onChangeText={setContactRelationship}
              />
            </>
          ) : (
            <>
              <AppTextInput label="Specialite" value={specialty} onChangeText={setSpecialty} />
              <AppTextInput
                label="Numero de licence"
                value={licenseNumber}
                onChangeText={setLicenseNumber}
              />
              <AppTextInput label="Hopital" value={hospital} onChangeText={setHospital} />
              <AppTextInput
                label="Annees d experience"
                value={experience}
                onChangeText={setExperience}
                keyboardType="number-pad"
              />
            </>
          )}

          {error ? (
            <ThemedView style={[styles.errorBox, { backgroundColor: theme.errorSurface }]}>
              <ThemedText style={{ color: theme.error }}>{error}</ThemedText>
            </ThemedView>
          ) : null}

          <AppButton
            title="Enregistrer le profil"
            onPress={handleCreateProfile}
            loading={submitting}
            disabled={!firstName.trim() || !lastName.trim()}
          />
        </ThemedView>
      )}
    </ScrollView>
  );
}

function ProfileLine({ label, value }: { label: string; value: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.row}>
      <ThemedText type="defaultSemiBold">{label}</ThemedText>
      <ThemedText style={[styles.rowValue, { color: theme.mutedText }]}>{value}</ThemedText>
    </View>
  );
}

function splitCsv(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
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
  rowValue: {
    flex: 1,
    textAlign: 'right',
  },
  errorBox: {
    borderRadius: Layout.radius.sm,
    padding: Layout.spacing.sm,
  },
});
