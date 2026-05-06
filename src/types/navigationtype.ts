import { Items } from '../screens/AddNotes';

export type TabRootScreen = {
  PublicNotes: undefined;
  AddNotes: {
    item?: Items;
    isEdit?: boolean;
  };
  PrivateNotes: undefined;
  StackNavigation: undefined;
};

export type StackRootScreen = {
  SignUp: undefined;
  Login: undefined;
};
