class AppConstants {
  // API
  static const String apiBaseUrl = 'http://localhost:3000'; // Change to production URL later
  static const String apiVersion = 'v1';

  // Languages
  static const String amharicCode = 'am';
  static const String oromoCode = 'om';
  static const String englishCode = 'en';

  // XP & Gamification
  static const int minPassingScore = 60;
  static const int perfectScoreBonus = 50; // 50% bonus for perfect score
  static const int dailyGoalXP = 50;

  // Pagination
  static const int lessonsPerPage = 10;
  static const int leaderboardPageSize = 20;

  // Timeouts
  static const Duration apiTimeout = Duration(seconds: 30);
  static const Duration authTimeout = Duration(seconds: 60);

  // Storage Keys
  static const String selectedLanguageKey = 'selected_language';
  static const String dailyGoalKey = 'daily_goal';
  static const String soundEnabledKey = 'sound_enabled';
  static const String notificationsEnabledKey = 'notifications_enabled';

  // Validation
  static const int minPasswordLength = 6;
  static const int maxPasswordLength = 128;
  static const int minDisplayNameLength = 2;
  static const int maxDisplayNameLength = 50;
}
