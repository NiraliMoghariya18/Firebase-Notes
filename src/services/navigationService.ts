import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';

import { TabRootScreen } from '../types/navigationtype';
import messaging from '@react-native-firebase/messaging';

export const navigationRef = createNavigationContainerRef<TabRootScreen>();
let isReady = false;
let pendingAction: null | any = null;

export const navigate = (name: string, params?: any) => {
  if (isReady && navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: name, params: params }],
      }),
    );
  } else {
    pendingAction = { name, params };
  }
};

export function setReady(ready: boolean) {
  isReady = ready;
  if (isReady && pendingAction) {
    navigationRef.navigate(pendingAction.name, pendingAction.params);
    pendingAction = null;
  }
}
