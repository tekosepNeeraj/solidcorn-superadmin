import { createReducer, on } from '@ngrx/store';
import * as UsersActions from './users.actions';
import { initialState } from './users.state';

export const usersReducer = createReducer(
  initialState,

  on(UsersActions.loadUsers, (state) => ({
    ...state,
    loading: true,
  })),

  on(UsersActions.loadUsersSuccess, (state, { users }) => ({
    ...state,
    loading: false,
    loaded: true,
    users,
  })),

  on(UsersActions.addUser, (state) => ({
    ...state,
    loading: true,
  })),

  on(UsersActions.addUserSuccess, (state, { user }) => ({
    ...state,
    loading: false,
    users: [user, ...state.users],
  })),

  on(UsersActions.addUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(UsersActions.updateUserSuccess, (state, { user }) => ({
    ...state,
    loading: false,
    users: state.users.map((u) => (u.id === user.id ? user : u)),
  })),

  // on(UsersActions.deleteUserSuccess, (state, { id }) => ({
  //   ...state,
  //   users: state.users.filter(user => user.id !== id)
  // }))

  on(UsersActions.deleteUserSuccess, (state, { id }) => ({
    ...state,
    users: state.users.filter((user) => user.id !== id),
  })),

  on(UsersActions.clearUsers, () => ({
    users: [],
    loading: false,
    loaded: false,
  })),
);
