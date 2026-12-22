import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import CAButton from './CAButton';
import CAText from './CAText';

export interface OfflineStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryTitle?: string;
  style?: StyleProp<ViewStyle>;
}

const OfflineState: React.FC<OfflineStateProps> = ({
  title = "You're Offline",
  message = 'Check your internet connection and try again to load stories.',
  onRetry,
  retryTitle = 'Retry',
  style,
}) => {
  return (
    <View style={[styles.centered, style]}>
      <View style={styles.card}>
        <View style={styles.iconBadge}>
          <CAText variant="title" color="danger" weight="bold">
            !
          </CAText>
        </View>
        <CAText variant="title" align="center" style={styles.title}>
          {title}
        </CAText>
        <CAText
          variant="bodySmall"
          color="textSecondary"
          align="center"
          style={styles.message}>
          {message}
        </CAText>
        {onRetry ? (
          <CAButton
            title={retryTitle}
            variant="primary"
            size="md"
            onPress={onRetry}
            style={styles.retryButton}
          />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.danger,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  title: {
    marginBottom: 8,
  },
  message: {
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    alignSelf: 'center',
    minWidth: 140,
  },
});

export default OfflineState;
