import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
} from 'react-native';
import {ColorName, colors} from '../../theme/colors';
import {fontFamily, fontSize, fontWeight} from '../../theme/fonts';

export type CATextVariant =
  | 'h1'
  | 'h2'
  | 'title'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'label';

export interface CATextProps extends TextProps {
  variant?: CATextVariant;
  color?: ColorName;
  size?: keyof typeof fontSize;
  weight?: keyof typeof fontWeight;
  family?: keyof typeof fontFamily;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

const variantStyles = StyleSheet.create<Record<CATextVariant, TextStyle>>({
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    lineHeight: 32,
  },
  h2: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    lineHeight: 28,
  },
  title: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    lineHeight: 16,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: 18,
  },
});

const weightToFamily: Record<keyof typeof fontWeight, string> = {
  regular: fontFamily.regular,
  medium: fontFamily.medium,
  semibold: fontFamily.medium,
  bold: fontFamily.bold,
};

export const CAText: React.FC<CATextProps> = ({
  variant = 'body',
  color = 'text',
  size,
  weight,
  family,
  align,
  style,
  children,
  ...rest
}) => {
  const overrideStyle: TextStyle = {
    color: colors[color],
    ...(size !== undefined && {fontSize: fontSize[size]}),
    ...(weight !== undefined && {
      fontWeight: fontWeight[weight],
      fontFamily: family ? fontFamily[family] : weightToFamily[weight],
    }),
    ...(family !== undefined &&
      weight === undefined && {fontFamily: fontFamily[family]}),
    ...(align !== undefined && {textAlign: align}),
  };

  return (
    <Text style={[variantStyles[variant], overrideStyle, style]} {...rest}>
      {children}
    </Text>
  );
};

export default CAText;
