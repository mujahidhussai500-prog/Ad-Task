import { FlutterFile } from '../types';

export const FLUTTER_CODE_FILES: FlutterFile[] = [
  {
    path: 'pubspec.yaml',
    name: 'pubspec.yaml',
    category: 'pubspec',
    content: `name: adtask_bd
description: AdTask BD - Commercial Mobile Earning Application for Android & iOS.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter

  # Firebase Core & Services
  firebase_core: ^3.1.0
  firebase_auth: ^5.1.0
  cloud_firestore: ^5.0.1
  cloud_functions: ^5.0.1
  firebase_messaging: ^15.0.1
  firebase_analytics: ^11.0.1
  firebase_crashlytics: ^4.0.1
  google_sign_in: ^6.2.1

  # Ads
  google_mobile_ads: ^5.1.0

  # State Management & UI
  provider: ^6.1.2
  google_nav_bar: ^5.0.6
  google_fonts: ^6.2.1
  flutter_animate: ^4.5.0
  cached_network_image: ^3.3.1
  percent_indicator: ^4.2.3
  intl: ^0.19.0
  url_launcher: ^6.3.0
  share_plus: ^9.0.0
  flutter_spinkit: ^5.2.1
  shared_preferences: ^2.2.3

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/
    - assets/icons/
`
  },
  {
    path: 'lib/main.dart',
    name: 'main.dart',
    category: 'main',
    content: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';

import 'core/theme/app_theme.dart';
import 'controllers/auth_controller.dart';
import 'controllers/task_controller.dart';
import 'controllers/wallet_controller.dart';
import 'screens/splash_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  
  SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
  ]);

  runApp(const AdTaskBDApp());
}

