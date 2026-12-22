/* eslint-env jest */
import mockRNCNetInfo from '@react-native-community/netinfo/jest/netinfo-mock.js';

jest.mock('@react-native-community/netinfo', () => mockRNCNetInfo);

jest.mock('@op-engineering/op-sqlite', () => ({
  open: jest.fn(() => ({
    execute: jest.fn(() => Promise.resolve({rows: [], rowsAffected: 0})),
  })),
}));

jest.mock('react-native-keyboard-controller', () => ({
  KeyboardProvider: ({children}: {children: any}) => children,
}));

jest.mock('react-native-fast-image', () => {
  const React = require('react');
  const {View} = require('react-native');
  return (props: any) => React.createElement(View, props);
});

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const {View} = require('react-native');
  return {
    __esModule: true,
    default: {
      View: (props: any) => React.createElement(View, props),
    },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: (fn: () => any) => fn(),
    useSharedValue: (initial: any) => ({value: initial}),
    withRepeat: (value: any) => value,
    withTiming: (value: any) => value,
  };
});
