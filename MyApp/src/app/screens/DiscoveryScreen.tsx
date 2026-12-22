import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import CAText from '../../components/comonComponents/CAText';
import CAButton from '../../components/comonComponents/CAButton';
import OfflineState from '../../components/comonComponents/OfflineState';
import FictionalCharacters from '../../components/characters/FictionalCharacters';
import { APP_ROUTES } from '../../navigation/routes';
import { Story } from '../../services/api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  loadStories,
  startOrSelectSession,
  StorySession,
} from '../../store/sessionSlice';
import { colors } from '../../theme/colors';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

const HeaderActions = React.memo(
  ({
    savedCount,
    onOpenSessions,
    onOpenPerformance,
  }: {
    savedCount: number;
    onOpenSessions: () => void;
    onOpenPerformance: () => void;
  }) => (
    <View style={styles.headerActions}>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenSessions}
        style={({ pressed }) => [
          styles.headerPill,
          styles.libraryPill,
          pressed && styles.headerPillPressed,
        ]}>
        <View style={[styles.pillDot, styles.libraryDot]} />
        <CAText
          variant="caption"
          color="text"
          weight="semibold"
          style={styles.pillText}>
          Library
        </CAText>
        {savedCount > 0 ? (
          <View style={styles.countBadge}>
            <CAText
              variant="caption"
              color="white"
              weight="bold"
              style={styles.countText}>
              {savedCount}
            </CAText>
          </View>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onOpenPerformance}
        style={({ pressed }) => [
          styles.headerPill,
          styles.perfPill,
          pressed && styles.headerPillPressed,
        ]}>
        <View style={[styles.pillDot, styles.perfDot]} />
        <CAText
          variant="caption"
          color="teal"
          weight="semibold"
          style={styles.pillText}>
          500 Msgs
        </CAText>
      </Pressable>
    </View>
  ),
);

const GRID_PADDING = 14;
const GRID_GAP = 12;

const DiscoverScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const cardWidth = (width - GRID_PADDING * 2 - GRID_GAP) / 2;
  const { isConnected } = useNetworkStatus();

  const stories = useAppSelector(state => state.session.stories);
  const loading = useAppSelector(state => state.session.storiesLoading);
  const error = useAppSelector(state => state.session.storiesError);
  const sessionsById = useAppSelector(state => state.session.sessionsById);
  const scenesBySession = useAppSelector(
    state => state.message.scenesBySession,
  );
  const savedCount = Object.keys(sessionsById).length;

  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  const handleOpenSessions = useCallback(() => {
    navigation.navigate(APP_ROUTES.SESSIONS);
  }, [navigation]);

  const handleOpenPerformance = useCallback(() => {
    navigation.navigate(APP_ROUTES.PERFORMANCE);
  }, [navigation]);

  const renderHeaderRight = useCallback(
    () => (
      <HeaderActions
        savedCount={savedCount}
        onOpenSessions={handleOpenSessions}
        onOpenPerformance={handleOpenPerformance}
      />
    ),
    [handleOpenPerformance, handleOpenSessions, savedCount],
  );

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: renderHeaderRight });
  }, [navigation, renderHeaderRight]);

  const handleLoadStories = useCallback(() => {
    if (!isConnected) {
      return;
    }
    dispatch(loadStories());
  }, [dispatch, isConnected]);

  useEffect(() => {
    if (isConnected) {
      handleLoadStories();
    }
  }, [isConnected, handleLoadStories]);

  const getLatestSessionForStory = (storyId: string): StorySession | null => {
    const matching = Object.values(sessionsById).filter(
      session =>
        session.storyId === storyId &&
        (scenesBySession[session.id]?.length ?? 0) > 0,
    );
    if (matching.length === 0) {
      return null;
    }
    matching.sort((a, b) => b.updatedAt - a.updatedAt);
    return matching[0];
  };

  const openReader = (story: Story, sessionId: string) => {
    dispatch(
      startOrSelectSession({
        sessionId,
        storyId: story.id,
        storyTitle: story.title,
        coverImage: story.coverImage,
        characters: story.characters,
      }),
    );

    setSelectedStory(null);
    navigation.navigate(APP_ROUTES.READER, {
      sessionId,
      storyId: story.id,
      title: story.title,
      coverImage: story.coverImage,
      characters: story.characters,
    });
  };

  const handleStartNew = () => {
    if (!selectedStory) {
      return;
    }
    const newSessionId = `session_${selectedStory.id}_${Date.now()}`;
    openReader(selectedStory, newSessionId);
  };

  const handleResume = () => {
    if (!selectedStory) {
      return;
    }
    const existing = getLatestSessionForStory(selectedStory.id);
    if (!existing) {
      return;
    }
    openReader(selectedStory, existing.id);
  };

  if (loading && stories.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.purple} />
        <CAText variant="bodySmall" color="textSecondary" style={styles.gapTop}>
          Loading stories...
        </CAText>
      </View>
    );
  }

  if (!isConnected && stories.length === 0) {
    return <OfflineState onRetry={handleLoadStories} />;
  }

  if (error && stories.length === 0) {
    return (
      <View style={styles.centered}>
        <View style={styles.stateCard}>
          <View style={styles.stateIconBadge}>
            <CAText variant="title" color="danger" weight="bold">
              !
            </CAText>
          </View>
          <CAText variant="title" align="center" style={styles.stateTitle}>
            Couldn't Load Stories
          </CAText>
          <CAText
            variant="bodySmall"
            color="textSecondary"
            align="center"
            style={styles.stateMessage}>
            {error}
          </CAText>
          <CAButton
            title="Retry"
            variant="primary"
            size="md"
            onPress={handleLoadStories}
            style={styles.retryButton}
          />
        </View>
      </View>
    );
  }

  const latestSession = selectedStory
    ? getLatestSessionForStory(selectedStory.id)
    : null;
  const savedSceneCount = latestSession
    ? scenesBySession[latestSession.id]?.length ?? 0
    : 0;

  return (
    <View style={styles.container}>
      {!isConnected ? (
        <View style={styles.offlineBanner}>
          <CAText variant="caption" color="danger" weight="semibold">
            You are offline. Reconnect to load new stories.
          </CAText>
        </View>
      ) : null}

      <FlatList
        data={stories}
        numColumns={2}
        keyExtractor={item => item.id}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && stories.length > 0}
            onRefresh={handleLoadStories}
            tintColor={colors.purple}
            colors={[colors.purple]}
          />
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <CAText variant="bodySmall" color="textMuted">
              No stories available.
            </CAText>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedStory(item)}
            style={({ pressed }) => [
              styles.card,
              { width: cardWidth },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.posterWrapper}>
              <FastImage
                source={{
                  uri: item.coverImage,
                  priority: 'normal',
                }}
                style={styles.coverImage}
              />
            </View>
            <CAText
              variant="bodySmall"
              weight="bold"
              numberOfLines={1}
              style={styles.title}>
              {item.title}
            </CAText>
            <CAText variant="caption" color="textMuted" numberOfLines={1}>
              {item.genre}
            </CAText>
          </Pressable>
        )}
      />

      <Modal
        visible={selectedStory !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedStory(null)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedStory(null)}>
          <Pressable style={styles.modalCard} onPress={() => { }}>
            <CAText variant="caption" color="purple" weight="semibold">
              {selectedStory?.genre}
            </CAText>
            <CAText variant="h2" style={styles.modalTitle}>
              {selectedStory?.title}
            </CAText>
            {selectedStory?.description ? (
              <CAText
                variant="bodySmall"
                color="textSecondary"
                style={styles.modalDescription}>
                {selectedStory.description}
              </CAText>
            ) : null}
            {selectedStory?.characters ? (
              <FictionalCharacters
                characters={selectedStory.characters}
                style={styles.modalCharacters}
              />
            ) : null}
            <CAText
              variant="caption"
              color="textMuted"
              style={styles.modalSubtitle}>
              {latestSession
                ? `Saved playthrough found (${savedSceneCount} ${savedSceneCount === 1 ? 'scene' : 'scenes'
                })`
                : 'No saved playthrough yet'}
            </CAText>

            <View style={styles.modalActions}>
              <CAButton
                title="Start New Story"
                variant="primary"
                fullWidth
                onPress={handleStartNew}
              />
              <CAButton
                title="Resume Story"
                variant="secondary"
                fullWidth
                disabled={!latestSession}
                onPress={handleResume}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  offlineBanner: {
    backgroundColor: colors.surfaceOverlay,
    borderBottomWidth: 1,
    borderBottomColor: colors.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerPill: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
  },
  libraryPill: {
    backgroundColor: colors.purpleSoft,
    borderColor: colors.purple,
  },
  perfPill: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
  },
  headerPillPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  libraryDot: {
    backgroundColor: colors.purple,
  },
  perfDot: {
    backgroundColor: colors.teal,
  },
  pillText: {
    lineHeight: 15,
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.purpleStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    marginLeft: 1,
  },
  countText: {
    fontSize: 10,
    lineHeight: 12,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  listContent: {
    padding: GRID_PADDING,
    gap: 20,
  },
  columnWrapper: {
    gap: GRID_GAP,
  },
  card: {
    backgroundColor: colors.transparent,
  },
  posterWrapper: {
    width: '100%',
    aspectRatio: 0.72,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  cardPressed: {
    opacity: 0.85,
  },
  title: {
    marginTop: 8,
    marginBottom: 2,
  },
  gapTop: {
    marginTop: 12,
  },
  stateCard: {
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
  stateIconBadge: {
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
  stateTitle: {
    marginBottom: 8,
  },
  stateMessage: {
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    alignSelf: 'center',
    minWidth: 140,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
  },
  modalTitle: {
    marginTop: 4,
  },
  modalDescription: {
    marginTop: 8,
  },
  modalCharacters: {
    marginTop: 12,
  },
  modalSubtitle: {
    marginTop: 14,
    marginBottom: 16,
  },
  modalActions: {
    gap: 10,
  },
});

export default DiscoverScreen;
