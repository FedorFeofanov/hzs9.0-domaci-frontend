import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import { tokenStorage } from '../utils/token.ts'

const baseURL = import.meta.env.VITE_API_URL
export const api = axios.create({ baseURL: baseURL === '/api' ? '' : baseURL })

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => api({ ...config, ...options }).then((res) => res.data)

export type ErrorType<E> = AxiosError<E>