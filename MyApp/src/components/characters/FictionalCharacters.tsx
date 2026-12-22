import React, { useEffect } from 'react';
import { FlatList, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Character } from '../../services/api';
import { colors } from '../../theme/colors';
import CAText from '../comonComponents/CAText';

export interface FictionalCharactersProps {
  characters: Character[];
  activeCharacterId?: string | null;
  showNarrator?: boolean;
  style?: StyleProp<ViewStyle>;
}

const ActivePulseDot = ({ color }: { color: string }) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.35, { duration: 600 }), -1, true);
    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.85 + pulse.value * 0.25 }],
  }));

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: color }, animatedStyle]}
    />
  );
};

const FictionalCharacters: React.FC<FictionalCharactersProps> = ({
  characters,
  activeCharacterId,
  showNarrator = false,
  style,
}) => {
  const filteredCharacters = showNarrator
    ? characters
    : characters.filter(character => character.role === 'character');

  if (filteredCharacters.length === 0) {
    return null;
  }

  return (
    <FlatList
      data={filteredCharacters}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={item => item.id}
      style={style}
      contentContainerStyle={styles.content}
      renderItem={({ item, index }) => {
        const isTeal = index % 2 === 0;
        const isActive = item.id === activeCharacterId;
        const accentColor = isTeal ? colors.teal : colors.purple;
        const accentSoft = isTeal ? colors.tealSoft : colors.purpleSoft;
        const initial = item.name.trim().charAt(0).toUpperCase();

        return (
          <View
            style={[
              styles.pill,
              isActive && {
                backgroundColor: accentSoft,
                borderColor: accentColor,
              },
            ]}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: accentSoft,
                  borderColor: accentColor,
                },
              ]}>
              <CAText
                variant="caption"
                color={isTeal ? 'teal' : 'purple'}
                weight="semibold"
                style={styles.initial}>
                {initial}
              </CAText>
            </View>

            <CAText
              variant="bodySmall"
              color={isActive ? 'text' : 'textSecondary'}
              weight={isActive ? 'semibold' : 'medium'}
              numberOfLines={1}>
              {item.name}
            </CAText>

            {isActive ? <ActivePulseDot color={accentColor} /> : null}
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  content: {
    gap: 10,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 14,
    paddingVertical: 4,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    lineHeight: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 2,
  },
});

export default FictionalCharacters;
