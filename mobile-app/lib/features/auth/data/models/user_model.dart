import '../../domain/entities/user_entity.dart';

class UserModel extends UserEntity {
  const UserModel({
    required super.uid,
    required super.email,
    required super.displayName,
    super.totalXP,
    super.currentStreak,
    super.longestStreak,
    super.photoURL,
    required super.createdAt,
    super.lastActivityDate,
    super.accountStatus,
  });

  /// Create from Firestore document
  factory UserModel.fromFirestore(Map<String, dynamic> json, String uid) {
    return UserModel(
      uid: uid,
      email: json['email'] as String,
      displayName: json['displayName'] as String,
      totalXP: (json['totalXP'] as num?)?.toInt() ?? 0,
      currentStreak: (json['currentStreak'] as num?)?.toInt() ?? 0,
      longestStreak: (json['longestStreak'] as num?)?.toInt() ?? 0,
      photoURL: json['photoURL'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      lastActivityDate: json['lastActivityDate'] != null
          ? DateTime.parse(json['lastActivityDate'] as String)
          : null,
      accountStatus: json['accountStatus'] as String? ?? 'active',
    );
  }

  /// Convert to Firestore document
  Map<String, dynamic> toFirestore() {
    return {
      'email': email,
      'displayName': displayName,
      'totalXP': totalXP,
      'currentStreak': currentStreak,
      'longestStreak': longestStreak,
      'photoURL': photoURL,
      'createdAt': createdAt.toIso8601String(),
      'lastActivityDate': lastActivityDate?.toIso8601String(),
      'accountStatus': accountStatus,
      'updatedAt': DateTime.now().toIso8601String(),
    };
  }

  /// Create from entity
  factory UserModel.fromEntity(UserEntity entity) {
    return UserModel(
      uid: entity.uid,
      email: entity.email,
      displayName: entity.displayName,
      totalXP: entity.totalXP,
      currentStreak: entity.currentStreak,
      longestStreak: entity.longestStreak,
      photoURL: entity.photoURL,
      createdAt: entity.createdAt,
      lastActivityDate: entity.lastActivityDate,
      accountStatus: entity.accountStatus,
    );
  }
}
