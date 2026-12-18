import '../entities/user_entity.dart';

abstract class AuthRepository {
  /// Sign up with email and password
  Future<UserEntity> signUp({
    required String email,
    required String password,
    required String displayName,
  });

  /// Sign in with email and password
  Future<UserEntity> signIn({
    required String email,
    required String password,
  });

  /// Sign out
  Future<void> signOut();

  /// Send password reset email
  Future<void> resetPassword({required String email});

  /// Get current user
  Future<UserEntity?> getCurrentUser();

  /// Stream of auth state changes
  Stream<UserEntity?> get authStateChanges;
}
