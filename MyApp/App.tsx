import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, View} from 'react-native';
import {KeyboardProvider} from 'react-native-keyboard-controller';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import RootNavigation from './src/navigation/Rootavigation';
import {initDatabase, loadPersistedState} from './src/services/database';
import {hydrateMessages} from './src/store/messageSlice';
import {hydrateSessions} from './src/store/sessionSlice';
import {store} from './src/store/store';
import {colors} from './src/theme/colors';

function App() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        await initDatabase();
        const persisted = await loadPersistedState();
        if (!active) {
          return;
        }
        store.dispatch(hydrateSessions(persisted.sessionsById));
        store.dispatch(
          hydrateMessages({
            scenesBySession: persisted.scenesBySession,
            choicesBySession: persisted.choicesBySession,
            draftsBySession: persisted.draftsBySession,
          }),
        );
      } catch (err) {
        console.warn('Database hydration failed:', err);
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    }

    hydrate();

    return () => {
      active = false;
    };
  }, []);

  return (
    <Provider store={store}>
      <KeyboardProvider>
        <SafeAreaProvider>
          <StatusBar
            barStyle="light-content"
            backgroundColor={colors.background}
          />
          {hydrated ? (
            <RootNavigation />
          ) : (
            <View style={styles.splash}>
              <ActivityIndicator size="large" color={colors.purple} />
            </View>
          )}
        </SafeAreaProvider>
      </KeyboardProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});

export default App;
