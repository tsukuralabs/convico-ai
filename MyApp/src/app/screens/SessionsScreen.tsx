import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import CAText from '../../components/comonComponents/CAText';
import { APP_ROUTES } from '../../navigation/routes';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearSessionMessages, StoryScene } from '../../store/messageSlice';
import {
  deleteSession,
  startOrSelectSession,
  StorySession,
} from '../../store/sessionSlice';
import { colors } from '../../theme/colors';

function formatUpdatedAt(timestamp: number): string {
  const diffMs = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) {
    return 'Just now';
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getLastSnippet(scenes: StoryScene[] | undefined): string {
  if (!scenes || scenes.length === 0) {
    return 'No scenes yet';
  }
  for (let i = scenes.length - 1; i >= 0; i--) {
    const segments = scenes[i].segments;
    for (let j = segments.length - 1; j >= 0; j--) {
      const text = segments[j].text.trim();
      if (text) {
        return text;
      }
    }
  }
  return scenes[scenes.length - 1].actionLabel;
}

const SessionsScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const activeSessionId = useAppSelector(
    state => state.session.activeSessionId,
  );
  const sessionsById = useAppSelector(state => state.session.sessionsById);
  const scenesBySession = useAppSelector(
    state => state.message.scenesBySession,
  );

  const sessions = Object.values(sessionsById).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const handleOpenSession = (session: StorySession) => {
    dispatch(
      startOrSelectSession({
        sessionId: session.id,
        storyId: session.storyId,
        storyTitle: session.storyTitle,
        coverImage: session.coverImage,
        characters: session.characters,
      }),
    );

    navigation.navigate(APP_ROUTES.READER, {
      sessionId: session.id,
      storyId: session.storyId,
      title: session.storyTitle,
      coverImage: session.coverImage,
      characters: session.characters,
    });
  };

  const handleDeleteSession = (session: StorySession) => {
    Alert.alert(
      'Delete Session',
      `Delete "${session.storyTitle}" playthrough?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(clearSessionMessages(session.id));
            dispatch(deleteSession(session.id));
          },
        },
      ],
    );
  };

  return (
    <FlatList
      data={sessions}
      keyExtractor={item => item.id}
      contentContainerStyle={
        sessions.length === 0 ? styles.emptyContainer : styles.listContent
      }
      ListEmptyComponent={
        <CAText variant="bodySmall" color="textMuted" align="center">
          No sessions yet. Open a story from Discovery to begin.
        </CAText>
      }
      renderItem={({ item }) => {
        const scenes = scenesBySession[item.id];
        const sceneCount = scenes?.length ?? 0;
        const isActive = item.id === activeSessionId;
        const snippet = getLastSnippet(scenes);

        return (
          <Pressable
            onPress={() => handleOpenSession(item)}
            style={({ pressed }) => [
              styles.card,
              isActive && styles.activeCard,
              pressed && styles.pressed,
            ]}>
            {item.coverImage ? (
              <FastImage
                source={{ uri: item.coverImage, priority: 'normal' }}
                style={styles.cover}
              />
            ) : (
              <View style={styles.coverPlaceholder}>
                <CAText variant="title" color="purple" weight="bold">
                  {item.storyTitle.trim().charAt(0).toUpperCase()}
                </CAText>
              </View>
            )}

            <View style={styles.body}>
              <View style={styles.titleRow}>
                <CAText
                  variant="body"
                  weight="semibold"
                  numberOfLines={1}
                  style={styles.title}>
                  {item.storyTitle}
                </CAText>
                {isActive ? (
                  <View style={styles.activeBadge}>
                    <CAText variant="caption" color="teal" weight="semibold">
                      Active
                    </CAText>
                  </View>
                ) : null}
              </View>

              <CAText
                variant="caption"
                color="textSecondary"
                numberOfLines={2}
                style={styles.snippet}>
                {snippet}
              </CAText>

              <View style={styles.footerRow}>
                <CAText variant="caption" color="textMuted">
                  {`${sceneCount} ${sceneCount === 1 ? 'scene' : 'scenes'} · ${formatUpdatedAt(item.updatedAt)}`}
                </CAText>

                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => handleDeleteSession(item)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.pressed,
                  ]}>
                  <CAText variant="caption" color="danger" weight="semibold">
                    Delete
                  </CAText>
                </Pressable>
              </View>
            </View>
          </Pressable>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  activeCard: {
    borderColor: colors.teal,
  },
  cover: {
    width: 64,
    height: 80,
    borderRadius: 10,
    backgroundColor: colors.surface,
    objectFit: 'cover',
  },
  coverPlaceholder: {
    width: 64,
    height: 80,
    borderRadius: 10,
    backgroundColor: colors.purpleSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
  },
  activeBadge: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  snippet: {
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  pressed: {
    opacity: 0.85,
  },
});

export default SessionsScreen;
