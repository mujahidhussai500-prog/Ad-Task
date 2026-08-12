import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initializeApp as initAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import firebaseConfig from './firebase-applet-config.json';
import {
  UserProfile,
  AdTask,
  Transaction,
  WithdrawalRequest,
  NotificationItem,
  AppSettings,
  AdminLog,
  QuizQuestion,
} from './src/types';

// Initialize Firebase Admin SDK
if (getAdminApps().length === 0) {
  try {
    initAdminApp({
      projectId: firebaseConfig.projectId,
    });
  } catch (err) {
    console.warn('Firebase Admin init warning:', err);
  }
}

let firestoreDb: any = null;
try {
  firestoreDb = getAdminFirestore(firebaseConfig.firestoreDatabaseId || '(default)');
} catch (err) {
  console.warn('Firestore instance warning:', err);
}

// Helper to normalize mobile phone numbers for fuzzy matching
function cleanPhone(p: string | undefined | null): string {
  if (!p) return '';
  let cleaned = String(p).trim().replace(/\D/g, '');
  if (cleaned.startsWith('880')) {
    cleaned = '0' + cleaned.substring(3);
  }
  return cleaned;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const DATA_FILE = path.join(process.cwd(), 'adtaskbd_store.json');

  // In-memory Database state with initial seed data
  let appSettings: AppSettings = {
    appName: 'AdTask BD',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    minimumWithdrawal: 100,
    maximumWithdrawal: 5000,
    withdrawalChargePercent: 15,
    dailyTaskLimit: 20,
    dailyEarningLimit: 50,
    referralReward: 10,
    maintenanceMode: false,
    supportContact: 'https://t.me/AdTaskBD_Support',
    announcement: '🎉 Welcome to AdTask BD! Complete daily sponsored tasks and earn real BDT rewards daily.',
    announcementBn: '🎉 AdTask BD তে আপনাকে স্বাগতম! প্রতিদিন স্পন্সরড টাস্ক পূরণ করুন এবং বিকাশ/নগদে টাকা তুলে নিন।',
  };

  let currentUser: UserProfile = {
    uid: 'USR-882910',
    name: 'Tanvir Hossain',
    email: 'tanvir@adtaskbd.com',
    phone: '01712345678',
    password: 'pass123',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    balance: 125.50,
    pendingBalance: 0.00,
    totalEarned: 850.50,
    totalWithdrawn: 725.00,
    referralCode: 'ADBD8492',
    totalReferrals: 12,
    referralEarnings: 120.00,
    status: 'active',
    createdAt: '2026-01-15T10:00:00Z',
    lastActive: new Date().toISOString(),
    dailyTasksCompleted: 4,
    dailyEarnings: 18.00,
    checkinStreak: 3,
    lastCheckinDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // yesterday
    role: 'user',
  };

  let allUsers: UserProfile[] = [
    currentUser,
    {
      uid: 'USR-01963076409',
      name: 'User 01963076409',
      email: '01963076409@adtaskbd.com',
      phone: '01963076409',
      password: 'mmmmmmmm',
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      balance: 10.00,
      pendingBalance: 0,
      totalEarned: 10.00,
      totalWithdrawn: 0,
      referralCode: 'ADBD6409',
      totalReferrals: 0,
      referralEarnings: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      dailyTasksCompleted: 0,
      dailyEarnings: 0,
      checkinStreak: 0,
      role: 'user',
    },
    {
      uid: 'USR-902112',
      name: 'Rahim Uddin',
      email: 'rahim@gmail.com',
      phone: '01898765432',
      password: 'pass123',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      balance: 340.00,
      pendingBalance: 150.00,
      totalEarned: 1450.00,
      totalWithdrawn: 1000.00,
      referralCode: 'ADBD9021',
      totalReferrals: 8,
      referralEarnings: 80.00,
      status: 'active',
      createdAt: '2026-02-01T12:00:00Z',
      lastActive: new Date().toISOString(),
      dailyTasksCompleted: 8,
      dailyEarnings: 24.00,
      checkinStreak: 5,
      role: 'user',
    },
    {
      uid: 'USR-301294',
      name: 'Nusrat Jahan',
      email: 'nusrat@gmail.com',
      phone: '01677889900',
      password: 'pass123',
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      balance: 85.00,
      pendingBalance: 0.00,
      totalEarned: 350.00,
      totalWithdrawn: 265.00,
      referralCode: 'ADBD3012',
      totalReferrals: 3,
      referralEarnings: 30.00,
      status: 'active',
      createdAt: '2026-02-10T14:30:00Z',
      lastActive: new Date().toISOString(),
      dailyTasksCompleted: 2,
      dailyEarnings: 6.00,
      checkinStreak: 1,
      role: 'user',
    },
  ];

  let adTasks: AdTask[] = [
    {
      id: 'TASK-101',
      title: 'Watch Sponsored Tech Review',
      titleBn: 'স্পন্সরড টেক রিভিউ ভিডিও দেখুন',
      description: 'Watch the full 30-second video or visit ad link from our partner to earn reward.',
      descriptionBn: 'আমাদের পার্টনারের ৩০ সেকেন্ডের এড লিংক ভিজিট করুন এবং পুরস্কার পান।',
      category: 'Sponsored Video',
      reward: 3.50,
      durationSeconds: 30,
      dailyLimit: 5,
      sponsorName: 'TechGear BD',
      adUrl: 'https://example.com/techgear-bd-promo',
      sponsorUrl: 'https://example.com/techgear-bd-promo',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      status: 'active',
      completedCount: 1420,
      createdAt: '2026-03-01T08:00:00Z',
    },
    {
      id: 'TASK-102',
      title: 'Visit Partner E-Commerce Offer',
      titleBn: 'ই-কমার্স স্পেশাল অফার পেজ ভিজিট করুন',
      description: 'Visit the partner ad link for 30 seconds and view the discount collection.',
      descriptionBn: 'পার্টনার এড লিংক পেজে ৩০ সেকেন্ড থাকুন এবং অফার দেখুন।',
      category: 'Visit & Read',
      reward: 2.00,
      durationSeconds: 30,
      dailyLimit: 8,
      sponsorName: 'Daraz BD Partner',
      adUrl: 'https://example.com/daraz-partner-offer',
      sponsorUrl: 'https://example.com/daraz-partner-offer',
      status: 'active',
      completedCount: 2890,
      createdAt: '2026-03-02T09:00:00Z',
    },
    {
      id: 'TASK-103',
      title: 'Quick Consumer Opinion Survey',
      titleBn: 'ভোক্তা মতামত জরিপ লিংক ভিজিট করুন',
      description: 'Visit the partner survey ad link for 30 seconds to claim reward.',
      descriptionBn: 'জরিপ এড লিংক পেজে ৩০ সেকেন্ড থাকুন এবং পুরষ্কার ক্লেইম করুন।',
      category: 'Survey',
      reward: 5.00,
      durationSeconds: 30,
      dailyLimit: 3,
      sponsorName: 'Insight BD Research',
      adUrl: 'https://example.com/insight-survey-ad',
      sponsorUrl: 'https://example.com/insight-survey-ad',
      status: 'active',
      completedCount: 850,
      createdAt: '2026-03-03T11:00:00Z',
    },
    {
      id: 'TASK-104',
      title: 'Bangla Knowledge Quiz Challenge',
      titleBn: 'বাংলাদেশ ও সাধারণ জ্ঞান কুইজ',
      description: 'Test your general knowledge with 3 quick questions and claim instantly.',
      descriptionBn: '৩টি সাধারণ জ্ঞান প্রশ্নের সঠিক উত্তর দিয়ে পুরষ্কার জিতে নিন।',
      category: 'Quiz',
      reward: 4.00,
      durationSeconds: 30,
      dailyLimit: 2,
      sponsorName: 'AdTask BD Academic',
      status: 'active',
      completedCount: 3100,
      createdAt: '2026-03-04T10:00:00Z',
    },
    {
      id: 'TASK-105',
      title: 'Special Fintech Partner Video',
      titleBn: 'ফিনটেক স্পেশাল বিজ্ঞাপন দেখুন',
      description: 'Watch 25 seconds video detailing digital payment safety tips.',
      descriptionBn: 'ডিজিটাল পেমেন্ট নিরাপত্তা নিয়ে ২৫ সেকেন্ডের ভিডিও টিউটোরিয়াল দেখুন।',
      category: 'Sponsored Video',
      reward: 3.00,
      durationSeconds: 25,
      dailyLimit: 5,
      sponsorName: 'bKash Merchant Partner',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      status: 'active',
      completedCount: 1950,
      createdAt: '2026-03-05T12:00:00Z',
    },
  ];

  let transactions: Transaction[] = [
    {
      id: 'TXN-991823',
      uid: 'USR-882910',
      type: 'Task Reward',
      amount: 3.50,
      status: 'completed',
      description: 'Task Reward: Watch Sponsored Tech Review',
      descriptionBn: 'টাস্ক পুরষ্কার: টেক রিভিউ ভিডিও দেখুন',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'TXN-991820',
      uid: 'USR-882910',
      type: 'Daily Bonus',
      amount: 3.00,
      status: 'completed',
      description: 'Daily Check-in Day 3 Bonus',
      descriptionBn: 'দৈনিক চেক-ইন ৩য় দিনের বোনাস',
      timestamp: new Date(Date.now() - 28800000).toISOString(),
    },
    {
      id: 'TXN-991800',
      uid: 'USR-882910',
      type: 'Referral Bonus',
      amount: 10.00,
      status: 'completed',
      description: 'Referral reward for user Rahim Uddin',
      descriptionBn: 'রেফারেল বোনাস: রহিম উদ্দিন',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'TXN-991750',
      uid: 'USR-882910',
      type: 'Withdrawal',
      amount: 500.00,
      status: 'completed',
      description: 'bKash Withdrawal Approved (Ref: 8X92K11)',
      descriptionBn: 'বিকাশ উত্তোলন সম্পন্ন (রেফ: 8X92K11)',
      timestamp: new Date(Date.now() - 259200000).toISOString(),
    },
  ];

  let withdrawals: WithdrawalRequest[] = [
    {
      id: 'WTH-552101',
      uid: 'USR-902112',
      userName: 'Rahim Uddin',
      userPhone: '01898765432',
      method: 'bKash',
      accountNumber: '01898765432',
      amount: 150.00,
      charge: 22.50,
      totalDeduction: 172.50,
      status: 'pending',
      createdAt: new Date(Date.now() - 14400000).toISOString(),
    },
    {
      id: 'WTH-552090',
      uid: 'USR-882910',
      userName: 'Tanvir Hossain',
      userPhone: '01712345678',
      method: 'bKash',
      accountNumber: '01712345678',
      amount: 500.00,
      charge: 75.00,
      totalDeduction: 575.00,
      status: 'approved',
      transactionRef: '8X92K11',
      createdAt: new Date(Date.now() - 260000000).toISOString(),
      processedAt: new Date(Date.now() - 259200000).toISOString(),
    },
  ];

  let notifications: NotificationItem[] = [
    {
      id: 'NOTIF-01',
      uid: 'USR-882910',
      title: 'Task Completed!',
      titleBn: 'টাস্ক সম্পন্ন হয়েছে!',
      message: 'You earned ৳3.50 for watching the sponsored video.',
      messageBn: 'স্পন্সরড ভিডিও দেখে আপনি ৳৩.৫০ অর্জন করেছেন।',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false,
      type: 'reward',
    },
    {
      id: 'NOTIF-02',
      uid: 'USR-882910',
      title: 'Withdrawal Approved',
      titleBn: 'উত্তোলন অনুমোদিত হয়েছে',
      message: 'Your ৳500.00 bKash withdrawal was sent to 01712345678.',
      messageBn: 'আপনার ৳৫০০ বিকাশ উত্তোলন সফলভাবে পাঠানো হয়েছে।',
      timestamp: new Date(Date.now() - 259200000).toISOString(),
      read: true,
      type: 'withdrawal',
    },
    {
      id: 'NOTIF-03',
      uid: 'USR-882910',
      title: 'Daily Bonus Ready',
      titleBn: 'দৈনিক বোনাস প্রস্তুত',
      message: 'Claim your Day 4 daily check-in bonus now!',
      messageBn: 'আপনার ৪র্থ দিনের চেক-ইন বোনাস এখনই দাবি করুন!',
      timestamp: new Date().toISOString(),
      read: false,
      type: 'system',
    },
  ];

  let adminLogs: AdminLog[] = [
    {
      id: 'LOG-1001',
      adminId: 'ADMIN-01',
      action: 'SETTINGS_UPDATE',
      details: 'Updated Minimum Withdrawal limit to ৳100 and Daily Earning limit to ৳50',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'LOG-1002',
      adminId: 'ADMIN-01',
      action: 'WITHDRAWAL_APPROVE',
      targetUid: 'USR-882910',
      details: 'Approved ৳500 bKash withdrawal for Tanvir Hossain with TxnRef: 8X92K11',
      timestamp: new Date(Date.now() - 259200000).toISOString(),
    },
  ];

  const quizQuestions: QuizQuestion[] = [
    {
      id: 'Q-01',
      question: 'What is the national currency of Bangladesh?',
      questionBn: 'বাংলাদেশের জাতীয় মুদ্রার নাম কি?',
      options: ['Rupee', 'Taka (BDT)', 'Dollar', 'Ringtgit'],
      optionsBn: ['রুপি', 'টাকা (BDT)', 'ডলার', 'রিঙ্গিত'],
      correctIndex: 1,
      reward: 2.00,
    },
    {
      id: 'Q-02',
      question: 'Which year did Bangladesh achieve independence?',
      questionBn: 'বাংলাদেশ কোন সালে স্বাধীনতা লাভ করে?',
      options: ['1952', '1969', '1971', '1990'],
      optionsBn: ['১৯৫২', '১৯৬৯', '১৯৭১', '১৯৯০'],
      correctIndex: 2,
      reward: 2.00,
    },
    {
      id: 'Q-03',
      question: 'What is the capital of Bangladesh?',
      questionBn: 'বাংলাদেশের রাজধানী কোথায়?',
      options: ['Chittagong', 'Dhaka', 'Sylhet', 'Rajshahi'],
      optionsBn: ['চট্টগ্রাম', 'ঢাকা', 'সিলেট', 'রাজশাহী'],
      correctIndex: 1,
      reward: 2.00,
    },
  ];

  // Helper function to update active user profile balance atomically
  const creditUserBalance = (uid: string, amount: number, description: string, descriptionBn: string, type: Transaction['type']) => {
    const user = allUsers.find(u => u.uid === uid);
    if (!user) return null;

    user.balance += amount;
    user.totalEarned += amount;
    user.dailyEarnings += amount;

    if (uid === currentUser.uid) {
      currentUser.balance = user.balance;
      currentUser.totalEarned = user.totalEarned;
      currentUser.dailyEarnings = user.dailyEarnings;
    }

    const newTxn: Transaction = {
      id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      uid,
      type,
      amount,
      status: 'completed',
      description,
      descriptionBn,
      timestamp: new Date().toISOString(),
    };
    transactions.unshift(newTxn);

    // Push notification
    notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      uid,
      title: 'Reward Credited! 🎉',
      titleBn: 'পুরস্কার যোগ করা হয়েছে! 🎉',
      message: `${description} (+৳${amount.toFixed(2)})`,
      messageBn: `${descriptionBn} (+৳${amount.toFixed(2)})`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'reward',
    });

    saveData();

    return { user, transaction: newTxn };
  };

  // Load and save state to disk
  const syncWithdrawalTransactions = () => {
    withdrawals.forEach(w => {
      // Find matching transaction
      const txn = transactions.find(
        t => t.referenceId === w.id || (t.uid === w.uid && t.type === 'Withdrawal' && Math.abs(t.amount - (w.totalDeduction || w.amount * 1.15)) < 1)
      );
      if (txn) {
        if (w.status === 'approved' && txn.status !== 'completed') {
          txn.status = 'completed';
        } else if (w.status === 'rejected' && txn.status !== 'failed') {
          txn.status = 'failed';
        }
      }
    });
  };

  const loadData = () => {
    if (fs.existsSync(DATA_FILE)) {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const data = JSON.parse(raw);
        if (data.allUsers && Array.isArray(data.allUsers) && data.allUsers.length > 0) {
          allUsers = data.allUsers;
        }
        if (data.withdrawals && Array.isArray(data.withdrawals)) {
          withdrawals = data.withdrawals;
        }
        if (data.transactions && Array.isArray(data.transactions)) {
          transactions = data.transactions;
        }
        if (data.notifications && Array.isArray(data.notifications)) {
          notifications = data.notifications;
        }
        if (data.appSettings) {
          appSettings = { ...appSettings, ...data.appSettings };
        }
        syncWithdrawalTransactions();
      } catch (e) {
        console.error('Error loading data store:', e);
      }
    }

    // Try loading async from Firestore as primary cloud backup
    if (firestoreDb) {
      firestoreDb.collection('app_store').doc('main').get().then((docSnap: any) => {
        if (docSnap.exists) {
          const cloudData = docSnap.data();
          if (cloudData.allUsers && Array.isArray(cloudData.allUsers) && cloudData.allUsers.length > 0) {
            allUsers = cloudData.allUsers;
          }
          if (cloudData.withdrawals && Array.isArray(cloudData.withdrawals)) {
            withdrawals = cloudData.withdrawals;
          }
          if (cloudData.transactions && Array.isArray(cloudData.transactions)) {
            transactions = cloudData.transactions;
          }
          if (cloudData.notifications && Array.isArray(cloudData.notifications)) {
            notifications = cloudData.notifications;
          }
          if (cloudData.appSettings) {
            appSettings = { ...appSettings, ...cloudData.appSettings };
          }
          syncWithdrawalTransactions();
        }
      }).catch((err: any) => {
        console.warn('Firestore initial fetch warning:', err?.message || err);
      });
    }
  };

  const saveData = () => {
    try {
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify({ allUsers, withdrawals, transactions, notifications, appSettings }, null, 2)
      );
    } catch (e) {
      console.error('Error saving data store:', e);
    }

    // Async sync to Firestore
    if (firestoreDb) {
      firestoreDb.collection('app_store').doc('main').set({
        allUsers,
        withdrawals,
        transactions,
        notifications,
        appSettings,
        updatedAt: new Date().toISOString(),
      }, { merge: true }).catch((err: any) => {
        console.warn('Firestore sync warning:', err?.message || err);
      });
    }
  };

  loadData();
  saveData();

  // Header-based session middleware to keep active user session
  app.use((req, res, next) => {
    const reqUid = req.headers['x-user-uid'];
    if (reqUid && typeof reqUid === 'string') {
      const found = allUsers.find(u => u.uid === reqUid);
      if (found) {
        currentUser = found;
      }
    }
    next();
  });

  // REST API ROUTES
  
  // App Config & Settings
  app.get('/api/settings', (req, res) => {
    res.json(appSettings);
  });

  // Current User Profile
  app.get('/api/auth/me', (req, res) => {
    res.json(currentUser);
  });

  // User Registration Endpoint
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password, referralCode } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ success: false, message: 'নাম, মোবাইল নম্বর এবং পাসওয়ার্ড আবশ্যক।' });
    }

    const targetPhoneClean = cleanPhone(phone);

    const existingUser = allUsers.find(u => {
      const uPhoneClean = cleanPhone(u.phone);
      return (
        (uPhoneClean && targetPhoneClean && uPhoneClean === targetPhoneClean) ||
        u.phone.trim() === phone.trim() ||
        (email && u.email.toLowerCase() === email.toLowerCase())
      );
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিপূর্বে অ্যাকাউন্ট খোলা হয়েছে। অনুগ্রহ করে পাসওয়ার্ড দিয়ে লগইন করুন।',
      });
    }

    const newCode = `ADBD${Math.floor(1000 + Math.random() * 9000)}`;
    const newUid = `USR-${Math.floor(100000 + Math.random() * 900000)}`;

    const newUser: UserProfile = {
      uid: newUid,
      name,
      email: email || `${phone}@adtaskbd.com`,
      phone,
      password: password,
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      balance: 10.00, // Welcome signup bonus BDT 10
      pendingBalance: 0,
      totalEarned: 10.00,
      totalWithdrawn: 0,
      referralCode: newCode,
      referredBy: referralCode || undefined,
      totalReferrals: 0,
      referralEarnings: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      dailyTasksCompleted: 0,
      dailyEarnings: 0,
      checkinStreak: 0,
      role: 'user',
    };

    allUsers.unshift(newUser);
    currentUser = newUser;
    saveData();

    res.json({
      success: true,
      message: 'রেজিস্ট্রেশন সফল হয়েছে! ৳১০ ওয়েলকাম বোনাস আপনার ব্যালেন্সে যোগ করা হয়েছে।',
      user: currentUser,
    });
  });

  // Auth Login Endpoint with Password and Ban Check
  app.post('/api/auth/login', (req, res) => {
    const { emailOrPhone, phone, email, password } = req.body;
    const identifier = (emailOrPhone || phone || email || '').trim();

    if (!identifier) {
      return res.status(400).json({ success: false, message: 'মোবাইল নম্বর বা ইমেইল প্রদান করুন।' });
    }

    const targetClean = cleanPhone(identifier);

    const user = allUsers.find(u => {
      const uClean = cleanPhone(u.phone);
      return (
        (uClean && targetClean && uClean === targetClean) ||
        u.phone.trim().toLowerCase() === identifier.toLowerCase() ||
        u.email.trim().toLowerCase() === identifier.toLowerCase() ||
        u.uid.trim().toLowerCase() === identifier.toLowerCase()
      );
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'অ্যাকাউন্ট পাওয়া যায়নি। অনুগ্রহ করে "রেজিস্ট্রেশন" এ গিয়ে ২ সেকেন্ডে নতুন অ্যাকাউন্ট খুলে নিন।',
      });
    }

    // Check Password if provided in payload or check user password
    if (password && user.password && user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'পাসওয়ার্ড ভুল হয়েছে! অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।',
      });
    }

    // Check Ban/Suspended status
    if (user.status === 'banned' || user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: `আপনার অ্যাকাউন্টটি এডমিন দ্বারা ${user.status === 'banned' ? 'ব্যান (Banned)' : 'স্থগিত (Suspended)'} করা হয়েছে। সহায়তার জন্য সাপোর্ট টিমে যোগাযোগ করুন।`,
      });
    }

    user.lastActive = new Date().toISOString();
    currentUser = user;
    saveData();

    res.json({ success: true, message: 'লগইন সফল হয়েছে!', user: currentUser });
  });

  // Logout Endpoint
  app.post('/api/auth/logout', (req, res) => {
    res.json({ success: true, message: 'লগআউট সফল হয়েছে।' });
  });

  // Ad Tasks List
  app.get('/api/tasks', (req, res) => {
    res.json({
      tasks: adTasks,
      dailyCompleted: currentUser.dailyTasksCompleted,
      dailyEarnings: currentUser.dailyEarnings,
      dailyTaskLimit: appSettings.dailyTaskLimit,
      dailyEarningLimit: appSettings.dailyEarningLimit,
    });
  });

  // Claim Ad Task (Server-Side Verification of timer and daily limits)
  app.post('/api/tasks/claim', (req, res) => {
    const { taskId, timeSpentSeconds } = req.body;
    const task = adTasks.find(t => t.id === taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: 'টাস্ক পাওয়া যায়নি।' });
    }

    // Check minimum timer requirement
    if (timeSpentSeconds < task.durationSeconds - 2) {
      return res.status(400).json({
        success: false,
        message: `নির্ধারিত ${task.durationSeconds} সেকেন্ড সময়সীমা পূর্ণ হয়নি। দয়া করে পুনরায় চেষ্টা করুন।`,
      });
    }

    // Check Daily Task Limit
    if (currentUser.dailyTasksCompleted >= appSettings.dailyTaskLimit) {
      return res.status(400).json({
        success: false,
        message: `আজকের নির্ধারিত সর্বোচ্চ ${appSettings.dailyTaskLimit} টি টাস্কের সীমা পূর্ণ হয়েছে। আগামীকাল আবার চেষ্টা করুন।`,
      });
    }

    // Check Daily Earning Limit
    if (currentUser.dailyEarnings + task.reward > appSettings.dailyEarningLimit) {
      return res.status(400).json({
        success: false,
        message: `আজকের সর্বোচ্চ আয় ৳${appSettings.dailyEarningLimit} আর্ন লিমিট অতিক্রম করবে।`,
      });
    }

    currentUser.dailyTasksCompleted += 1;
    task.completedCount += 1;

    const result = creditUserBalance(
      currentUser.uid,
      task.reward,
      `Task Reward: ${task.title}`,
      `টাস্ক পুরষ্কার: ${task.titleBn}`,
      'Task Reward'
    );

    res.json({
      success: true,
      reward: task.reward,
      newBalance: currentUser.balance,
      dailyCompleted: currentUser.dailyTasksCompleted,
      dailyEarnings: currentUser.dailyEarnings,
    });
  });

  // Daily Check-In
  app.get('/api/daily-checkin', (req, res) => {
    const streak = currentUser.checkinStreak || 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const alreadyClaimedToday = currentUser.lastCheckinDate === todayStr;

    const rewardGrid = [
      { day: 1, reward: 1.00 },
      { day: 2, reward: 2.00 },
      { day: 3, reward: 3.00 },
      { day: 4, reward: 5.00 },
      { day: 5, reward: 7.00 },
      { day: 6, reward: 10.00 },
      { day: 7, reward: 20.00 },
    ];

    res.json({
      streak,
      alreadyClaimedToday,
      rewardGrid,
      nextReward: rewardGrid[Math.min(streak, 6)].reward,
    });
  });

  app.post('/api/daily-checkin/claim', (req, res) => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (currentUser.lastCheckinDate === todayStr) {
      return res.status(400).json({
        success: false,
        message: 'আপনি আজকের দৈনিক বোনাস ইতিপূর্বে দাবি করেছেন।',
      });
    }

    const rewardGrid = [1.00, 2.00, 3.00, 5.00, 7.00, 10.00, 20.00];
    let nextStreak = (currentUser.checkinStreak % 7) + 1;
    let rewardAmount = rewardGrid[nextStreak - 1];

    currentUser.checkinStreak = nextStreak;
    currentUser.lastCheckinDate = todayStr;

    creditUserBalance(
      currentUser.uid,
      rewardAmount,
      `Daily Check-in Day ${nextStreak} Bonus`,
      `দৈনিক চেক-ইন ${nextStreak}ম দিনের বোনাস`,
      'Daily Bonus'
    );

    res.json({
      success: true,
      reward: rewardAmount,
      streak: nextStreak,
      newBalance: currentUser.balance,
    });
  });

  // Quiz Endpoint
  app.get('/api/quiz', (req, res) => {
    res.json({ questions: quizQuestions });
  });

  app.post('/api/quiz/claim', (req, res) => {
    const { score, total } = req.body;
    if (score < total) {
      return res.status(400).json({ success: false, message: 'সবগুলো প্রশ্নের সঠিক উত্তর দেওয়া আবশ্যক।' });
    }

    const quizReward = 5.00;
    creditUserBalance(
      currentUser.uid,
      quizReward,
      'Quiz Challenge Reward',
      'সাধারণ জ্ঞান কুইজ বিজয়ী পুরস্কার',
      'Quiz Reward'
    );

    res.json({
      success: true,
      reward: quizReward,
      newBalance: currentUser.balance,
    });
  });

  // Wallet & Transactions
  app.get('/api/wallet', (req, res) => {
    syncWithdrawalTransactions();
    const userTxns = transactions.filter(t => t.uid === currentUser.uid);
    res.json({
      balance: currentUser.balance,
      pendingBalance: currentUser.pendingBalance,
      totalEarned: currentUser.totalEarned,
      totalWithdrawn: currentUser.totalWithdrawn,
      transactions: userTxns,
    });
  });

  // Create Withdrawal Request
  app.post('/api/withdraw', (req, res) => {
    const { method, accountNumber, amount } = req.body;
    const numAmount = parseFloat(amount);

    if (!method || !accountNumber || isNaN(numAmount)) {
      return res.status(400).json({ success: false, message: 'সকল তথ্য সঠিকভাবে প্রদান করুন।' });
    }

    if (numAmount < appSettings.minimumWithdrawal) {
      return res.status(400).json({
        success: false,
        message: `সর্বনিম্ন উত্তোলনের পরিমাণ ৳${appSettings.minimumWithdrawal} BDT।`,
      });
    }

    if (numAmount > appSettings.maximumWithdrawal) {
      return res.status(400).json({
        success: false,
        message: `সর্বোচ্চ উত্তোলনের পরিমাণ ৳${appSettings.maximumWithdrawal} BDT।`,
      });
    }

    // Calculate 15% charge and total deduction from main balance
    const chargePercent = appSettings.withdrawalChargePercent || 15;
    const chargeAmount = Math.round(numAmount * (chargePercent / 100) * 100) / 100;
    const totalDeduction = Math.round((numAmount + chargeAmount) * 100) / 100;

    if (currentUser.balance < totalDeduction) {
      return res.status(400).json({
        success: false,
        message: `আপনার মেইন ব্যালেন্স পর্যাপ্ত নয়। ৳${numAmount} ক্যাশআউটের জন্য ${chargePercent}% চার্জসহ (৳${chargeAmount}) মোট ৳${totalDeduction.toFixed(2)} ব্যালেন্স প্রয়োজন।`,
      });
    }

    // Check existing pending withdrawal
    const existingPending = withdrawals.find(w => w.uid === currentUser.uid && w.status === 'pending');
    if (existingPending) {
      return res.status(400).json({
        success: false,
        message: 'আপনার একটি উত্তোলন অনুরোধ ইতোমধ্যেই পেন্ডিং অবস্থায় রয়েছে।',
      });
    }

    // Deduct totalDeduction (amount + 15% fee) from main balance to pending balance
    currentUser.balance -= totalDeduction;
    currentUser.pendingBalance += totalDeduction;

    const newWithdrawal: WithdrawalRequest = {
      id: `WTH-${Math.floor(100000 + Math.random() * 900000)}`,
      uid: currentUser.uid,
      userName: currentUser.name,
      userPhone: currentUser.phone,
      method,
      accountNumber,
      amount: numAmount,
      charge: chargeAmount,
      totalDeduction: totalDeduction,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    withdrawals.unshift(newWithdrawal);

    // Record Transaction
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      uid: currentUser.uid,
      type: 'Withdrawal',
      amount: totalDeduction,
      status: 'pending',
      description: `Withdrawal via ${method} (${accountNumber}) - Payout ৳${numAmount} + Fee ৳${chargeAmount}`,
      descriptionBn: `${method} মাধ্যমে উত্তোলন (ক্যাশআউট ৳${numAmount} + ১৫% চার্জ ৳${chargeAmount} = মোট ৳${totalDeduction})`,
      timestamp: new Date().toISOString(),
      referenceId: newWithdrawal.id,
    };
    transactions.unshift(newTxn);

    // Add notification
    notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      uid: currentUser.uid,
      title: 'Withdrawal Requested ⏳',
      titleBn: 'উত্তোলন অনুরোধ গৃহীত হয়েছে ⏳',
      message: `Your ৳${numAmount} ${method} withdrawal request (charge ৳${chargeAmount}) is under review.`,
      messageBn: `আপনার ৳${numAmount} টাকার ${method} উত্তোলন অনুরোধটি (১৫% চার্জ ৳${chargeAmount} সহ মোট ৳${totalDeduction}) পর্যালোচনায় আছে।`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'withdrawal',
    });

    res.json({
      success: true,
      message: 'আপনার উত্তোলন অনুরোধটি সফলভাবে জমা নেওয়া হয়েছে।',
      withdrawal: newWithdrawal,
      newBalance: currentUser.balance,
      newPending: currentUser.pendingBalance,
    });
  });

  // User Notifications
  app.get('/api/notifications', (req, res) => {
    const userNotifs = notifications.filter(n => n.uid === currentUser.uid);
    res.json(userNotifs);
  });

  app.post('/api/notifications/read-all', (req, res) => {
    notifications.forEach(n => {
      if (n.uid === currentUser.uid) n.read = true;
    });
    res.json({ success: true });
  });

  // Leaderboard / Top Earners Ranking Endpoint
  app.get('/api/leaderboard', (req, res) => {
    const sanitizeUser = (u: UserProfile) => {
      const p = u.phone || '';
      const maskedPhone = p.length >= 8 ? `${p.slice(0, 4)}***${p.slice(-4)}` : p;
      let badge = 'VIP Member';
      if (u.totalEarned >= 5000) badge = '💎 Diamond Earner';
      else if (u.totalEarned >= 2000) badge = '🔥 Pro Earner';
      else if (u.totalEarned >= 500) badge = '⚡ Fast Worker';

      return {
        uid: u.uid,
        name: u.name || `User ${maskedPhone}`,
        phone: maskedPhone,
        photoUrl: u.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        totalEarned: u.totalEarned || 0,
        dailyEarnings: u.dailyEarnings || 0,
        totalReferrals: u.totalReferrals || 0,
        dailyTasksCompleted: u.dailyTasksCompleted || 0,
        badge,
      };
    };

    // Top Earners (Overall Total Earned)
    const topEarners = [...allUsers]
      .sort((a, b) => b.totalEarned - a.totalEarned)
      .slice(0, 20)
      .map((u, idx) => ({ ...sanitizeUser(u), rank: idx + 1 }));

    // Top Referrers
    const topReferrers = [...allUsers]
      .sort((a, b) => b.totalReferrals - a.totalReferrals)
      .slice(0, 20)
      .map((u, idx) => ({ ...sanitizeUser(u), rank: idx + 1 }));

    // Daily Top
    const dailyEarners = [...allUsers]
      .sort((a, b) => b.dailyEarnings - a.dailyEarnings)
      .slice(0, 20)
      .map((u, idx) => ({ ...sanitizeUser(u), rank: idx + 1 }));

    const userRankIndex = [...allUsers]
      .sort((a, b) => b.totalEarned - a.totalEarned)
      .findIndex(u => u.uid === currentUser.uid);

    const userRank = {
      ...sanitizeUser(currentUser),
      rank: userRankIndex !== -1 ? userRankIndex + 1 : allUsers.length,
    };

    res.json({
      topEarners,
      topReferrers,
      dailyEarners,
      userRank,
    });
  });

  // ADMIN PANEL APIs
  
  // Admin Metrics Summary
  app.get('/api/admin/stats', (req, res) => {
    const totalUsersCount = allUsers.length;
    const activeToday = allUsers.filter(u => u.dailyTasksCompleted > 0).length;
    const tasksCompletedToday = adTasks.reduce((acc, t) => acc + t.completedCount, 0);
    const totalRewardsPaid = allUsers.reduce((acc, u) => acc + u.totalEarned, 0);
    const pendingWithdrawalsCount = withdrawals.filter(w => w.status === 'pending').length;
    const pendingWithdrawalSum = withdrawals.filter(w => w.status === 'pending').reduce((acc, w) => acc + w.amount, 0);
    const approvedWithdrawalsSum = withdrawals.filter(w => w.status === 'approved').reduce((acc, w) => acc + w.amount, 0);

    res.json({
      totalUsersCount,
      activeToday,
      tasksCompletedToday,
      totalRewardsPaid,
      pendingWithdrawalsCount,
      pendingWithdrawalSum,
      approvedWithdrawalsSum,
    });
  });

  // Admin User List
  app.get('/api/admin/users', (req, res) => {
    res.json(allUsers);
  });

  // Admin Balance Adjustment
  app.post('/api/admin/users/:uid/adjust-balance', (req, res) => {
    const { uid } = req.params;
    const { amount, reason, adminId } = req.body;

    const user = allUsers.find(u => u.uid === uid);
    if (!user) return res.status(404).json({ success: false, message: 'ব্যবহারকারী পাওয়া যায়নি।' });

    const numAmount = parseFloat(amount);
    user.balance += numAmount;
    if (numAmount > 0) user.totalEarned += numAmount;

    if (user.uid === currentUser.uid) {
      currentUser.balance = user.balance;
    }

    // Immutable audit log
    const log: AdminLog = {
      id: `LOG-${Date.now()}`,
      adminId: adminId || 'ADMIN-MAIN',
      action: 'BALANCE_ADJUSTMENT',
      targetUid: uid,
      details: `Adjusted balance for ${user.name} by ${numAmount >= 0 ? '+' : ''}৳${numAmount}. Reason: ${reason}`,
      timestamp: new Date().toISOString(),
    };
    adminLogs.unshift(log);

    transactions.unshift({
      id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      uid: user.uid,
      type: 'Admin Adjustment',
      amount: Math.abs(numAmount),
      status: 'completed',
      description: `Admin Balance Adjustment (${reason})`,
      descriptionBn: `এডমিন ব্যালেন্স অ্যাডজাস্টমেন্ট (${reason})`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, user, log });
  });

  // Admin User Comprehensive Edit Endpoint (Balance, Password, Status Ban/Unban, Profile)
  app.post('/api/admin/users/:uid/update', (req, res) => {
    const { uid } = req.params;
    const { name, email, phone, password, balance, status, reason, adminId } = req.body;

    const user = allUsers.find(u => u.uid === uid);
    if (!user) return res.status(404).json({ success: false, message: 'ব্যবহারকারী পাওয়া যায়নি।' });

    const changes: string[] = [];

    if (name && name !== user.name) {
      user.name = name;
      changes.push(`Name: ${name}`);
    }
    if (email && email !== user.email) {
      user.email = email;
      changes.push(`Email: ${email}`);
    }
    if (phone && phone !== user.phone) {
      user.phone = phone;
      changes.push(`Phone: ${phone}`);
    }
    if (password && password !== user.password) {
      user.password = password;
      changes.push(`Password changed`);
    }
    if (balance !== undefined && !isNaN(parseFloat(balance)) && parseFloat(balance) !== user.balance) {
      const oldBal = user.balance;
      const newBal = parseFloat(balance);
      const diff = newBal - oldBal;
      user.balance = newBal;
      if (diff > 0) user.totalEarned += diff;
      changes.push(`Balance: ৳${oldBal.toFixed(2)} -> ৳${newBal.toFixed(2)}`);

      // Transaction log
      transactions.unshift({
        id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        uid: user.uid,
        type: 'Admin Adjustment',
        amount: Math.abs(diff),
        status: 'completed',
        description: `Admin balance set to ৳${newBal.toFixed(2)} (${reason || 'Manual Edit'})`,
        descriptionBn: `এডমিন কর্তৃক ব্যালেন্স ৳${newBal.toFixed(2)} নির্ধারণ (${reason || 'ম্যানুয়াল এডিট'})`,
        timestamp: new Date().toISOString(),
      });
    }
    if (status && status !== user.status) {
      const oldStatus = user.status;
      user.status = status;
      changes.push(`Status: ${oldStatus} -> ${status}`);
    }

    if (user.uid === currentUser.uid) {
      currentUser = { ...user };
    }

    const log: AdminLog = {
      id: `LOG-${Date.now()}`,
      adminId: adminId || 'ADMIN-MAIN',
      action: 'USER_ACCOUNT_UPDATE',
      targetUid: uid,
      details: `Updated ${user.name} (${uid}): ${changes.join(', ') || 'No changes'}. Reason: ${reason || 'Admin Panel edit'}`,
      timestamp: new Date().toISOString(),
    };
    adminLogs.unshift(log);

    res.json({ success: true, message: 'ইউজার তথ্য সফলভাবে আপডেট করা হয়েছে।', user, log });
  });

  // Admin Task CRUD
  app.get('/api/admin/tasks', (req, res) => {
    res.json(adTasks);
  });

  app.post('/api/admin/tasks', (req, res) => {
    const newTask: AdTask = {
      id: `TASK-${Math.floor(100 + Math.random() * 900)}`,
      title: req.body.title,
      titleBn: req.body.titleBn || req.body.title,
      description: req.body.description || 'Visit sponsored ad link for required seconds to claim your reward.',
      descriptionBn: req.body.descriptionBn || 'পুরস্কার পেতে এড লিংকে নির্ধারিত সময় অবস্থান করুন।',
      category: req.body.category || 'Visit & Read',
      reward: parseFloat(req.body.reward) || 3.00,
      durationSeconds: parseInt(req.body.durationSeconds) || 30,
      dailyLimit: parseInt(req.body.dailyLimit) || 10,
      sponsorName: req.body.sponsorName || 'AdTask Partner',
      adUrl: req.body.adUrl || req.body.sponsorUrl || 'https://example.com/ad-offer',
      sponsorUrl: req.body.sponsorUrl || req.body.adUrl || 'https://example.com/ad-offer',
      videoUrl: req.body.videoUrl,
      status: 'active',
      completedCount: 0,
      createdAt: new Date().toISOString(),
    };

    adTasks.unshift(newTask);

    // Broadcast Push Notification for New Task
    allUsers.forEach(u => {
      notifications.unshift({
        id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        uid: u.uid,
        title: 'New Task Available! 📺',
        titleBn: 'নতুন টাস্ক যুক্ত হয়েছে! 📺',
        message: `Earn ৳${newTask.reward} by completing "${newTask.title}".`,
        messageBn: `"${newTask.titleBn || newTask.title}" সম্পন্ন করে আয় করুন ৳${newTask.reward}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'reward',
      });
    });

    saveData();
    res.json({ success: true, task: newTask });
  });

  app.put('/api/admin/tasks/:id', (req, res) => {
    const { id } = req.params;
    const index = adTasks.findIndex(t => t.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Task not found' });

    adTasks[index] = { ...adTasks[index], ...req.body };
    res.json({ success: true, task: adTasks[index] });
  });

  // Admin Withdrawals Processing
  app.get('/api/admin/withdrawals', (req, res) => {
    res.json(withdrawals);
  });

  app.post('/api/admin/withdrawals/:id/process', (req, res) => {
    const { id } = req.params;
    const { status, transactionRef, rejectionReason, adminId } = req.body;

    const withdrawal = withdrawals.find(w => w.id === id);
    if (!withdrawal) return res.status(404).json({ success: false, message: 'Withdrawal not found' });

    const user = allUsers.find(u => u.uid === withdrawal.uid);
    const totalDeduction = withdrawal.totalDeduction || Math.round(withdrawal.amount * 1.15 * 100) / 100;

    if (status === 'approved') {
      withdrawal.status = 'approved';
      withdrawal.transactionRef = transactionRef || `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
      withdrawal.processedAt = new Date().toISOString();

      if (user) {
        user.pendingBalance = Math.max(0, user.pendingBalance - totalDeduction);
        user.totalWithdrawn += withdrawal.amount;
        if (user.uid === currentUser.uid) {
          currentUser.pendingBalance = user.pendingBalance;
          currentUser.totalWithdrawn = user.totalWithdrawn;
        }
      }

      notifications.unshift({
        id: `NOTIF-${Date.now()}`,
        uid: withdrawal.uid,
        title: 'Withdrawal Approved! ✅',
        titleBn: 'উত্তোলনের টাকা পাঠানো হয়েছে! ✅',
        message: `Your ৳${withdrawal.amount} ${withdrawal.method} withdrawal was approved. Ref: ${withdrawal.transactionRef}`,
        messageBn: `আপনার ৳${withdrawal.amount} ${withdrawal.method} নম্বর ${withdrawal.accountNumber} এ পাঠানো হয়েছে। ট্রানজ্যাকশন আইডি: ${withdrawal.transactionRef}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'withdrawal',
      });
    } else if (status === 'rejected') {
      withdrawal.status = 'rejected';
      withdrawal.rejectionReason = rejectionReason || 'অ্যাকাউন্ট তথ্য অসংগতিપૂર્ણ।';
      withdrawal.processedAt = new Date().toISOString();

      if (user) {
        // Refund back to user balance from pending
        user.pendingBalance = Math.max(0, user.pendingBalance - totalDeduction);
        user.balance += totalDeduction;
        if (user.uid === currentUser.uid) {
          currentUser.pendingBalance = user.pendingBalance;
          currentUser.balance = user.balance;
        }
      }

      notifications.unshift({
        id: `NOTIF-${Date.now()}`,
        uid: withdrawal.uid,
        title: 'Withdrawal Rejected ❌',
        titleBn: 'উত্তোলন বাতিল হয়েছে ❌',
        message: `Your ৳${withdrawal.amount} withdrawal was rejected. Reason: ${withdrawal.rejectionReason}. ৳${totalDeduction} refunded to balance.`,
        messageBn: `আপনার ৳${withdrawal.amount} টাকা উত্তোলন বাতিল করা হয়েছে। চার্জসহ মোট ৳${totalDeduction.toFixed(2)} মেইন ব্যালেন্সে ফেরত দেওয়া হয়েছে। কারণ: ${withdrawal.rejectionReason}`,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'withdrawal',
      });
    }

    syncWithdrawalTransactions();
    saveData();

    adminLogs.unshift({
      id: `LOG-${Date.now()}`,
      adminId: adminId || 'ADMIN-MAIN',
      action: `WITHDRAWAL_${status.toUpperCase()}`,
      targetUid: withdrawal.uid,
      details: `Processed withdrawal #${withdrawal.id} (${withdrawal.method} ৳${withdrawal.amount}) status to ${status}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, withdrawal });
  });

  // Admin App Settings Update
  app.put('/api/admin/settings', (req, res) => {
    appSettings = { ...appSettings, ...req.body };

    adminLogs.unshift({
      id: `LOG-${Date.now()}`,
      adminId: 'ADMIN-MAIN',
      action: 'SETTINGS_UPDATE',
      details: 'Updated global application settings and fraud control rules.',
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, settings: appSettings });
  });

  // Admin Logs
  app.get('/api/admin/logs', (req, res) => {
    res.json(adminLogs);
  });

  // Vite Integration for frontend app
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AdTask BD Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
