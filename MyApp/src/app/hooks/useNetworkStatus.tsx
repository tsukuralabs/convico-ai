import {useEffect} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {NetworkState, setNetworkStatus} from '../../store/networkSlice';

export function useNetworkStatus(): NetworkState {
  const dispatch = useAppDispatch();
  const status = useAppSelector(state => state.network);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      dispatch(
        setNetworkStatus({
          isConnected: Boolean(state.isConnected),
          isInternetReachable: state.isInternetReachable,
          type: state.type,
        }),
      );
    });

    return () => {
      unsubscribe();
    };
  }, [dispatch]);

  return status;
}
