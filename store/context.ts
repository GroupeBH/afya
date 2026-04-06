import { createContext } from 'react';
import type { ReactReduxContextValue } from 'react-redux';

export const ReduxStoreContext = createContext<ReactReduxContextValue<any, any>>(null as never);
