import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: Props) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const isDisabled = disabled || loading;

  const variantStyle =
    variant === 'primary'
      ? {
          backgroundColor: isDisabled ? theme.surfaceRaised : theme.primary,
          borderColor: 'transparent',
          textColor: '#FFFFFF',
          shadowStyle: Shadows.subtle,
        }
      : variant === 'secondary'
        ? {
            backgroundColor: theme.surface,
            borderColor: 'transparent',
            textColor: theme.primaryDeep,
            shadowStyle: Shadows.subtle,
          }
        : {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            textColor: theme.primary,
            shadowStyle: undefined,
          };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        variantStyle.shadowStyle,
        {
          backgroundColor: variantStyle.backgroundColor,
          borderColor: variantStyle.borderColor,
          opacity: isDisabled ? 0.72 : pressed ? 0.9 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={variantStyle.textColor} />
      ) : (
        <ThemedText style={[styles.label, { color: variantStyle.textColor }]}>{title}</ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 0,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
});
