import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {NetInfoState, NetInfoStateType} from '@react-native-community/netinfo';

export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: NetInfoState['type'];
}

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: null,
  type: NetInfoStateType.unknown,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setNetworkStatus(state, action: PayloadAction<NetworkState>) {
      state.isConnected = action.payload.isConnected;
      state.isInternetReachable = action.payload.isInternetReachable;
      state.type = action.payload.type;
    },
  },
});

export const {setNetworkStatus} = networkSlice.actions;

export default networkSlice.reducer;
