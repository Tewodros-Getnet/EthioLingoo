import 'package:equatable/equatable.dart';

class ProgressEntity extends Equatable {
  final String id;
  final String userId;
  final String lessonId;
  final String unitId;
  final String levelId;
  final String languageId;
  final String status; // 'completed', 'failed', 'in_progress'
  final int score;
  final int xpEarned;
  final int timeSpent; // in seconds
  final DateTime completedAt;
  final bool isFirstCompletion;

  const ProgressEntity({
    required this.id,
    required this.userId,
    required this.lessonId,
    required this.unitId,
    required this.levelId,
    required this.languageId,
    required this.status,
    required this.score,
    required this.xpEarned,
    required this.timeSpent,
    required this.completedAt,
    this.isFirstCompletion = false,
  });

  @override
  List<Object?> get props => [
        id,
        userId,
        lessonId,
        unitId,
        levelId,
        languageId,
        status,
        score,
        xpEarned,
        timeSpent,
        completedAt,
        isFirstCompletion,
      ];
}
