import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DiscoverScreen from '../app/screens/DiscoveryScreen';
import PerformanceScreen from '../app/screens/PerformanceScreen';
import ReaderScreen from '../app/screens/ReaderScreen';
import SessionsScreen from '../app/screens/SessionsScreen';
import { colors } from '../theme/colors';
import { APP_ROUTES } from './routes';

const Stack = createNativeStackNavigator();

const StackNavigation = () => {
  return (
    <Stack.Navigator
      initialRouteName={APP_ROUTES.DISCOVERY}
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name={APP_ROUTES.DISCOVERY} component={DiscoverScreen} />
      <Stack.Screen name={APP_ROUTES.READER} component={ReaderScreen} />
      <Stack.Screen name={APP_ROUTES.SESSIONS} component={SessionsScreen} />
      <Stack.Screen
        name={APP_ROUTES.PERFORMANCE}
        component={PerformanceScreen}
        options={{ title: '500-Message Test' }}
      />
    </Stack.Navigator>
  );
};

export default StackNavigation;
