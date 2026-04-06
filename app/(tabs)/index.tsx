import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { BrandHeader, StatusChip, SurfaceCard } from '@/components/afya-primitives';
import { AppButton } from '@/components/app-button';
import { AppTextInput } from '@/components/app-text-input';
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
import { selectMyDoctorProfile, selectMyPatientProfile } from '@/services/redux-query/selectors';
import {
  fetchMyDoctorProfile,
  fetchMyPatientProfile,
  loadCurrentUserWithReduxQuery,
  loginWithReduxQuery,
  logoutWithReduxQuery,
  registerWithReduxQuery,
} from '@/services/redux-query/operations';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type AuthMode = 'login' | 'register';
type RoleMode = 'PATIENT' | 'DOCTOR';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const dispatch = useAppDispatch();

  const auth = useAppSelector(selectAuth);
  const accessToken = useAppSelector(selectAccessToken);
  const refreshToken = useAppSelector(selectRefreshToken);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const patientProfile = useAppSelector(selectMyPatientProfile);
  const doctorProfile = useAppSelector(selectMyDoctorProfile);

  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<RoleMode>('PATIENT');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const user = await loadCurrentUserWithReduxQuery(dispatch, accessToken);

        if (cancelled) {
          return;
        }

        if (user.role === 'PATIENT') {
          await fetchMyPatientProfile(dispatch, accessToken);
        }

        if (user.role === 'DOCTOR') {
          await fetchMyDoctorProfile(dispatch, accessToken);
        }
      } catch {
        // Auth slice already stores the error state for the UI.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accessToken, dispatch, isAuthenticated]);

  async function handleSubmit() {
    try {
      if (mode === 'login') {
        await loginWithReduxQuery(dispatch, { phone, password });
        return;
      }

      await registerWithReduxQuery(dispatch, { phone, password, role });
    } catch {
      // Auth errors are surfaced through the auth slice.
    }
  }

  async function handleLogout() {
    if (!accessToken) {
      dispatch(clearSession());
      return;
    }

    await logoutWithReduxQuery(dispatch, accessToken, refreshToken);
  }

  const displayName =
    patientProfile?.first_name ?? doctorProfile?.first_name ?? (isAuthenticated ? 'Jean-Luc' : 'Visiteur');

  const profileReady = auth.user?.role === 'PATIENT' ? Boolean(patientProfile) : Boolean(doctorProfile);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <BrandHeader />

      <View style={styles.titleBlock}>
        <ThemedText style={[styles.greeting, { color: theme.mutedText }]}>Bonjour, {displayName}</ThemedText>
        <ThemedText type="title" style={styles.title}>
          Comment allez-vous ?
        </ThemedText>
        <StatusChip
          label={isAuthenticated ? 'Suivi connecte' : 'Mode apercu'}
          tone={isAuthenticated ? 'success' : 'neutral'}
          icon={isAuthenticated ? 'verified-user' : 'visibility'}
        />
      </View>

      <QuickActionCard
        icon="medical-services"
        title="URGENCE"
        description="Appel immediat aux secours"
        titleColor={theme.danger}
        iconBackground={theme.danger}
        iconColor="#FFFFFF"
        onPress={() => router.push('/modal')}
      />

      <QuickActionCard
        icon="health-and-safety"
        title="ANALYSE"
        description="Demarrer une analyse de symptomes"
        titleColor={theme.primary}
        iconBackground={theme.primary}
        iconColor="#FFFFFF"
        backgroundColor={theme.surfaceSoft}
        onPress={() => router.push('/explore')}
      />

      <SurfaceCard style={styles.visitCard}>
        <ThemedText style={[styles.sectionLabel, { color: theme.mutedText }]}>DERNIERE VISITE</ThemedText>
        <View style={styles.visitRow}>
          <View style={[styles.avatar, { backgroundColor: theme.secondarySoft }]}>
            <MaterialIcons name="person" size={26} color={theme.primaryDeep} />
          </View>
          <View style={styles.visitCopy}>
            <ThemedText style={styles.visitName}>Dr. Amina Mutombo</ThemedText>
            <View style={styles.visitMeta}>
              <View style={[styles.visitDot, { backgroundColor: theme.primary }]} />
              <ThemedText style={[styles.visitTime, { color: theme.mutedText }]}>Il y a 3 jours</ThemedText>
            </View>
          </View>
          <MaterialIcons name="chevron-right" size={22} color={theme.mutedText} />
        </View>
      </SurfaceCard>

      <View style={styles.insightGrid}>
        <SurfaceCard tone="sky" style={styles.insightCard}>
          <View style={[styles.insightIcon, { backgroundColor: theme.overlay }]}>
            <MaterialIcons name="vaccines" size={18} color={theme.primaryDeep} />
          </View>
          <ThemedText style={styles.insightTitle}>Vaccinations a jour</ThemedText>
          <ThemedText style={[styles.insightBody, { color: theme.mutedText }]}>
            Prochain rappel : Octobre 2024
          </ThemedText>
        </SurfaceCard>

        <SurfaceCard tone="mint" style={styles.insightCard}>
          <View style={[styles.insightIcon, { backgroundColor: theme.overlay }]}>
            <MaterialIcons name="monitor-heart" size={18} color={theme.primaryDeep} />
          </View>
          <ThemedText style={styles.insightTitle}>Signes vitaux</ThemedText>
          <ThemedText style={[styles.insightBody, { color: theme.mutedText }]}>
            Stable . Tension 12/8
          </ThemedText>
        </SurfaceCard>
      </View>

      <Pressable
        onPress={() => router.push('/explore')}
        style={({ pressed }) => [
          styles.articleCard,
          {
            backgroundColor: theme.primaryDeep,
            opacity: pressed ? 0.92 : 1,
          },
        ]}>
        <View style={[styles.articleGlowLarge, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
        <View style={[styles.articleGlowSmall, { backgroundColor: 'rgba(116,226,210,0.22)' }]} />
        <ThemedText style={styles.articleTitle}>Conseils Sante : Prevenir le Paludisme</ThemedText>
        <View style={[styles.articleCta, { backgroundColor: theme.overlay }]}>
          <ThemedText style={[styles.articleCtaText, { color: theme.primaryDeep }]}>Lire l article</ThemedText>
        </View>
      </Pressable>

      {!isAuthenticated ? (
        <SurfaceCard tone="soft" style={styles.authCard}>
          <View style={styles.modeRow}>
            <SegmentToggle
              label="Connexion"
              active={mode === 'login'}
              onPress={() => setMode('login')}
            />
            <SegmentToggle
              label="Inscription"
              active={mode === 'register'}
              onPress={() => setMode('register')}
            />
          </View>

          <View style={styles.authCopy}>
            <ThemedText type="subtitle">
              {mode === 'login' ? 'Connexion securisee' : 'Creer votre compte Afya'}
            </ThemedText>
            <ThemedText style={{ color: theme.mutedText }}>
              Le backend actuel fonctionne avec telephone + mot de passe. Le flux OTP viendra ensuite.
            </ThemedText>
          </View>

          <AppTextInput
            label="Telephone"
            placeholder="+243900000001"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoCapitalize="none"
          />
          <AppTextInput
            label="Mot de passe"
            placeholder="StrongPass123!"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          {mode === 'register' ? (
            <View style={styles.modeRow}>
              <SegmentToggle label="Patient" active={role === 'PATIENT'} onPress={() => setRole('PATIENT')} />
              <SegmentToggle label="Medecin" active={role === 'DOCTOR'} onPress={() => setRole('DOCTOR')} />
            </View>
          ) : null}

          {auth.error ? (
            <View style={[styles.errorBox, { backgroundColor: theme.errorSurface }]}>
              <ThemedText style={{ color: theme.error }}>{auth.error}</ThemedText>
            </View>
          ) : null}

          <AppButton
            title={mode === 'login' ? 'Se connecter' : 'Creer le compte'}
            onPress={handleSubmit}
            loading={auth.status === 'loading'}
            disabled={!phone.trim() || !password.trim()}
          />
        </SurfaceCard>
      ) : (
        <SurfaceCard tone="soft" style={styles.authCard}>
          <View style={styles.authCopy}>
            <ThemedText type="subtitle">Votre espace est synchronise</ThemedText>
            <ThemedText style={{ color: theme.mutedText }}>
              Le compte est connecte au backend et pret pour le suivi patient.
            </ThemedText>
          </View>

          <SessionLine label="Telephone" value={auth.user?.phone ?? '-'} />
          <SessionLine label="Role" value={auth.user?.role ?? '-'} />
          <SessionLine label="Profil metier" value={profileReady ? 'Pret' : 'A completer'} />

          <View style={styles.actionStack}>
            <AppButton title="Mon profil" onPress={() => router.push('/profile-tab')} />
            {!profileReady ? (
              <AppButton title="Completer le dossier" onPress={() => router.push('/profile')} variant="secondary" />
            ) : null}
            {auth.user?.role === 'DOCTOR' ? (
              <AppButton title="Mes patients" onPress={() => router.push('/patients')} variant="secondary" />
            ) : null}
            <AppButton title="Se deconnecter" onPress={handleLogout} variant="ghost" />
          </View>
        </SurfaceCard>
      )}
    </ScrollView>
  );
}

function QuickActionCard({
  icon,
  title,
  description,
  titleColor,
  iconBackground,
  iconColor,
  onPress,
  backgroundColor,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
  titleColor: string;
  iconBackground: string;
  iconColor: string;
  onPress: () => void;
  backgroundColor?: string;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        {
          backgroundColor: backgroundColor ?? theme.surface,
          opacity: pressed ? 0.93 : 1,
        },
      ]}>
      <View style={[styles.quickActionIcon, { backgroundColor: iconBackground }]}>
        <MaterialIcons name={icon} size={28} color={iconColor} />
      </View>
      <ThemedText style={[styles.quickActionTitle, { color: titleColor }]}>{title}</ThemedText>
      <ThemedText style={[styles.quickActionBody, { color: theme.mutedText }]}>{description}</ThemedText>
    </Pressable>
  );
}

