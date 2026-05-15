import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';

import { TabRootScreen } from '../types/navigationtype';

export const navigationRef = createNavigationContainerRef<TabRootScreen>();
let isReady = false;
let pendingAction: null | any = null;

export const navigate = (name: any, params?: any) => {
  if (isReady && navigationRef.isReady()) {
    // navigationRef.navigate({ name, params } as never);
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

export function setReady(ready: any) {
  isReady = ready;
  if (isReady && pendingAction) {
    navigationRef.navigate(pendingAction.name, pendingAction.params);
    pendingAction = null;
  }
}
