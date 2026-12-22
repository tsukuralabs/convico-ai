import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { colors } from '../../theme/colors';
import { SceneSegment, StoryScene } from '../../app/hooks/useStoryStream';
import CAText from '../comonComponents/CAText';

export interface SceneCardProps {
  scene: StoryScene;
  isStreaming: boolean;
  showContinue: boolean;
  onContinue?: () => void;
  onReport?: (scene: StoryScene) => void;
}

const getBadgeLabel = (segment: SceneSegment): string => {
  const trimmedAvatar = segment.speakerAvatar.trim();
  if (/^[A-Za-z0-9]$/.test(trimmedAvatar)) {
    return trimmedAvatar.toUpperCase();
  }
  return segment.speakerName.trim().charAt(0).toUpperCase();
};

const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  isStreaming,
  showContinue,
  onContinue,
  onReport,
}) => {
  return (
    <View style={styles.card}>
      {/* Top Action Header */}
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
          {scene.actionLabel}
        </CAText>
        <CAText variant="caption" color="textMuted" style={styles.sceneBadge}>
          {`Scene ${scene.sceneNumber}`}
        </CAText>
      </View>

      <View style={styles.divider} />

      {/* Streamed Story Segments */}
      {scene.segments.length === 0 && isStreaming ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.purple} />
          <CAText variant="bodySmall" color="textMuted">
            Writing scene...
          </CAText>
        </View>
      ) : (
        <FlatList
          data={scene.segments}
          keyExtractor={item => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.segmentsList}
          renderItem={({ item, index }) => {
            const isNarrator = item.speakerRole === 'narrator';
            const isActiveSegment =
              isStreaming && index === scene.segments.length - 1;
            const badgeColor = isNarrator ? colors.teal : colors.purple;
            const badgeSoft = isNarrator ? colors.tealSoft : colors.purpleSoft;
            const badgeLetter = getBadgeLabel(item);

            return (
              <View
                style={[
                  styles.segmentBlock,
                  !isNarrator && styles.characterSegment,
                ]}>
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
                    {item.speakerName}
                  </CAText>

                  {isActiveSegment ? (
                    <ActivityIndicator size="small" color={badgeColor} />
                  ) : null}
                </View>

                <CAText
                  variant="body"
                  color={isNarrator ? 'text' : 'textSecondary'}
                  selectable
                  style={
                    isNarrator ? styles.narrativeText : styles.dialogueText
                  }>
                  {item.text}
                </CAText>
              </View>
            );
          }}
        />
      )}

      {scene.status === 'stopped' ? (
        <CAText variant="caption" color="textMuted" style={styles.statusNote}>
          Generation stopped
        </CAText>
      ) : scene.status === 'error' ? (
        <CAText variant="caption" color="danger" style={styles.statusNote}>
          Stream interrupted
        </CAText>
      ) : null}

      <View style={styles.footerDivider} />

      {/* Footer Row */}
      <View style={styles.footerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onReport?.(scene)}
          hitSlop={8}
          style={({ pressed }) => [pressed && styles.pressed]}>
          <CAText variant="caption" color="textMuted">
            ⚑ Report this scene
          </CAText>
        </Pressable>

        {showContinue ? (
          <Pressable
            accessibilityRole="button"
            onPress={onContinue}
            style={({ pressed }) => [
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
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 12,
    marginTop: 12,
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
    marginBottom: 14,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  segmentsList: {
    gap: 14,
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
    marginTop: 12,
    fontStyle: 'italic',
  },
  footerDivider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginTop: 16,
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
  pressed: {
    opacity: 0.8,
  },
});

export default SceneCard;
