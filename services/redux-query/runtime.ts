import { mutateAsync, requestAsync } from 'redux-query';
import type { ActionPromiseValue, QueryConfig } from 'redux-query';

import type { ApiEnvelope, PaginationMeta } from '@/services/api/types';
import type { ApiEntitiesState } from '@/services/redux-query/entities';
import type { AppDispatch } from '@/store';

export function isSuccessStatus(status: number) {
  return status >= 200 && status < 300;
}

export function extractMessage(body: unknown, fallback: string) {
  if (body && typeof body === 'object' && 'error' in body) {
    const error = (body as { error?: unknown }).error;
    if (typeof error === 'string') {
      return error;
    }
  }

  return fallback;
}

export function unwrapEnvelopeData<T>(result: ActionPromiseValue<ApiEntitiesState>, fallback: string) {
  if (!isSuccessStatus(result.status)) {
    throw new Error(extractMessage(result.body, fallback));
  }

  const envelope = result.body as ApiEnvelope<T>;
  return envelope.data as T;
}

export function unwrapEnvelopeMeta<TMeta = PaginationMeta>(
  result: ActionPromiseValue<ApiEntitiesState>,
  fallback: string
) {
  if (!isSuccessStatus(result.status)) {
    throw new Error(extractMessage(result.body, fallback));
  }

  const envelope = result.body as ApiEnvelope<unknown, TMeta>;
  return envelope.meta;
}

export async function executeMutation(
  dispatch: AppDispatch,
  queryConfig: QueryConfig<ApiEntitiesState>
) {
  return (await dispatch(
    mutateAsync<ApiEntitiesState>(queryConfig) as never
  )) as ActionPromiseValue<ApiEntitiesState>;
}

export async function executeRequest(
  dispatch: AppDispatch,
  queryConfig: QueryConfig<ApiEntitiesState>
) {
  return (await dispatch(
    requestAsync<ApiEntitiesState>(queryConfig) as never
  )) as ActionPromiseValue<ApiEntitiesState>;
}

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
