import { MaterialIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Layout, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type CardTone = 'default' | 'soft' | 'mint' | 'sky' | 'danger';
type ChipTone = 'neutral' | 'success' | 'warning' | 'danger';

export function BrandHeader({ languageLabel = 'FR/LN' }: { languageLabel?: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.brandRow}>
      <View style={styles.brandBlock}>
        <MaterialIcons name="spa" size={18} color={theme.primaryDeep} />
        <ThemedText style={styles.brandText}>Afya</ThemedText>
      </View>
      <ThemedText style={[styles.languageText, { color: theme.mutedText }]}>{languageLabel}</ThemedText>
    </View>
  );
}

export function SurfaceCard({
  children,
  style,
  tone = 'default',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: CardTone;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  const backgroundColor =
    tone === 'soft'
      ? theme.surfaceSoft
      : tone === 'mint'
        ? theme.accentSoft
        : tone === 'sky'
          ? theme.infoSurface
          : tone === 'danger'
            ? theme.dangerSoft
            : theme.surface;

  return <View style={[styles.card, Shadows.card, { backgroundColor }, style]}>{children}</View>;
}

export function StatusChip({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: ChipTone;
  icon?: keyof typeof MaterialIcons.glyphMap;
}) {
  const theme = Colors[useColorScheme() ?? 'light'];

  const chipStyle =
    tone === 'success'
      ? { backgroundColor: theme.primarySoft, color: theme.primaryDeep }
      : tone === 'warning'
        ? { backgroundColor: theme.warningSurface, color: theme.warningText }
        : tone === 'danger'
          ? { backgroundColor: theme.dangerSoft, color: theme.danger }
          : { backgroundColor: theme.surfaceRaised, color: theme.text };

  return (
    <View style={[styles.chip, { backgroundColor: chipStyle.backgroundColor }]}>
      {icon ? <MaterialIcons name={icon} size={14} color={chipStyle.color} /> : null}
      <ThemedText style={[styles.chipLabel, { color: chipStyle.color }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  languageText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  card: {
    borderRadius: Layout.radius.md,
    padding: Layout.spacing.lg,
  },
  chip: {
    minHeight: 32,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
