import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { ColorName, colors } from '../../theme/colors';
import { fontSize } from '../../theme/fonts';
import { CAText } from './CAText';

export type CAButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type CAButtonSize = 'sm' | 'md' | 'lg';

export interface CAButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: CAButtonVariant;
  size?: CAButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const textColorByVariant: Record<CAButtonVariant, ColorName> = {
  primary: 'white',
  secondary: 'purple',
  outline: 'text',
  ghost: 'textSecondary',
  danger: 'white',
};

const sizeContainerStyles = StyleSheet.create<Record<CAButtonSize, ViewStyle>>({
  sm: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  md: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  lg: {
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 14,
  },
});

const sizeFontMap: Record<CAButtonSize, keyof typeof fontSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'md',
};

const variantContainerStyles = StyleSheet.create<
  Record<CAButtonVariant, ViewStyle>
>({
  primary: {
    backgroundColor: colors.purpleStrong,
    borderColor: colors.transparent,
  },
  secondary: {
    backgroundColor: colors.purpleSoft,
    borderColor: colors.purple,
  },
  outline: {
    backgroundColor: colors.transparent,
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: colors.transparent,
    borderColor: colors.transparent,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.transparent,
  },
});

export const CAButton: React.FC<CAButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  ...rest
}) => {
  const isDisabled = disabled || loading;
  const resolvedTextColor: ColorName = isDisabled
    ? 'textDisabled'
    : textColorByVariant[variant];

  const isBorderless = variant === 'ghost' || variant === 'outline';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        sizeContainerStyles[size],
        variantContainerStyles[variant],
        fullWidth && styles.fullWidth,
        isDisabled &&
        (isBorderless ? styles.disabledBorderless : styles.disabledFilled),
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator size="small" color={colors[resolvedTextColor]} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
          <CAText
            variant="label"
            color={resolvedTextColor}
            size={sizeFontMap[size]}
            weight="semibold"
            style={[styles.label, textStyle]}>
            {title}
          </CAText>
          {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  label: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
  disabledFilled: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderSubtle,
  },
  disabledBorderless: {
    borderColor: colors.borderSubtle,
    opacity: 0.65,
  },
});

export default CAButton;
