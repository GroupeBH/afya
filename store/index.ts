import { configureStore, type AnyAction, type Middleware } from '@reduxjs/toolkit';
import { entitiesReducer, errorsReducer, queriesReducer, queryMiddleware } from 'redux-query';
import { combineReducers, type Reducer } from 'redux';

import authReducer, { clearSession } from '@/features/auth/auth-slice';
import type { ApiEntitiesState } from '@/services/redux-query/entities';
import { initialApiEntitiesState } from '@/services/redux-query/entities';
import { afyaNetworkInterface } from '@/services/redux-query/network-interface';

function ensureReduxQueryReactNativeShim() {
  const scope = globalThis as unknown as Record<string, unknown>;

  if (typeof scope.window === 'undefined') {
    Object.defineProperty(scope, 'window', {
      configurable: true,
      value: scope,
      writable: true,
    });
  }

  const documentShim = scope.document as { cookie?: unknown } | undefined;

  if (typeof documentShim === 'undefined') {
    Object.defineProperty(scope, 'document', {
      configurable: true,
      value: { cookie: '' },
      writable: true,
    });
    return;
  }

  if (typeof documentShim.cookie !== 'string') {
    documentShim.cookie = '';
  }
}

ensureReduxQueryReactNativeShim();

const apiEntitiesReducer: Reducer<ApiEntitiesState, AnyAction> = (
  state = initialApiEntitiesState,
  action
) => entitiesReducer(state, action as never) as ApiEntitiesState;

const rootReducer = combineReducers({
  auth: authReducer,
  entities: apiEntitiesReducer,
  queries: queriesReducer,
  errors: errorsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const reduxQueryMiddleware = queryMiddleware<ApiEntitiesState, RootState>(
  afyaNetworkInterface,
  (state) => state.queries,
  (state) => state.entities
) as unknown as Middleware<{}, RootState>;

const authFailureMiddleware: Middleware<{}, RootState> =
  ({ dispatch }) =>
  (next) =>
  (action) => {
    const typedAction = action as AnyAction & { status?: number };
    const result = next(action);

    if (
      (typedAction.type === '@@query/REQUEST_FAILURE' ||
        typedAction.type === '@@query/MUTATE_FAILURE') &&
      typedAction.status === 401
    ) {
      dispatch(clearSession());
    }

    return result;
  };

export const store = configureStore({
  reducer: rootReducer,
  middleware: ((getDefaultMiddleware: any) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(reduxQueryMiddleware, authFailureMiddleware)) as never,
});

export type AppDispatch = typeof store.dispatch;
