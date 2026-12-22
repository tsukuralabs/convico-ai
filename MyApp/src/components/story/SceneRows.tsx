import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';
import {Choice} from '../../services/api';
import {SceneSegment, SceneStatus} from '../../store/messageSlice';
import {colors} from '../../theme/colors';
import CAText from '../comonComponents/CAText';

export const getBadgeLabel = (segment: SceneSegment): string => {
  const trimmedAvatar = segment.speakerAvatar.trim();
  if (/^[A-Za-z0-9]$/.test(trimmedAvatar)) {
    return trimmedAvatar.toUpperCase();
  }
  return segment.speakerName.trim().charAt(0).toUpperCase();
};

export interface SceneHeaderRowProps {
  sceneNumber: number;
  actionLabel: string;
}

export const SceneHeaderRow = React.memo<SceneHeaderRowProps>(
  ({sceneNumber, actionLabel}) => (
    <View style={styles.cardTop}>
      <View style={styles.actionRow}>
        <CAText
          variant="caption"
          color="teal"
          weight="bold"
          style={styles.youTag}>
          YOU
        </CAText>
        <CAText
          variant="bodySmall"
          color="textSecondary"
          numberOfLines={2}
          style={styles.actionLabel}>
          {actionLabel}
        </CAText>
        <CAText variant="caption" color="textMuted" style={styles.sceneBadge}>
          {`Scene ${sceneNumber}`}
        </CAText>
      </View>
      <View style={styles.divider} />
    </View>
  ),
);

export const SceneLoadingRow = React.memo(() => (
  <View style={styles.cardBody}>
    <View style={styles.loadingRow}>
      <ActivityIndicator size="small" color={colors.purple} />
      <CAText variant="bodySmall" color="textMuted">
        Writing scene...
      </CAText>
    </View>
  </View>
));

export interface SceneSegmentRowProps {
  segment: SceneSegment;
  isActive: boolean;
}

export const SceneSegmentRow = React.memo<SceneSegmentRowProps>(
  ({segment, isActive}) => {
    const isNarrator = segment.speakerRole === 'narrator';
    const badgeColor = isNarrator ? colors.teal : colors.purple;
    const badgeSoft = isNarrator ? colors.tealSoft : colors.purpleSoft;
    const badgeLetter = getBadgeLabel(segment);

    return (
      <View style={styles.cardBody}>
        <View
          style={[styles.segmentBlock, !isNarrator && styles.characterSegment]}>
          <View style={styles.speakerRow}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: badgeSoft,
                  borderColor: badgeColor,
                },
              ]}>
              <CAText
                variant="caption"
                color={isNarrator ? 'teal' : 'purple'}
                weight="semibold"
                style={styles.avatarText}>
                {badgeLetter}
              </CAText>
            </View>

            <CAText
              variant="label"
              color={isNarrator ? 'teal' : 'purple'}
              weight="semibold"
              numberOfLines={1}
              style={styles.speakerName}>
              {segment.speakerName}
            </CAText>

            {isActive ? (
              <ActivityIndicator size="small" color={badgeColor} />
            ) : null}
          </View>

          <CAText
            variant="body"
            color={isNarrator ? 'text' : 'textSecondary'}
            selectable
            style={isNarrator ? styles.narrativeText : styles.dialogueText}>
            {segment.text}
          </CAText>
        </View>
      </View>
    );
  },
);

export interface SceneFooterRowProps {
  sceneId: string;
  sceneNumber: number;
  status: SceneStatus;
  showContinue: boolean;
  onContinue: () => void;
  onReport: (sceneId: string, sceneNumber: number) => void;
}

export const SceneFooterRow = React.memo<SceneFooterRowProps>(
  ({sceneId, sceneNumber, status, showContinue, onContinue, onReport}) => (
    <View style={styles.cardBottom}>
      {status === 'stopped' ? (
        <CAText variant="caption" color="textMuted" style={styles.statusNote}>
          Generation stopped
        </CAText>
      ) : status === 'error' ? (
        <CAText variant="caption" color="danger" style={styles.statusNote}>
          Stream interrupted
        </CAText>
      ) : null}

      <View style={styles.footerDivider} />

      <View style={styles.footerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onReport(sceneId, sceneNumber)}
          hitSlop={8}
          style={({pressed}) => [pressed && styles.pressed]}>
          <CAText variant="caption" color="textMuted">
            ⚑ Report this scene
          </CAText>
        </Pressable>

        {showContinue ? (
          <Pressable
            accessibilityRole="button"
            onPress={onContinue}
            style={({pressed}) => [
              styles.continueButton,
              pressed && styles.pressed,
            ]}>
            <CAText variant="label" color="purple" weight="semibold">
              Continue →
            </CAText>
          </Pressable>
        ) : null}
      </View>
    </View>
  ),
);

export const ChoiceHeadingRow = React.memo(() => (
  <CAText
    variant="caption"
    color="textMuted"
    weight="semibold"
    style={styles.actionsHeading}>
    CHOOSE YOUR ACTION
  </CAText>
));

export interface ChoiceRowProps {
  choice: Choice;
  onSelect: (choice: Choice) => void;
}

export const ChoiceRow = React.memo<ChoiceRowProps>(({choice, onSelect}) => (
  <Pressable
    accessibilityRole="button"
    onPress={() => onSelect(choice)}
    style={({pressed}) => [
      styles.choiceCard,
      pressed && styles.choicePressed,
    ]}>
    <CAText
      variant="bodySmall"
      color="text"
      weight="semibold"
      style={styles.choiceLabel}>
      {choice.label}
    </CAText>
    <CAText variant="title" color="textMuted">
      ›
    </CAText>
  </Pressable>
));

const styles = StyleSheet.create({
  cardTop: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
    marginHorizontal: 12,
    marginTop: 12,
  },
  cardBody: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginHorizontal: 12,
  },
  cardBottom: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 14,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  youTag: {
    letterSpacing: 0.6,
    marginTop: 2,
  },
  actionLabel: {
    flex: 1,
  },
  sceneBadge: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginTop: 10,
    marginBottom: 4,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  segmentBlock: {
    gap: 8,
  },
  characterSegment: {
    borderLeftWidth: 2,
    borderLeftColor: colors.purpleSoft,
    paddingLeft: 12,
  },
  speakerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    lineHeight: 14,
  },
  speakerName: {
    flex: 1,
  },
  narrativeText: {
    lineHeight: 24,
  },
  dialogueText: {
    lineHeight: 24,
    fontStyle: 'italic',
  },
  statusNote: {
    marginTop: 6,
    fontStyle: 'italic',
  },
  footerDivider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginTop: 12,
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  continueButton: {
    backgroundColor: colors.purpleSoft,
    borderColor: colors.purple,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  actionsHeading: {
    letterSpacing: 0.8,
    marginHorizontal: 14,
    marginTop: 14,
    marginBottom: 10,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 12,
    marginBottom: 10,
    gap: 12,
  },
  choiceLabel: {
    flex: 1,
  },
  choicePressed: {
    opacity: 0.82,
    borderColor: colors.purple,
  },
  pressed: {
    opacity: 0.8,
  },
});
