import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = TextInputProps & {
  label: string;
  hint?: string;
};

export function AppTextInput({ label, hint, style, ...props }: Props) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <ThemedText style={[styles.label, { color: theme.mutedText }]}>{label}</ThemedText>
      <TextInput
        placeholderTextColor={theme.mutedText}
        selectionColor={theme.primary}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            backgroundColor: theme.surfaceRaised,
            borderColor: focused ? theme.primary : 'transparent',
            color: theme.text,
          },
          props.multiline ? styles.multilineInput : undefined,
          style,
        ]}
        textAlignVertical={props.multiline ? 'top' : 'center'}
        {...props}
      />
      {hint ? <ThemedText style={[styles.hint, { color: theme.mutedText }]}>{hint}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  input: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 0,
    borderBottomWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 120,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
  },
});
