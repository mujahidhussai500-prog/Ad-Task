import {
  UserProfile,
  AdTask,
  Transaction,
  WithdrawalRequest,
  NotificationItem,
  AppSettings,
  AdminLog,
  QuizQuestion,
  LeaderboardUser,
} from '../types';

const getHeaders = (extraHeaders: Record<string, string> = {}) => {
  const activeUid = typeof window !== 'undefined' ? localStorage.getItem('adtaskbd_active_uid') || '' : '';
  return {
    'Content-Type': 'application/json',
    'x-user-uid': activeUid,
    ...extraHeaders,
  };
};

export const api = {
  // App Settings
  getSettings: async (): Promise<AppSettings> => {
    const res = await fetch('/api/settings', { headers: getHeaders() });
    return res.json();
  },

  // Auth User
  getCurrentUser: async (): Promise<UserProfile> => {
    const res = await fetch('/api/auth/me', { headers: getHeaders() });
    return res.json();
  },

  register: async (payload: {
    name: string;
    email?: string;
    phone: string;
    password: string;
    referralCode?: string;
  }): Promise<{ success: boolean; message: string; user?: UserProfile }> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success && data.user?.uid) {
      localStorage.setItem('adtaskbd_active_uid', data.user.uid);
    }
    return data;
  },

  login: async (payload: {
    emailOrPhone?: string;
    phone?: string;
    email?: string;
    password?: string;
  }): Promise<{ success: boolean; message?: string; user?: UserProfile }> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success && data.user?.uid) {
      localStorage.setItem('adtaskbd_active_uid', data.user.uid);
    }
    return data;
  },

  logout: async (): Promise<{ success: boolean; message?: string }> => {
    localStorage.removeItem('adtaskbd_active_uid');
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Ad Tasks
  getTasks: async (): Promise<{ tasks: AdTask[]; dailyCompleted: number; dailyEarnings: number; dailyTaskLimit: number; dailyEarningLimit: number }> => {
    const res = await fetch('/api/tasks', { headers: getHeaders() });
    return res.json();
  },

  claimTask: async (taskId: string, timeSpentSeconds: number): Promise<{ success: boolean; reward?: number; newBalance?: number; message?: string; dailyCompleted?: number; dailyEarnings?: number }> => {
    const res = await fetch('/api/tasks/claim', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ taskId, timeSpentSeconds }),
    });
    return res.json();
  },

  // Daily Check-In
  getDailyCheckin: async (): Promise<{ streak: number; alreadyClaimedToday: boolean; rewardGrid: { day: number; reward: number }[]; nextReward: number }> => {
    const res = await fetch('/api/daily-checkin', { headers: getHeaders() });
    return res.json();
  },

  claimDailyCheckin: async (): Promise<{ success: boolean; reward?: number; streak?: number; newBalance?: number; message?: string }> => {
    const res = await fetch('/api/daily-checkin/claim', {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Quiz Challenge
  getQuiz: async (): Promise<{ questions: QuizQuestion[] }> => {
    const res = await fetch('/api/quiz', { headers: getHeaders() });
    return res.json();
  },

  claimQuiz: async (score: number, total: number): Promise<{ success: boolean; reward?: number; newBalance?: number; message?: string }> => {
    const res = await fetch('/api/quiz/claim', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ score, total }),
    });
    return res.json();
  },

  // Wallet & Withdraw
  getWallet: async (): Promise<{ balance: number; pendingBalance: number; totalEarned: number; totalWithdrawn: number; transactions: Transaction[] }> => {
    const res = await fetch('/api/wallet', { headers: getHeaders() });
    return res.json();
  },

  withdraw: async (method: string, accountNumber: string, amount: number): Promise<{ success: boolean; message: string; withdrawal?: WithdrawalRequest; newBalance?: number; newPending?: number }> => {
    const res = await fetch('/api/withdraw', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ method, accountNumber, amount }),
    });
    return res.json();
  },

  // Notifications
  getNotifications: async (): Promise<NotificationItem[]> => {
    const res = await fetch('/api/notifications', { headers: getHeaders() });
    return res.json();
  },

  markNotificationsRead: async (): Promise<{ success: boolean }> => {
    const res = await fetch('/api/notifications/read-all', {
      method: 'POST',
      headers: getHeaders(),
    });
    return res.json();
  },

  // Leaderboard / Ranking
  getLeaderboard: async (): Promise<{
    topEarners: LeaderboardUser[];
    topReferrers: LeaderboardUser[];
    dailyEarners: LeaderboardUser[];
    userRank?: LeaderboardUser;
  }> => {
    const res = await fetch('/api/leaderboard', { headers: getHeaders() });
    return res.json();
  },

  // Admin APIs
  getAdminStats: async (): Promise<{
    totalUsersCount: number;
    activeToday: number;
    tasksCompletedToday: number;
    totalRewardsPaid: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalSum: number;
    approvedWithdrawalsSum: number;
  }> => {
    const res = await fetch('/api/admin/stats', { headers: getHeaders() });
    return res.json();
  },

  getAdminUsers: async (): Promise<UserProfile[]> => {
    const res = await fetch('/api/admin/users', { headers: getHeaders() });
    return res.json();
  },

  updateAdminUser: async (
    uid: string,
    payload: {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      balance?: number;
      status?: 'active' | 'suspended' | 'flagged' | 'banned';
      reason?: string;
    }
  ): Promise<{ success: boolean; message?: string; user: UserProfile }> => {
    const res = await fetch(`/api/admin/users/${uid}/update`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ ...payload, adminId: 'ADMIN-MAIN' }),
    });
    return res.json();
  },

  adjustUserBalance: async (uid: string, amount: number, reason: string): Promise<{ success: boolean; user: UserProfile }> => {
    const res = await fetch(`/api/admin/users/${uid}/adjust-balance`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ amount, reason, adminId: 'ADMIN-MAIN' }),
    });
    return res.json();
  },

  toggleUserStatus: async (uid: string, status: 'active' | 'suspended'): Promise<{ success: boolean; user: UserProfile }> => {
    const res = await fetch(`/api/admin/users/${uid}/status`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status, adminId: 'ADMIN-MAIN' }),
    });
    return res.json();
  },

  getAdminTasks: async (): Promise<AdTask[]> => {
    const res = await fetch('/api/admin/tasks', { headers: getHeaders() });
    return res.json();
  },

  createTask: async (taskData: Partial<AdTask>): Promise<{ success: boolean; task: AdTask }> => {
    const res = await fetch('/api/admin/tasks', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(taskData),
    });
    return res.json();
  },

  getAdminWithdrawals: async (): Promise<WithdrawalRequest[]> => {
    const res = await fetch('/api/admin/withdrawals', { headers: getHeaders() });
    return res.json();
  },

  processWithdrawal: async (id: string, status: 'approved' | 'rejected', transactionRef?: string, rejectionReason?: string): Promise<{ success: boolean; withdrawal: WithdrawalRequest }> => {
    const res = await fetch(`/api/admin/withdrawals/${id}/process`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status, transactionRef, rejectionReason, adminId: 'ADMIN-MAIN' }),
    });
    return res.json();
  },

  updateSettings: async (settings: Partial<AppSettings>): Promise<{ success: boolean; settings: AppSettings }> => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings),
    });
    return res.json();
  },

  getAdminLogs: async (): Promise<AdminLog[]> => {
    const res = await fetch('/api/admin/logs', { headers: getHeaders() });
    return res.json();
  },
};
