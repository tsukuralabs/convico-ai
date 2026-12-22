import {NetInfoStateType} from '@react-native-community/netinfo';
import networkReducer, {setNetworkStatus} from '../src/store/networkSlice';

describe('networkSlice', () => {
  it('updates connectivity state between offline and online', () => {
    let state = networkReducer(
      undefined,
      setNetworkStatus({
        isConnected: false,
        isInternetReachable: false,
        type: NetInfoStateType.none,
      }),
    );

    expect(state.isConnected).toBe(false);
    expect(state.isInternetReachable).toBe(false);
    expect(state.type).toBe(NetInfoStateType.none);

    state = networkReducer(
      state,
      setNetworkStatus({
        isConnected: true,
        isInternetReachable: true,
        type: NetInfoStateType.wifi,
      }),
    );

    expect(state.isConnected).toBe(true);
    expect(state.isInternetReachable).toBe(true);
    expect(state.type).toBe(NetInfoStateType.wifi);
  });
});
