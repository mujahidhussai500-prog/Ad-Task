export type UserStatus = 'active' | 'suspended' | 'flagged' | 'banned';
export type WithdrawalStatus = 'pending' | 'processing' | 'approved' | 'rejected' | 'cancelled';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket' | 'Bank Transfer';
export type TaskCategory = 'Sponsored Video' | 'Visit & Read' | 'Survey' | 'Quiz' | 'App Install' | 'Special Event';
export type TransactionType = 'Task Reward' | 'Daily Bonus' | 'Referral Bonus' | 'Quiz Reward' | 'Withdrawal' | 'Admin Adjustment';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  photoUrl: string;
  balance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  referralCode: string;
  referredBy?: string;
  totalReferrals: number;
  referralEarnings: number;
  status: UserStatus;
  createdAt: string;
  lastActive: string;
  dailyTasksCompleted: number;
  dailyEarnings: number;
  lastCheckinDate?: string;
  checkinStreak: number;
  role: 'user' | 'admin';
}

export interface AdTask {
  id: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
  category: TaskCategory;
  reward: number; // in BDT
  durationSeconds: number;
  dailyLimit: number;
  sponsorName: string;
  sponsorUrl?: string;
  adUrl?: string;
  videoUrl?: string;
  status: 'active' | 'inactive';
  completedCount: number;
  createdAt: string;
}

export interface TaskCompletion {
  id: string;
  uid: string;
  taskId: string;
  taskTitle: string;
  reward: number;
  completedAt: string;
}

export interface Transaction {
  id: string;
  uid: string;
  type: TransactionType;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  description: string;
  descriptionBn: string;
  timestamp: string;
  referenceId?: string;
}

export interface WithdrawalRequest {
  id: string;
  uid: string;
  userName: string;
  userPhone: string;
  method: PaymentMethod;
  accountNumber: string;
  amount: number;
  charge: number;
  totalDeduction: number;
  status: WithdrawalStatus;
  transactionRef?: string;
  createdAt: string;
  processedAt?: string;
  rejectionReason?: string;
}

export interface DailyCheckinDay {
  day: number;
  reward: number;
  claimed: boolean;
  isToday: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  questionBn: string;
  options: string[];
  optionsBn: string[];
  correctIndex: number;
  reward: number;
}

export interface NotificationItem {
  id: string;
  uid: string;
  title: string;
  titleBn: string;
  message: string;
  messageBn: string;
  timestamp: string;
  read: boolean;
  type: 'system' | 'reward' | 'withdrawal' | 'announcement';
}

export interface AppSettings {
  appName: string;
  logoUrl: string;
  minimumWithdrawal: number;
  maximumWithdrawal: number;
  withdrawalChargePercent: number;
  dailyTaskLimit: number;
  dailyEarningLimit: number;
  referralReward: number;
  maintenanceMode: boolean;
  supportContact: string;
  announcement: string;
  announcementBn: string;
}

export interface AdminLog {
  id: string;
  adminId: string;
  action: string;
  targetUid?: string;
  details: string;
  timestamp: string;
}

export interface LeaderboardUser {
  rank: number;
  uid: string;
  name: string;
  phone: string;
  photoUrl: string;
  totalEarned: number;
  dailyEarnings: number;
  totalReferrals: number;
  dailyTasksCompleted: number;
  badge?: string;
}

export interface FlutterFile {
  path: string;
  name: string;
  category: 'pubspec' | 'main' | 'models' | 'screens' | 'controllers' | 'services' | 'backend';
  content: string;
}
