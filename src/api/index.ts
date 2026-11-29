import { httpApi, type Api } from './api';
import { mockApi } from './mock';

export const isMockApi = import.meta.env.VITE_USE_MOCK === 'true';

export const api: Api = isMockApi ? mockApi : httpApi;

export { ApiError } from './http';
export type * from './types';
