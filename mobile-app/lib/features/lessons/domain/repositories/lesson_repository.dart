import '../entities/language_entity.dart';
import '../entities/lesson_entity.dart';
import '../entities/level_entity.dart';
import '../entities/unit_entity.dart';
import '../entities/question_entity.dart';
import '../entities/progress_entity.dart';

abstract class LessonRepository {
  /// Get all active languages
  Future<List<LanguageEntity>> getLanguages();

  /// Get levels for a language
  Future<List<LevelEntity>> getLevelsByLanguage(String languageId);

  /// Get units for a level
  Future<List<UnitEntity>> getUnitsByLevel(String levelId);

  /// Get lessons for a unit
  Future<List<LessonEntity>> getLessonsByUnit(String unitId);

  /// Get a specific lesson
  Future<LessonEntity> getLessonById(String lessonId);

  /// Get questions for a lesson
  Future<List<QuestionEntity>> getQuestionsByLesson(String lessonId);

  /// Complete a lesson (calls backend API)
  Future<Map<String, dynamic>> completeLesson({
    required String lessonId,
    required int score,
    required int timeSpent,
    required List<Map<String, dynamic>> answers,
  });

  /// Get user's progress for a lesson
  Future<ProgressEntity?> getLessonProgress(String userId, String lessonId);

  /// Check if content is unlocked for user
  Future<bool> isContentUnlocked(String userId, String contentId);
}
