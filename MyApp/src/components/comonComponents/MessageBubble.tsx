import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { ColorName, colors } from '../../theme/colors';
import { CAText } from './CAText';

export type MessageBubbleRole = 'user' | 'assistant' | 'system';
export type MessageBubbleStatus = 'sending' | 'sent' | 'error';

export interface MessageBubbleProps {
  message: string;
  role?: MessageBubbleRole;
  senderName?: string;
  timestamp?: string;
  status?: MessageBubbleStatus;
  isStreaming?: boolean;
  onLongPress?: () => void;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const textColorByRole: Record<MessageBubbleRole, ColorName> = {
  user: 'white',
  assistant: 'text',
  system: 'teal',
};

const timestampColorByRole: Record<MessageBubbleRole, ColorName> = {
  user: 'textSecondary',
  assistant: 'textMuted',
  system: 'textMuted',
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  role = 'assistant',
  senderName,
  timestamp,
  status,
  isStreaming = false,
  onLongPress,
  onRetry,
  style,
  textStyle,
}) => {
  const isError = status === 'error';
  const isSystem = role === 'system';

  const bubbleContent = (
    <>
      {senderName && !isSystem ? (
        <CAText
          variant="caption"
          weight="semibold"
          color={role === 'user' ? 'text' : 'purple'}
          style={styles.senderName}>
          {senderName}
        </CAText>
      ) : null}

      <CAText
        variant={isSystem ? 'caption' : 'bodySmall'}
        color={textColorByRole[role]}
        align={isSystem ? 'center' : 'left'}
        style={textStyle}>
        {message}
      </CAText>

      {(timestamp || status === 'sending' || isStreaming || isError) && (
        <View
          style={[
            styles.metaRow,
            isSystem && styles.metaRowCentered,
          ]}>
          {isStreaming || status === 'sending' ? (
            <ActivityIndicator
              size="small"
              color={colors[timestampColorByRole[role]]}
              style={styles.statusSpinner}
            />
          ) : null}

          {timestamp ? (
            <CAText variant="caption" color={timestampColorByRole[role]}>
              {timestamp}
            </CAText>
          ) : null}

          {isError ? (
            <Pressable
              accessibilityRole="button"
              disabled={!onRetry}
              onPress={onRetry}
              hitSlop={8}
              style={styles.retryButton}>
              <CAText variant="caption" weight="semibold" color="danger">
                {onRetry ? 'Failed · Retry' : 'Failed'}
              </CAText>
            </Pressable>
          ) : null}
        </View>
      )}
    </>
  );

  const rowStyle = [
    styles.row,
    role === 'user' && styles.rowUser,
    role === 'assistant' && styles.rowAssistant,
    isSystem && styles.rowSystem,
  ];

  const bubbleStyle = [
    styles.bubble,
    role === 'user' && styles.bubbleUser,
    role === 'assistant' && styles.bubbleAssistant,
    isSystem && styles.bubbleSystem,
    isError && styles.bubbleError,
    style,
  ];

  return (
    <View style={rowStyle}>
      {onLongPress ? (
        <Pressable
          onLongPress={onLongPress}
          style={({ pressed }) => [bubbleStyle, pressed && styles.pressed]}>
          {bubbleContent}
        </Pressable>
      ) : (
        <View style={bubbleStyle}>{bubbleContent}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    width: '100%',
    marginVertical: 4,
    paddingHorizontal: 12,
  },
  rowUser: {
    alignItems: 'flex-end',
  },
  rowAssistant: {
    alignItems: 'flex-start',
  },
  rowSystem: {
    alignItems: 'center',
  },
  bubble: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    maxWidth: '82%',
    backgroundColor: colors.purpleStrong,
    borderColor: colors.transparent,
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    maxWidth: '85%',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderSubtle,
    borderBottomLeftRadius: 4,
  },
  bubbleSystem: {
    maxWidth: '90%',
    backgroundColor: colors.tealSoft,
    borderColor: colors.borderSubtle,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  bubbleError: {
    borderColor: colors.danger,
  },
  senderName: {
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 6,
    gap: 6,
  },
  metaRowCentered: {
    justifyContent: 'center',
  },
  statusSpinner: {
    transform: [{ scale: 0.7 }],
  },
  retryButton: {
    marginLeft: 4,
  },
  pressed: {
    opacity: 0.85,
  },
});

export default MessageBubble;
