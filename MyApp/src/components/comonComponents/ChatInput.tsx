import React, { useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fontFamily, fontSize } from '../../theme/fonts';
import CAText from './CAText';

export interface ChatInputProps {
  onSend: (message: string) => void;
  value?: string;
  onChangeText?: (text: string) => void;
  onStop?: () => void;
  isStreaming?: boolean;
  placeholder?: string;
  disabled?: boolean;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  value,
  onChangeText,
  onStop,
  isStreaming = false,
  placeholder = 'Write your own action...',
  disabled = false,
  bottomInset = 0,
  style,
}) => {
  const [localText, setLocalText] = useState('');
  const isControlled = value !== undefined && onChangeText !== undefined;
  const text = isControlled ? value : localText;
  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && !disabled;
  const showStop = isStreaming && Boolean(onStop) && trimmed.length === 0;

  const handleChangeText = (next: string) => {
    if (isControlled) {
      onChangeText(next);
    } else {
      setLocalText(next);
    }
  };

  const handleSend = () => {
    if (!canSend) {
      return;
    }
    onSend(trimmed);
    handleChangeText('');
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(bottomInset, 14) },
        style,
      ]}>
      <TextInput
        value={text}
        onChangeText={handleChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline
        returnKeyType="send"
        onSubmitEditing={handleSend}
        blurOnSubmit
        style={styles.input}
      />

      {showStop ? (
        <Pressable
          accessibilityRole="button"
          onPress={onStop}
          style={({ pressed }) => [
            styles.stopButton,
            pressed && styles.pressed,
          ]}>
          <View style={styles.stopIcon} />
          <CAText variant="label" color="danger" weight="semibold">
            Stop
          </CAText>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          disabled={!canSend}
          onPress={handleSend}
          style={({ pressed }) => [
            styles.sendButton,
            !canSend && styles.sendButtonDisabled,
            pressed && canSend && styles.pressed,
          ]}>
          <CAText variant="label" color="white" weight="semibold">
            Send
          </CAText>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    backgroundColor: colors.surfaceInput,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 21,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.text,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
  },
  sendButton: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 21,
    backgroundColor: colors.purpleStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  stopButton: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.danger,
    borderWidth: 1,
  },
  stopIcon: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
});

export default ChatInput;
