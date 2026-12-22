import {configureStore} from '@reduxjs/toolkit';
import messageReducer from './messageSlice';
import networkReducer from './networkSlice';
import {persistenceMiddleware} from './persistenceMiddleware';
import sessionReducer from './sessionSlice';

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    message: messageReducer,
    network: networkReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
