import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../lessons/domain/entities/language_entity.dart';

class OnboardingData {
  final LanguageEntity? selectedLanguage;
  final String? learningGoal;
  final int? studyTimeMinutes;
  final String? experienceLevel;
  final int? dailyGoalXP;
  final bool? reminderEnabled;
  final TimeOfDay? reminderTime;

  const OnboardingData({
    this.selectedLanguage,
    this.learningGoal,
    this.studyTimeMinutes,
    this.experienceLevel,
    this.dailyGoalXP,
    this.reminderEnabled,
    this.reminderTime,
  });

  OnboardingData copyWith({
    LanguageEntity? selectedLanguage,
    String? learningGoal,
    int? studyTimeMinutes,
    String? experienceLevel,
    int? dailyGoalXP,
    bool? reminderEnabled,
    TimeOfDay? reminderTime,
  }) {
    return OnboardingData(
      selectedLanguage: selectedLanguage ?? this.selectedLanguage,
      learningGoal: learningGoal ?? this.learningGoal,
      studyTimeMinutes: studyTimeMinutes ?? this.studyTimeMinutes,
      experienceLevel: experienceLevel ?? this.experienceLevel,
      dailyGoalXP: dailyGoalXP ?? this.dailyGoalXP,
      reminderEnabled: reminderEnabled ?? this.reminderEnabled,
      reminderTime: reminderTime ?? this.reminderTime,
    );
  }
}

class OnboardingDataNotifier extends StateNotifier<OnboardingData> {
  OnboardingDataNotifier() : super(const OnboardingData());

  void setLanguage(LanguageEntity language) {
    state = state.copyWith(selectedLanguage: language);
  }

  void setGoal(String goal) {
    state = state.copyWith(learningGoal: goal);
  }

  void setStudyTime(int minutes) {
    state = state.copyWith(studyTimeMinutes: minutes);
  }

  void setExperienceLevel(String level) {
    state = state.copyWith(experienceLevel: level);
  }

  void setDailyGoal(int xp) {
    state = state.copyWith(dailyGoalXP: xp);
  }

  void setReminder(bool enabled, TimeOfDay? time) {
    state = state.copyWith(
      reminderEnabled: enabled,
      reminderTime: time,
    );
  }

  void reset() {
    state = const OnboardingData();
  }
}

final onboardingDataProvider =
    StateNotifierProvider<OnboardingDataNotifier, OnboardingData>((ref) {
  return OnboardingDataNotifier();
});
