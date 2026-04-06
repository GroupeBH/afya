import {
  TypedUseSelectorHook,
  createDispatchHook,
  createSelectorHook,
} from 'react-redux';

import type { AppDispatch, RootState } from '@/store';
import { ReduxStoreContext } from '@/store/context';

const useReduxDispatch = createDispatchHook(ReduxStoreContext);
const useReduxSelector = createSelectorHook(ReduxStoreContext);

export const useAppDispatch = () => useReduxDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useReduxSelector;
