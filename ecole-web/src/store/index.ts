/**
 * Redux store configuration.
 * Combines all RTK Query API slices and manages middleware.
 */
import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './api/auth-api';
import { categoriesApi } from './api/categories-api';
import { coursesApi } from './api/courses-api';
import { sessionsApi } from './api/sessions-api';
import { groupsApi } from './api/groups-api';
import { trainersApi } from './api/trainers-api';
import { applicationsApi } from './api/applications-api';
import { contactApi } from './api/contact-api';

// ─── Auth state slice (for token storage in memory) ──────────
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface AuthSliceState {
  accessToken: string | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { accessToken: null } as AuthSliceState,
  reducers: {
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    clearAccessToken: (state) => {
      state.accessToken = null;
    },
  },
});

export const { setAccessToken, clearAccessToken } = authSlice.actions;

// ─── Store ────────────────────────────────────────────────────

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [coursesApi.reducerPath]: coursesApi.reducer,
    [sessionsApi.reducerPath]: sessionsApi.reducer,
    [groupsApi.reducerPath]: groupsApi.reducer,
    [trainersApi.reducerPath]: trainersApi.reducer,
    [applicationsApi.reducerPath]: applicationsApi.reducer,
    [contactApi.reducerPath]: contactApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      categoriesApi.middleware,
      coursesApi.middleware,
      sessionsApi.middleware,
      groupsApi.middleware,
      trainersApi.middleware,
      applicationsApi.middleware,
      contactApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