function SegmentToggle({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.segmentToggle,
        {
          backgroundColor: active ? theme.surface : theme.surfaceRaised,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <ThemedText style={[styles.segmentLabel, { color: active ? theme.primaryDeep : theme.mutedText }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function SessionLine({ label, value }: { label: string; value: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.sessionLine}>
      <ThemedText type="defaultSemiBold">{label}</ThemedText>
      <ThemedText style={{ color: theme.mutedText }}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 136,
    gap: 16,
  },
  titleBlock: {
    gap: 10,
    marginTop: 6,
  },
  greeting: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  title: {
    maxWidth: 260,
  },
  quickAction: {
    alignItems: 'center',
    borderRadius: Layout.radius.md,
    paddingHorizontal: Layout.spacing.lg,
    paddingVertical: Layout.spacing.xl,
    gap: 10,
  },
  quickActionIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '800',
  },
  quickActionBody: {
    textAlign: 'center',
  },
  visitCard: {
    gap: 14,
  },
  sectionLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  visitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitCopy: {
    flex: 1,
    gap: 6,
  },
  visitName: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  visitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  visitDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  visitTime: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  insightGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  insightCard: {
    flex: 1,
    minHeight: 156,
    gap: 12,
  },
  insightIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightTitle: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
  },
  insightBody: {
    fontSize: 14,
    lineHeight: 18,
  },
  articleCard: {
    overflow: 'hidden',
    borderRadius: Layout.radius.md,
    minHeight: 140,
    padding: Layout.spacing.lg,
    justifyContent: 'space-between',
  },
  articleGlowLarge: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 220,
    top: -70,
    right: -40,
  },
  articleGlowSmall: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 150,
    left: -20,
    bottom: -60,
  },
  articleTitle: {
    color: '#FFFFFF',
    maxWidth: 240,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
  },
  articleCta: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  articleCtaText: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  authCard: {
    gap: 16,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segmentToggle: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  segmentLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
  },
  authCopy: {
    gap: 6,
  },
  errorBox: {
    borderRadius: 18,
    padding: 14,
  },
  sessionLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  actionStack: {
    gap: 10,
  },
});