class AdTaskBDApp extends StatelessWidget {
  const AdTaskBDApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthController()),
        ChangeNotifierProvider(create: (_) => TaskController()),
        ChangeNotifierProvider(create: (_) => WalletController()),
      ],
      child: MaterialApp(
        title: 'AdTask BD',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.darkTheme,
        home: const SplashScreen(),
      ),
    );
  }
}
`
  },
  {
    path: 'lib/models/user_model.dart',
    name: 'user_model.dart',
    category: 'models',
    content: `class UserModel {
  final String uid;
  final String name;
  final String email;
  final String phone;
  final String photoUrl;
  final double balance;
  final double pendingBalance;
  final double totalEarned;
  final double totalWithdrawn;
  final String referralCode;
  final String? referredBy;
  final int totalReferrals;
  final String status;
  final DateTime createdAt;

  UserModel({
    required this.uid,
    required this.name,
    required this.email,
    required this.phone,
    required this.photoUrl,
    required this.balance,
    required this.pendingBalance,
    required this.totalEarned,
    required this.totalWithdrawn,
    required this.referralCode,
    this.referredBy,
    required this.totalReferrals,
    required this.status,
    required this.createdAt,
  });

  factory UserModel.fromMap(Map<String, dynamic> map, String uid) {
    return UserModel(
      uid: uid,
      name: map['name'] ?? '',
      email: map['email'] ?? '',
      phone: map['phone'] ?? '',
      photoUrl: map['photoUrl'] ?? '',
      balance: (map['balance'] ?? 0.0).toDouble(),
      pendingBalance: (map['pendingBalance'] ?? 0.0).toDouble(),
      totalEarned: (map['totalEarned'] ?? 0.0).toDouble(),
      totalWithdrawn: (map['totalWithdrawn'] ?? 0.0).toDouble(),
      referralCode: map['referralCode'] ?? '',
      referredBy: map['referredBy'],
      totalReferrals: map['totalReferrals'] ?? 0,
      status: map['status'] ?? 'active',
      createdAt: DateTime.parse(map['createdAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'uid': uid,
      'name': name,
      'email': email,
      'phone': phone,
      'photoUrl': photoUrl,
      'balance': balance,
      'pendingBalance': pendingBalance,
      'totalEarned': totalEarned,
      'totalWithdrawn': totalWithdrawn,
      'referralCode': referralCode,
      'referredBy': referredBy,
      'totalReferrals': totalReferrals,
      'status': status,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
`
  },
  {
    path: 'lib/models/task_model.dart',
    name: 'task_model.dart',
    category: 'models',
    content: `class TaskModel {
  final String id;
  final String title;
  final String description;
  final String category;
  final double reward;
  final int durationSeconds;
  final int dailyLimit;
  final String status;

  TaskModel({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.reward,
    required this.durationSeconds,
    required this.dailyLimit,
    required this.status,
  });

  factory TaskModel.fromMap(Map<String, dynamic> map, String id) {
    return TaskModel(
      id: id,
      title: map['title'] ?? '',
      description: map['description'] ?? '',
      category: map['category'] ?? 'Sponsored Video',
      reward: (map['reward'] ?? 0.0).toDouble(),
      durationSeconds: map['durationSeconds'] ?? 30,
      dailyLimit: map['dailyLimit'] ?? 20,
      status: map['status'] ?? 'active',
    );
  }
}
`
  },
  {
    path: 'lib/controllers/task_controller.dart',
    name: 'task_controller.dart',
    category: 'controllers',
    content: `import 'package:flutter/material.dart';
import 'package:cloud_functions/cloud_functions.dart';
import '../models/task_model.dart';

class TaskController extends ChangeNotifier {
  List<TaskModel> _tasks = [];
  bool _isLoading = false;
  
  List<TaskModel> get tasks => _tasks;
  bool get isLoading => _isLoading;

  Future<void> fetchTasks() async {
    _isLoading = true;
    notifyListeners();
    // Fetch active tasks from Cloud Firestore
    _isLoading = false;
    notifyListeners();
  }

  Future<bool> verifyAndClaimTask(String taskId, int timeSpent) async {
    try {
      final HttpsCallable callable = FirebaseFunctions.instance.httpsCallable('verifyTaskCompletion');
      final response = await callable.call(<String, dynamic>{
        'taskId': taskId,
        'timeSpentSeconds': timeSpent,
      });

      if (response.data['success'] == true) {
        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      debugPrint("Error claiming task: $e");
      return false;
    }
  }
}
`
  },
  {
    path: 'lib/controllers/wallet_controller.dart',
    name: 'wallet_controller.dart',
    category: 'controllers',
    content: `import 'package:flutter/material.dart';
import 'package:cloud_functions/cloud_functions.dart';

class WalletController extends ChangeNotifier {
  bool _isSubmitting = false;
  bool get isSubmitting => _isSubmitting;

  Future<Map<String, dynamic>> requestWithdrawal({
    required String method,
    required String accountNumber,
    required double amount,
  }) async {
    _isSubmitting = true;
    notifyListeners();

    try {
      final HttpsCallable callable = FirebaseFunctions.instance.httpsCallable('requestWithdrawal');
      final result = await callable.call(<String, dynamic>{
        'method': method,
        'accountNumber': accountNumber,
        'amount': amount,
      });

      _isSubmitting = false;
      notifyListeners();
      return Map<String, dynamic>.from(result.data);
    } catch (e) {
      _isSubmitting = false;
      notifyListeners();
      return {'success': false, 'message': 'দুঃখিত, ট্রানজ্যাকশন ব্যর্থ হয়েছে।'};
    }
  }
}
`
  },
  {
    path: 'lib/screens/home/home_screen.dart',
    name: 'home_screen.dart',
    category: 'screens',
    content: `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../controllers/auth_controller.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final user = Provider.of<AuthController>(context).currentUser;

    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 22,
                        backgroundColor: const Color(0xFF3B82F6),
                        child: Text(
                          user?.name.substring(0, 1).toUpperCase() ?? 'A',
                          style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            user?.name ?? 'ব্যবহারকারী',
                            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                          const Text(
                            'স্বাগতম AdTask BD তে',
                            style: TextStyle(fontSize: 12, color: Colors.grey),
                          ),
                        ],
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.notifications_none, color: Colors.white),
                    onPressed: () {},
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Balance Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF2563EB), Color(0xFF1D4ED8)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF2563EB).withOpacity(0.3),
                      blurRadius: 15,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'বর্তমান ব্যালেন্স',
                      style: TextStyle(color: Colors.white70, fontSize: 14),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '৳ \${user?.balance.toStringAsFixed(2) ?? "0.00"}',
                      style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('আজকের আয়', style: TextStyle(color: Colors.white60, fontSize: 12)),
                            Text('৳ \${user?.dailyEarnings.toStringAsFixed(2) ?? "0.00"}',
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                          ],
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('সর্বমোট আয়', style: TextStyle(color: Colors.white60, fontSize: 12)),
                            Text('৳ \${user?.totalEarned.toStringAsFixed(2) ?? "0.00"}',
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
`
  },
  {
    path: 'firestore.rules',
    name: 'firestore.rules',
    category: 'backend',
    content: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // User profile rules
    match /users/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || request.auth.token.admin == true);
      // Balance updates strictly handled server-side via Cloud Functions
      allow update: if request.auth != null && request.auth.uid == userId
                    && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['balance', 'pendingBalance', 'totalEarned', 'status']);
      allow create: if request.auth != null && request.auth.uid == userId;
    }

    // Active task catalogue
    match /tasks/{taskId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }

    // Task completions (server enforced)
    match /taskCompletions/{userId}/completions/{completionId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false; // Only Cloud Functions can write completion records
    }

    // Transactions (read only for owner, write via server)
    match /transactions/{txnId} {
      allow read: if request.auth != null && (resource.data.uid == request.auth.uid || request.auth.token.admin == true);
      allow write: if false;
    }

    // Withdrawal requests
    match /withdrawals/{withdrawalId} {
      allow read: if request.auth != null && (resource.data.uid == request.auth.uid || request.auth.token.admin == true);
      allow create: if false; // Must be requested via backend Cloud Function
      allow update, delete: if request.auth != null && request.auth.token.admin == true;
    }

    // App settings
    match /settings/global {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }

    // Admin audit log
    match /adminLogs/{logId} {
      allow read, write: if request.auth != null && request.auth.token.admin == true;
    }
  }
}
`
  },
  {
    path: 'functions/index.js',
    name: 'functions/index.js',
    category: 'backend',
    content: `const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

/**
 * Verifies ad task completion on the server side and safely credits reward atomically.
 */
exports.verifyTaskCompletion = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
  }

  const uid = context.auth.uid;
  const { taskId, timeSpentSeconds } = data;

  const taskRef = db.collection('tasks').doc(taskId);
  const taskSnap = await taskRef.get();

  if (!taskSnap.exists) {
    throw new functions.https.HttpsError('not-found', 'Task does not exist.');
  }

  const task = taskSnap.data();

  // Server-side verification: check minimum duration
  if (timeSpentSeconds < task.durationSeconds) {
    return { success: false, message: 'পার্শ্ববর্তী সময়সীমা পূর্ণ হয়নি।' };
  }

  const userRef = db.collection('users').doc(uid);

  return db.runTransaction(async (transaction) => {
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists) throw new Error('User not found');

    const userData = userDoc.data();
    
    // Check daily task limit (e.g. max 20)
    if (userData.dailyTasksCompleted >= 20) {
      return { success: false, message: 'আজকের নির্ধারিত টাস্ক লিমিট পূর্ণ হয়েছে।' };
    }

    const newBalance = (userData.balance || 0) + task.reward;
    const newTotalEarned = (userData.totalEarned || 0) + task.reward;

    // Update user balance atomically
    transaction.update(userRef, {
      balance: newBalance,
      totalEarned: newTotalEarned,
      dailyTasksCompleted: (userData.dailyTasksCompleted || 0) + 1,
      dailyEarnings: (userData.dailyEarnings || 0) + task.reward,
    });

    // Record immutable transaction log
    const txnRef = db.collection('transactions').doc();
    transaction.set(txnRef, {
      uid: uid,
      type: 'Task Reward',
      amount: task.reward,
      status: 'completed',
      description: \`টাস্ক পুরষ্কার: \${task.title}\`,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true, reward: task.reward, newBalance: newBalance };
  });
});

/**
 * Handles withdrawal requests atomically. Reserves funds into pendingBalance.
 */
exports.requestWithdrawal = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Login required');

  const uid = context.auth.uid;
  const { method, accountNumber, amount } = data;

  if (amount < 100) {
    return { success: false, message: 'সর্বনিম্ন উত্তোলনের পরিমাণ ৳100।' };
  }

  const userRef = db.collection('users').doc(uid);

  return db.runTransaction(async (transaction) => {
    const userDoc = await transaction.get(userRef);
    const userData = userDoc.data();

    if (userData.balance < amount) {
      return { success: false, message: 'পর্যাপ্ত ব্যালেন্স নেই।' };
    }

    // Reserve balance atomically
    transaction.update(userRef, {
      balance: userData.balance - amount,
      pendingBalance: (userData.pendingBalance || 0) + amount,
    });

    // Create withdrawal record
    const withdrawRef = db.collection('withdrawals').doc();
    transaction.set(withdrawRef, {
      uid: uid,
      userName: userData.name,
      userPhone: accountNumber,
      method: method,
      accountNumber: accountNumber,
      amount: amount,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true, message: 'উত্তোলন অনুরোধ সফলভাবে জমা হয়েছে!' };
  });
});
`
  }
];
