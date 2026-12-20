import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/dio_provider.dart';
import '../../../auth/presentation/providers/auth_provider.dart';

class UserStats {
  final int totalXP;
  final int currentStreak;

  const UserStats({
    required this.totalXP,
    required this.currentStreak,
  });

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      totalXP: json['totalXP'] as int? ?? 0,
      currentStreak: json['currentStreak'] as int? ?? 0,
    );
  }
}

/// Provider for fetching user stats (XP and streak) from backend
final userStatsProvider = FutureProvider.autoDispose<UserStats>((ref) async {
  final dio = ref.watch(dioProvider);
  final authState = await ref.watch(authStateProvider.future);

  if (authState == null) {
    return const UserStats(totalXP: 0, currentStreak: 0);
  }

  try {
    final response = await dio.get('/api/lessons/user/stats');
    final data = response.data['data'] as Map<String, dynamic>;
    return UserStats.fromJson(data);
  } catch (e) {
    // If backend call fails, return zeros
    // In production, you might want to cache this data locally
    print('Failed to fetch user stats: $e');
    return const UserStats(totalXP: 0, currentStreak: 0);
  }
});
