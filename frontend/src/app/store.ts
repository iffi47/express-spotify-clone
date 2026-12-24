import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { baseApi } from '@/api/baseApi';
import { authSlice, loggedOut, sessionStarted } from '@/features/auth/authSlice';
import { tokenStorage } from '@/features/auth/tokenStorage';
import { notificationsSlice } from '@/features/notifications/notificationsSlice';
import { playerSlice } from '@/features/player/playerSlice';

const rootReducer = combineReducers({
  [authSlice.name]: authSlice.reducer,
  [playerSlice.name]: playerSlice.reducer,
  [notificationsSlice.name]: notificationsSlice.reducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const createStore = (preloadedState?: Partial<RootState>) => {
  const listener = createListenerMiddleware();

  listener.startListening({
    actionCreator: sessionStarted,
    effect: ({ payload }) => tokenStorage.save(payload.token),
  });
  listener.startListening({
    actionCreator: loggedOut,
    effect: (_, { dispatch }) => {
      tokenStorage.clear();
      // Drop everything the previous account loaded.
      dispatch(baseApi.util.resetApiState());
    },
  });

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault().prepend(listener.middleware).concat(baseApi.middleware),
  });
};

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
