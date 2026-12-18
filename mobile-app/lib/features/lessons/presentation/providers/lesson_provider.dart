import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../../core/providers/dio_provider.dart';
import '../../data/repositories/lesson_repository_impl.dart';
import '../../domain/entities/language_entity.dart';
import '../../domain/entities/lesson_entity.dart';
import '../../domain/entities/level_entity.dart';
import '../../domain/entities/unit_entity.dart';
import '../../domain/entities/question_entity.dart';
import '../../domain/repositories/lesson_repository.dart';

/// Lesson repository provider
final lessonRepositoryProvider = Provider<LessonRepository>((ref) {
  return LessonRepositoryImpl(
    firestore: FirebaseFirestore.instance,
    dio: ref.watch(dioProvider),
  );
});

/// Get all languages
final languagesProvider = FutureProvider<List<LanguageEntity>>((ref) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getLanguages();
});

/// Get levels for a language
final levelsByLanguageProvider =
    FutureProvider.family<List<LevelEntity>, String>((ref, languageId) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getLevelsByLanguage(languageId);
});

/// Get units for a level
final unitsByLevelProvider =
    FutureProvider.family<List<UnitEntity>, String>((ref, levelId) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getUnitsByLevel(levelId);
});

/// Get lessons for a unit
final lessonsByUnitProvider =
    FutureProvider.family<List<LessonEntity>, String>((ref, unitId) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getLessonsByUnit(unitId);
});

/// Get a specific lesson
final lessonByIdProvider =
    FutureProvider.family<LessonEntity, String>((ref, lessonId) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getLessonById(lessonId);
});

/// Get questions for a lesson
final questionsByLessonProvider =
    FutureProvider.family<List<QuestionEntity>, String>((ref, lessonId) async {
  final repository = ref.watch(lessonRepositoryProvider);
  return repository.getQuestionsByLesson(lessonId);
});

/// Selected language provider (stored in memory)
final selectedLanguageProvider = StateProvider<LanguageEntity?>((ref) => null);
