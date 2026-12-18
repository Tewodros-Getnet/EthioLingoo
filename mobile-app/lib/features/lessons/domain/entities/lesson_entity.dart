import 'package:equatable/equatable.dart';

class LessonEntity extends Equatable {
  final String id;
  final String title;
  final String? description;
  final String unitId;
  final String levelId;
  final String languageId;
  final int orderIndex;
  final int xpReward;
  final String? iconUrl;
  final String status; // 'draft', 'pending_review', 'published'
  final int estimatedDuration; // in minutes

  const LessonEntity({
    required this.id,
    required this.title,
    this.description,
    required this.unitId,
    required this.levelId,
    required this.languageId,
    required this.orderIndex,
    this.xpReward = 10,
    this.iconUrl,
    this.status = 'published',
    this.estimatedDuration = 5,
  });

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        unitId,
        levelId,
        languageId,
        orderIndex,
        xpReward,
        iconUrl,
        status,
        estimatedDuration,
      ];
}
