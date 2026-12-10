import axios from 'axios';
import { IAuditedTrack, IExternalTrack, ISavedQueue, ITrack, ShuffleMode } from '../types/music';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

export const trackApi = {
  getAll: async (): Promise<IAuditedTrack[]> => {
    const { data } = await api.get<IAuditedTrack[]>('/tracks');
    return data;
  },
  generateShuffle: async (mode: ShuffleMode): Promise<{ mode: ShuffleMode; tracks: ITrack[] }> => {
    const { data } = await api.post('/tracks/shuffle', { mode });
    return data;
  },
  bulkArchive: async (ids: string[], isArchived = true): Promise<{ modifiedCount: number }> => {
    const { data } = await api.patch('/tracks/bulk-archive', { ids, isArchived });
    return data;
  },
  bulkDelete: async (ids: string[]): Promise<{ deletedCount: number }> => {
    const { data } = await api.delete('/tracks/bulk', { data: { ids } });
    return data;
  },
  searchExternal: async (query: string): Promise<IExternalTrack[]> => {
    const { data } = await api.get<IExternalTrack[]>('/tracks/search-external', {
      params: { q: query },
    });
    return data;
  },
  create: async (payload: Partial<ITrack>): Promise<ITrack> => {
    const { data } = await api.post<ITrack>('/tracks', payload);
    return data;
  },
  resetDemo: async (): Promise<{ message: string; count: number }> => {
    const { data } = await api.post('/tracks/reset');
    return data;
  },
};

export const queueApi = {
  getAll: async (): Promise<ISavedQueue[]> => {
    const { data } = await api.get<ISavedQueue[]>('/queues');
    return data;
  },
  save: async (payload: { name: string; mode: ShuffleMode; trackIds: string[] }): Promise<ISavedQueue> => {
    const { data } = await api.post<ISavedQueue>('/queues', payload);
    return data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/queues/${id}`);
  },
};
