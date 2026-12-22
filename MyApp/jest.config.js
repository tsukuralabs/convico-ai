module.exports = {
  preset: 'react-native',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@reduxjs/toolkit|react-redux|immer|@shopify/flash-list|@op-engineering/op-sqlite|react-native-sse|axios)/)',
  ],
};
