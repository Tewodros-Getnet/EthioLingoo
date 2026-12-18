import 'package:equatable/equatable.dart';

class UserEntity extends Equatable {
  final String uid;
  final String email;
  final String displayName;
  final int totalXP;
  final int currentStreak;
  final int longestStreak;
  final String? photoURL;
  final DateTime createdAt;
  final DateTime? lastActivityDate;
  final String accountStatus;

  const UserEntity({
    required this.uid,
    required this.email,
    required this.displayName,
    this.totalXP = 0,
    this.currentStreak = 0,
    this.longestStreak = 0,
    this.photoURL,
    required this.createdAt,
    this.lastActivityDate,
    this.accountStatus = 'active',
  });

  @override
  List<Object?> get props => [
        uid,
        email,
        displayName,
        totalXP,
        currentStreak,
        longestStreak,
        photoURL,
        createdAt,
        lastActivityDate,
        accountStatus,
      ];

  UserEntity copyWith({
    String? uid,
    String? email,
    String? displayName,
    int? totalXP,
    int? currentStreak,
    int? longestStreak,
    String? photoURL,
    DateTime? createdAt,
    DateTime? lastActivityDate,
    String? accountStatus,
  }) {
    return UserEntity(
      uid: uid ?? this.uid,
      email: email ?? this.email,
      displayName: displayName ?? this.displayName,
      totalXP: totalXP ?? this.totalXP,
      currentStreak: currentStreak ?? this.currentStreak,
      longestStreak: longestStreak ?? this.longestStreak,
      photoURL: photoURL ?? this.photoURL,
      createdAt: createdAt ?? this.createdAt,
      lastActivityDate: lastActivityDate ?? this.lastActivityDate,
      accountStatus: accountStatus ?? this.accountStatus,
    );
  }
}
