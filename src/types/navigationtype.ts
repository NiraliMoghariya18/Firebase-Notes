import { Items } from '../screens/AddNotes';

export type TabRootScreen = {
  PublicNotes: undefined;
  AddNotes?: {
    item?: Items;
    isEdit?: boolean;
    screen?: string;
    article_id?: string | object | undefined;
    remoteMessage?: any;
    edit?: boolean;
  };
  PrivateNotes: undefined;
  StackNavigation: undefined;
};

export type StackRootScreen = {
  SignUp: undefined;
  Login: undefined;
};
