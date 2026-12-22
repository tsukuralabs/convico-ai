import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import {useHeaderHeight} from '@react-navigation/elements';
import {useNavigation, useRoute} from '@react-navigation/native';
import {FlashList, FlashListRef} from '@shopify/flash-list';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import FictionalCharacters from '../../components/characters/FictionalCharacters';
import CAButton from '../../components/comonComponents/CAButton';
import CAText from '../../components/comonComponents/CAText';
import ChatInput from '../../components/comonComponents/ChatInput';
import {
  ChoiceHeadingRow,
  ChoiceRow,
  SceneFooterRow,
  SceneHeaderRow,
  SceneLoadingRow,
  SceneSegmentRow,
} from '../../components/story/SceneRows';
import {Character, Choice, StreamMode} from '../../services/api';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {
  clearDraft,
  SceneSegment,
  SceneStatus,
  setDraft,
} from '../../store/messageSlice';
import {colors} from '../../theme/colors';
import {useNetworkStatus} from '../hooks/useNetworkStatus';
import {useStoryStream} from '../hooks/useStoryStream';

const NEAR_BOTTOM_THRESHOLD = 80;

const STREAM_MODES: StreamMode[] = [
  'normal',
  'slow',
  'duplicate',
  'drop',
  'error',
];

const modeKeyExtractor = (item: StreamMode) => item;

type ReaderListItem =
  | {
      kind: 'scene-header';
      id: string;
      sceneNumber: number;
      actionLabel: string;
    }
  | {
      kind: 'scene-loading';
      id: string;
    }
  | {
      kind: 'segment';
      id: string;
      segment: SceneSegment;
      isActive: boolean;
    }
  | {
      kind: 'scene-footer';
      id: string;
      sceneId: string;
      sceneNumber: number;
      status: SceneStatus;
      showContinue: boolean;
    }
  | {
      kind: 'choice-heading';
      id: string;
    }
  | {
      kind: 'choice';
      id: string;
      choice: Choice;
    };

const readerKeyExtractor = (item: ReaderListItem) => item.id;
const readerGetItemType = (item: ReaderListItem) => item.kind;

const ModeHeaderButton = React.memo(
  ({
    mode,
    open,
    onPress,
  }: {
    mode: StreamMode;
    open: boolean;
    onPress: () => void;
  }) => {
    const isErrorish = mode === 'drop' || mode === 'error';
    const isModified = mode !== 'normal';

    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({pressed}) => [
          styles.modeHeaderPill,
          isModified && styles.modeHeaderPillActive,
          isErrorish && styles.modeHeaderPillDanger,
          open && styles.modeHeaderPillOpen,
          pressed && styles.pressed,
        ]}>
        <CAText
          variant="caption"
          color={isErrorish ? 'danger' : isModified ? 'teal' : 'textSecondary'}
          weight="semibold"
          style={styles.modeHeaderText}>
          {isModified ? mode : 'Mode'}
        </CAText>
      </Pressable>
    );
  },
);

const ModeChip = React.memo(
  ({
    mode,
    selected,
    onSelect,
  }: {
    mode: StreamMode;
    selected: boolean;
    onSelect: (mode: StreamMode) => void;
  }) => {
    const isDanger = mode === 'drop' || mode === 'error';
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => onSelect(mode)}
        style={({pressed}) => [
          styles.modeChip,
          selected &&
            (isDanger ? styles.modeChipDangerSelected : styles.modeChipSelected),
          pressed && styles.pressed,
        ]}>
        <CAText
          variant="caption"
          color={
            selected ? (isDanger ? 'danger' : 'teal') : 'textSecondary'
          }
          weight={selected ? 'semibold' : 'regular'}>
          {mode}
        </CAText>
      </Pressable>
    );
  },
);

const ReaderScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const route = useRoute<any>();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const {isConnected} = useNetworkStatus();

  const storyId: string = route.params?.storyId ?? 'neo-tokyo';
  const sessionId: string = route.params?.sessionId ?? `session_${storyId}`;
  const draft = useAppSelector(
    state => state.message.draftsBySession[sessionId] ?? '',
  );
  const storedSession = useAppSelector(
    state => state.session.sessionsById[sessionId],
  );
  const storyTitle: string =
    route.params?.title ?? storedSession?.storyTitle ?? 'Reader';
  const coverImage: string | undefined =
    route.params?.coverImage ?? storedSession?.coverImage;
  const characters: Character[] =
    route.params?.characters ?? storedSession?.characters ?? [];

  const listRef = useRef<FlashListRef<ReaderListItem>>(null);
  const startedRef = useRef(false);
  const isNearBottomRef = useRef(true);
  const showScrollToBottomRef = useRef(false);
  const unresizedHeightRef = useRef(0);
  const currentHeightRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const keyboardVisibleRef = useRef(false);

  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [androidKeyboardPadding, setAndroidKeyboardPadding] = useState(0);
  const [streamMode, setStreamMode] = useState<StreamMode>('normal');
  const [showModeBar, setShowModeBar] = useState(false);

  const handleToggleModeBar = useCallback(() => {
    setShowModeBar(prev => !prev);
  }, []);

  const renderHeaderRight = useCallback(
    () => (
      <ModeHeaderButton
        mode={streamMode}
        open={showModeBar}
        onPress={handleToggleModeBar}
      />
    ),
    [handleToggleModeBar, showModeBar, streamMode],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      title: storyTitle,
      headerRight: renderHeaderRight,
    });
  }, [navigation, renderHeaderRight, storyTitle]);

  const syncAndroidKeyboardPadding = useCallback(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    if (!keyboardVisibleRef.current || keyboardHeightRef.current <= 0) {
      setAndroidKeyboardPadding(0);
      return;
    }
    const shrink =
      unresizedHeightRef.current > 0 && currentHeightRef.current > 0
        ? Math.max(0, unresizedHeightRef.current - currentHeightRef.current)
        : 0;
    const neededPadding = Math.max(0, keyboardHeightRef.current - shrink);
    setAndroidKeyboardPadding(neededPadding);
  }, []);

  const handleContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const height = event.nativeEvent.layout.height;
      currentHeightRef.current = height;
      if (!keyboardVisibleRef.current && height > 0) {
        unresizedHeightRef.current = height;
      } else if (keyboardVisibleRef.current) {
        syncAndroidKeyboardPadding();
      }
    },
    [syncAndroidKeyboardPadding],
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, event => {
      keyboardVisibleRef.current = true;
      keyboardHeightRef.current = event.endCoordinates.height;
      setIsKeyboardVisible(true);

      if (Platform.OS === 'android') {
        requestAnimationFrame(() => {
          syncAndroidKeyboardPadding();
          if (isNearBottomRef.current) {
            listRef.current?.scrollToEnd({animated: true});
          }
        });
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardVisibleRef.current = false;
      keyboardHeightRef.current = 0;
      setIsKeyboardVisible(false);
      if (Platform.OS === 'android') {
        setAndroidKeyboardPadding(0);
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [syncAndroidKeyboardPadding]);

  const {
    scenes,
    choices,
    activeSpeakerId,
    activeSpeakerName,
    isStreaming,
    error,
    canRetry,
    startStream,
    retryLastTurn,
    stopStream,
  } = useStoryStream(sessionId);

  useEffect(() => {
    if (!startedRef.current && scenes.length === 0 && isConnected) {
      startedRef.current = true;
      startStream({storyId, mode: streamMode}, 'Story Start');
    }
  }, [isConnected, scenes.length, startStream, storyId, streamMode]);

  const resetScrollFollow = useCallback(() => {
    isNearBottomRef.current = true;
    if (showScrollToBottomRef.current) {
      showScrollToBottomRef.current = false;
      setShowScrollToBottom(false);
    }
  }, []);

  const scrollToBottom = useCallback(
    (animated = true) => {
      listRef.current?.scrollToEnd({animated});
      resetScrollFollow();
    },
    [resetScrollFollow],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const {layoutMeasurement, contentOffset, contentSize} = event.nativeEvent;
      const distanceFromBottom =
        contentSize.height - (layoutMeasurement.height + contentOffset.y);
      const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD;
      isNearBottomRef.current = nearBottom;

      const shouldShow = !nearBottom;
      if (shouldShow !== showScrollToBottomRef.current) {
        showScrollToBottomRef.current = shouldShow;
        setShowScrollToBottom(shouldShow);
      }
    },
    [],
  );

  // Only auto-follow streaming text if the user hasn't scrolled upward.
  const handleContentSizeChange = useCallback(() => {
    if (isNearBottomRef.current && isStreaming) {
      listRef.current?.scrollToEnd({animated: false});
    }
  }, [isStreaming]);

  const handleChoice = useCallback(
    (choice: Choice) => {
      if (!isConnected) {
        return;
      }
      resetScrollFollow();
      startStream(
        {storyId, choiceId: choice.id, mode: streamMode},
        choice.label,
      );
    },
    [isConnected, resetScrollFollow, startStream, storyId, streamMode],
  );

  const handleContinue = useCallback(() => {
    if (!isConnected) {
      return;
    }
    const nextChoice = choices[0];
    if (nextChoice) {
      handleChoice(nextChoice);
      return;
    }
    resetScrollFollow();
    startStream({storyId, mode: streamMode}, 'Continue');
  }, [
    choices,
    handleChoice,
    isConnected,
    resetScrollFollow,
    startStream,
    storyId,
    streamMode,
  ]);

  const handleDraftChange = useCallback(
    (text: string) => {
      dispatch(setDraft({sessionId, text}));
    },
    [dispatch, sessionId],
  );

  const handleSendMessage = useCallback(
    (text: string) => {
      if (!isConnected) {
        return;
      }
      const started = startStream(
        {storyId, userAction: text, mode: streamMode},
        text,
      );
      if (started) {
        dispatch(clearDraft(sessionId));
        resetScrollFollow();
      }
    },
    [
      dispatch,
      isConnected,
      resetScrollFollow,
      sessionId,
      startStream,
      storyId,
      streamMode,
    ],
  );

  const handleRetry = useCallback(() => {
    if (!isConnected) {
      return;
    }
    resetScrollFollow();
    if (canRetry) {
      retryLastTurn(streamMode);
    } else {
      startStream({storyId, mode: streamMode}, 'Story Start');
    }
  }, [
    canRetry,
    isConnected,
    resetScrollFollow,
    retryLastTurn,
    startStream,
    storyId,
    streamMode,
  ]);

  const handleReportScene = useCallback(
    (_sceneId: string, sceneNumber: number) => {
      Alert.alert(
        'Report Scene',
        `Scene ${sceneNumber} has been flagged for review.`,
      );
    },
    [],
  );

  const handleSelectMode = useCallback((mode: StreamMode) => {
    setStreamMode(mode);
  }, []);

  const renderModeChip = useCallback(
    ({item}: {item: StreamMode}) => (
      <ModeChip
        mode={item}
        selected={item === streamMode}
        onSelect={handleSelectMode}
      />
    ),
    [handleSelectMode, streamMode],
  );

  // Flatten scenes, segments, and choices into a single FlashList (zero nested FlatLists).
  const listData = useMemo<ReaderListItem[]>(() => {
    const items: ReaderListItem[] = [];
    for (let sIdx = 0; sIdx < scenes.length; sIdx++) {
      const scene = scenes[sIdx];
      const isLatest = sIdx === scenes.length - 1;
      const sceneStreaming = isStreaming && isLatest;

      items.push({
        kind: 'scene-header',
        id: `${scene.id}_header`,
        sceneNumber: scene.sceneNumber,
        actionLabel: scene.actionLabel,
      });

      if (scene.segments.length === 0 && sceneStreaming) {
        items.push({
          kind: 'scene-loading',
          id: `${scene.id}_loading`,
        });
      } else {
        for (let segIdx = 0; segIdx < scene.segments.length; segIdx++) {
          const segment = scene.segments[segIdx];
          items.push({
            kind: 'segment',
            id: segment.id,
            segment,
            isActive: sceneStreaming && segIdx === scene.segments.length - 1,
          });
        }
      }

      items.push({
        kind: 'scene-footer',
        id: `${scene.id}_footer`,
        sceneId: scene.id,
        sceneNumber: scene.sceneNumber,
        status: scene.status,
        showContinue: isLatest && !isStreaming && scene.isDone,
      });
    }

    if (!isStreaming && choices.length > 0) {
      items.push({
        kind: 'choice-heading',
        id: 'choices_heading',
      });
      for (let cIdx = 0; cIdx < choices.length; cIdx++) {
        const choice = choices[cIdx];
        items.push({
          kind: 'choice',
          id: `choice_${choice.id}`,
          choice,
        });
      }
    }

    return items;
  }, [scenes, choices, isStreaming]);

  const bannerHeader = useMemo(
    () =>
      coverImage ? (
        <FastImage
          source={{
            uri: coverImage,
            priority: 'normal',
          }}
          style={styles.banner}
        />
      ) : null,
    [coverImage],
  );

  const emptyComponent = useMemo(
    () =>
      !isStreaming && !error ? (
        <View style={styles.emptyState}>
          <CAText variant="bodySmall" color="textMuted" align="center">
            No scenes yet. Reconnect or type an action below to start the story.
          </CAText>
        </View>
      ) : null,
    [error, isStreaming],
  );

  const renderItem = useCallback(
    ({item}: {item: ReaderListItem}) => {
      if (item.kind === 'scene-header') {
        return (
          <SceneHeaderRow
            sceneNumber={item.sceneNumber}
            actionLabel={item.actionLabel}
          />
        );
      }
      if (item.kind === 'scene-loading') {
        return <SceneLoadingRow />;
      }
      if (item.kind === 'segment') {
        return (
          <SceneSegmentRow segment={item.segment} isActive={item.isActive} />
        );
      }
      if (item.kind === 'scene-footer') {
        return (
          <SceneFooterRow
            sceneId={item.sceneId}
            sceneNumber={item.sceneNumber}
            status={item.status}
            showContinue={item.showContinue}
            onContinue={handleContinue}
            onReport={handleReportScene}
          />
        );
      }
      if (item.kind === 'choice-heading') {
        return <ChoiceHeadingRow />;
      }
      return <ChoiceRow choice={item.choice} onSelect={handleChoice} />;
    },
    [handleChoice, handleContinue, handleReportScene],
  );

  const latestScene = scenes.length > 0 ? scenes[scenes.length - 1] : null;
  const statusLabel = isStreaming
    ? activeSpeakerName
      ? `${activeSpeakerName} is speaking...`
      : 'Generating next scene...'
    : latestScene?.status === 'stopped'
      ? 'Generation stopped'
      : latestScene?.status === 'error'
        ? 'Stream interrupted'
        : latestScene?.status === 'done'
          ? 'Scene complete'
          : null;

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        Platform.OS === 'android' && {paddingBottom: androidKeyboardPadding},
      ]}
      onLayout={handleContainerLayout}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}>
      {characters.length > 0 ? (
        <View style={styles.charactersBar}>
          <FictionalCharacters
            characters={characters}
            activeCharacterId={activeSpeakerId}
          />
        </View>
      ) : null}

      {!isConnected ? (
        <View style={styles.offlineBanner}>
          <CAText variant="caption" color="danger" weight="semibold">
            Offline — saved scenes remain readable. Reconnect to send actions.
          </CAText>
        </View>
      ) : null}

      {statusLabel ? (
        <View style={styles.statusBar}>
          {isStreaming ? (
            <ActivityIndicator size="small" color={colors.teal} />
          ) : null}
          <CAText
            variant="caption"
            color={
              latestScene?.status === 'error' && !isStreaming
                ? 'danger'
                : 'textSecondary'
            }
            numberOfLines={1}
            style={styles.statusText}>
            {statusLabel}
          </CAText>
        </View>
      ) : null}

      {showModeBar ? (
        <View style={styles.modeBar}>
          <CAText variant="caption" color="textMuted" weight="semibold">
            SSE Mode:
          </CAText>
          <FlatList
            data={STREAM_MODES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={modeKeyExtractor}
            contentContainerStyle={styles.modeList}
            renderItem={renderModeChip}
          />
        </View>
      ) : null}

      <View style={styles.listWrapper}>
        <FlashList
          ref={listRef}
          data={listData}
          keyExtractor={readerKeyExtractor}
          getItemType={readerGetItemType}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={bannerHeader}
          ListEmptyComponent={emptyComponent}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={handleContentSizeChange}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === 'ios' ? 'interactive' : 'on-drag'
          }
        />

        {showScrollToBottom ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => scrollToBottom(true)}
            style={({pressed}) => [
              styles.scrollToBottomButton,
              pressed && styles.pressed,
            ]}>
            <CAText variant="caption" color="purple" weight="semibold">
              {isStreaming ? '↓ New text' : '↓ Jump to latest'}
            </CAText>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.errorBar}>
          <CAText variant="caption" color="danger" style={styles.errorText}>
            {error}
          </CAText>
          <CAButton
            title="Retry"
            variant="danger"
            size="sm"
            onPress={handleRetry}
          />
        </View>
      ) : null}

      <ChatInput
        value={draft}
        onChangeText={handleDraftChange}
        onSend={handleSendMessage}
        isStreaming={isStreaming}
        onStop={stopStream}
        bottomInset={isKeyboardVisible ? 0 : Math.max(insets.bottom, 16)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modeHeaderPill: {
    height: 30,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeHeaderPillActive: {
    borderColor: colors.teal,
    backgroundColor: colors.tealSoft,
  },
  modeHeaderPillDanger: {
    borderColor: colors.danger,
    backgroundColor: colors.surfaceRaised,
  },
  modeHeaderPillOpen: {
    borderColor: colors.purple,
  },
  modeHeaderText: {
    lineHeight: 14,
  },
  charactersBar: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  offlineBanner: {
    backgroundColor: colors.surfaceOverlay,
    borderBottomWidth: 1,
    borderBottomColor: colors.danger,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colors.surfaceOverlay,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  statusText: {
    flex: 1,
  },
  modeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  modeList: {
    alignItems: 'center',
  },
  modeChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
  },
  modeChipSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.tealSoft,
  },
  modeChipDangerSelected: {
    borderColor: colors.danger,
    backgroundColor: colors.surfaceOverlay,
  },
  listWrapper: {
    flex: 1,
  },
  banner: {
    height: 160,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    objectFit: 'cover',
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyState: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollToBottomButton: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    backgroundColor: colors.purpleSoft,
    borderColor: colors.purple,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  errorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    gap: 12,
  },
  errorText: {
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
  },
});

export default ReaderScreen;
