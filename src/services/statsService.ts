import api from '@/lib/axios';

export const statsService = {
  get: async (): Promise<any> => {
    const { data } = await api.get('/core/stats/');
    return data;
  },
};

export default statsService;
