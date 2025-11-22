import axios, { AxiosInstance } from 'axios';

const API_URL = 'https://api.tns.gimmeai.app';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Generate idempotency key for requests
const generateIdempotencyKey = () => {
  return crypto.randomUUID();
};

// Auth API
export const authAPI = {
  verifyWebAppData: async (data: { initData: string }) => {
    const response = await api.post('/api/v1/auth/webapp-verify', data);
    return response.data;
  },
};

// Spin API
export const spinAPI = {
  executeSpin: async (spinData: { mode: 'normal' | 'gold'; bet: number }) => {
    const response = await api.post('/api/v1/spin', spinData, {
      headers: {
        'Idempotency-Key': generateIdempotencyKey(),
      },
    });
    return response.data;
  },
  
  startAutospin: async (data: { bet: number; max_cycles?: number }) => {
    const response = await api.post('/api/v1/autospin/start', data);
    return response.data;
  },
  
  stopAutospin: async () => {
    const response = await api.post('/api/v1/autospin/stop');
    return response.data;
  },
  
  getAutospinStatus: async () => {
    const response = await api.get('/api/v1/autospin/status');
    return response.data;
  },
  
  executeAutospinCycle: async () => {
    const response = await api.post('/api/v1/autospin/next');
    return response.data;
  },
};

// Wallet API
export const walletAPI = {
  getWallet: async () => {
    const response = await api.get('/api/v1/wallet/');
    return response.data;
  },
  
  topup: async (data: { amount: number; method: string; ton_wallet_address: string }) => {
    const response = await api.post('/api/v1/wallet/topup', data);
    return response.data;
  },
  
  withdraw: async (data: { amount: number; address: string }) => {
    const response = await api.post('/api/v1/wallet/withdraw', data);
    return response.data;
  },
  
  getHistory: async (limit = 50, offset = 0) => {
    const response = await api.get(`/api/v1/wallet/history?limit=${limit}&offset=${offset}`);
    return response.data;
  },
  
  linkTonWallet: async (walletAddress: string) => {
    const response = await api.post('/api/v1/wallet/link-ton-wallet', null, {
      params: { wallet_address: walletAddress },
    });
    return response.data;
  },
};

// Bots API
export const botsAPI = {
  getBots: async () => {
    const response = await api.get('/api/v1/bots/');
    return response.data;
  },
  
  getBot: async (botId: number) => {
    const response = await api.get(`/api/v1/bots/${botId}`);
    return response.data;
  },
  
  upgradeBot: async (botId: number) => {
    const response = await api.post(`/api/v1/bots/${botId}/upgrade`);
    return response.data;
  },
  
  getBotsStats: async () => {
    const response = await api.get('/api/v1/bots/stats/summary');
    return response.data;
  },
};

// Referrals API
export const referralsAPI = {
  getStats: async () => {
    const response = await api.get('/api/v1/referrals/');
    return response.data;
  },
  
  getReferralList: async () => {
    const response = await api.get('/api/v1/referrals/list');
    return response.data;
  },
  
  claimRewards: async () => {
    const response = await api.post('/api/v1/referrals/claim');
    return response.data;
  },
};

// Tasks API (placeholder - implement based on your needs)
export const tasksAPI = {
  getTasks: async () => {
    // Mock data for now
    return [
      {
        id: 1,
        title: 'Daily Login',
        description: 'Login to the app daily',
        reward: '0.1',
        progress: 1,
        max_progress: 1,
        completed: true,
      },
      {
        id: 2,
        title: 'Spin 10 Times',
        description: 'Make 10 spins in the game',
        reward: '1.0',
        progress: 3,
        max_progress: 10,
        completed: false,
      },
      {
        id: 3,
        title: 'Invite 5 Friends',
        description: 'Invite 5 friends to join TONemons',
        reward: '5.0',
        progress: 1,
        max_progress: 5,
        completed: false,
      },
    ];
  },
  
  completeTask: async (taskId: number) => {
    // Mock implementation
    return { success: true, reward: '1.0' };
  },
};

export default api;
