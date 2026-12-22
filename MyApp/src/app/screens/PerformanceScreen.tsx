import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import CAButton from '../../components/comonComponents/CAButton';
import CAText from '../../components/comonComponents/CAText';
import { fetchSeedMessages, SeedMessage } from '../../services/api';
import { colors } from '../../theme/colors';

const MESSAGE_COUNT = 500;

const getBadgeLetter = (message: SeedMessage): string => {
  const trimmed = message.speakerAvatar.trim();
  if (/^[A-Za-z0-9]$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return message.speakerName.trim().charAt(0).toUpperCase();
};

const SeedMessageRow = React.memo(({ item }: { item: SeedMessage }) => {
  const isNarrator = item.speakerId === 'narrator';
  const badgeColor = isNarrator ? colors.teal : colors.purple;
  const badgeSoft = isNarrator ? colors.tealSoft : colors.purpleSoft;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.avatar,
          { backgroundColor: badgeSoft, borderColor: badgeColor },
        ]}>
        <CAText
          variant="caption"
          color={isNarrator ? 'teal' : 'purple'}
          weight="semibold"
          style={styles.avatarText}>
          {getBadgeLetter(item)}
        </CAText>
      </View>

      <View style={styles.body}>
        <CAText
          variant="caption"
          color={isNarrator ? 'teal' : 'purple'}
          weight="semibold"
          numberOfLines={1}>
          {item.speakerName}
        </CAText>
        <CAText variant="bodySmall" color="text" style={styles.messageText}>
          {item.text}
        </CAText>
      </View>
    </View>
  );
});

const keyExtractor = (item: SeedMessage) => item.id;
const getItemType = (item: SeedMessage) =>
  item.speakerId === 'narrator' ? 'narrator' : 'character';

const PerformanceScreen = () => {
  const [messages, setMessages] = useState<SeedMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadMs, setLoadMs] = useState<number | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    const start = Date.now();
    try {
      const data = await fetchSeedMessages(MESSAGE_COUNT);
      setMessages(data);
      setLoadMs(Date.now() - start);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load seed messages',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const renderItem = useCallback(
    ({ item }: { item: SeedMessage }) => <SeedMessageRow item={item} />,
    [],
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.purple} />
        <CAText variant="bodySmall" color="textSecondary" style={styles.gapTop}>
          {`Loading ${MESSAGE_COUNT} messages...`}
        </CAText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <CAText variant="bodySmall" color="danger" align="center">
          {error}
        </CAText>
        <CAButton
          title="Retry"
          variant="secondary"
          size="sm"
          onPress={loadMessages}
          style={styles.retryButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryBar}>
        <CAText variant="caption" color="teal" weight="semibold">
          {`${messages.length} messages`}
        </CAText>
        {loadMs !== null ? (
          <CAText variant="caption" color="textMuted">
            {`Fetched in ${loadMs} ms · FlashList`}
          </CAText>
        ) : null}
      </View>

      <FlashList
        data={messages}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.centered}>
            <CAText variant="bodySmall" color="textMuted">
              No messages loaded.
            </CAText>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  listContent: {
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    padding: 12,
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
  body: {
    flex: 1,
    gap: 4,
  },
  messageText: {
    lineHeight: 20,
  },
  gapTop: {
    marginTop: 12,
  },
  retryButton: {
    alignSelf: 'center',
    marginTop: 16,
    minWidth: 130,
  },
});

export default PerformanceScreen;
