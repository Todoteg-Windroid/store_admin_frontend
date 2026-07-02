import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosRequestConfig, AxiosError } from 'axios';
import httpClient from './httpClient';

export interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: unknown;
  params?: unknown;
}

/**
 * RTK Query base query que reutiliza el httpClient de axios existente.
 * Preserva toda la lógica de auth/refresh que ya está implementada en los interceptors.
 */
export const axiosBaseQuery: BaseQueryFn<AxiosBaseQueryArgs, unknown, unknown> = async ({
  url,
  method = 'GET',
  data,
  params,
}) => {
  try {
    let result: any;
    const upperMethod = method.toUpperCase();

    if (upperMethod === 'GET') {
      result = await httpClient.get(url, { params });
    } else if (upperMethod === 'POST') {
      result = await httpClient.post(url, data, { params });
    } else if (upperMethod === 'PUT') {
      result = await httpClient.put(url, data, { params });
    } else if (upperMethod === 'PATCH') {
      result = await httpClient.patch(url, data, { params });
    } else if (upperMethod === 'DELETE') {
      result = await httpClient.delete(url, { params });
    } else {
      return { error: { status: 'CUSTOM_ERROR', error: `Método HTTP no soportado: ${method}` } };
    }

    return { data: (result as any).data };
  } catch (axiosError) {
    const err = axiosError as AxiosError;
    return {
      error: {
        status: err.response?.status,
        data: err.response?.data ?? err.message,
      },
    };
  }
};
