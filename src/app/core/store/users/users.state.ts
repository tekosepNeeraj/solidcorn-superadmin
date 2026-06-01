export interface UsersState {

  users: any[];
  loading: boolean;
  loaded: boolean;

}

export const initialState: UsersState = {

  users: [],
  loading: false,
  loaded: false

};