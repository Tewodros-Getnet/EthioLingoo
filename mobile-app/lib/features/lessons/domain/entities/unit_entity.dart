import 'package:equatable/equatable.dart';

class UnitEntity extends Equatable {
  final String id;
  final String title;
  final String? description;
  final String levelId;
  final String languageId;
  final int orderIndex;
  final String? iconUrl;
  final int totalLessons;

  const UnitEntity({
    required this.id,
    required this.title,
    this.description,
    required this.levelId,
    required this.languageId,
    required this.orderIndex,
    this.iconUrl,
    this.totalLessons = 0,
  });

  @override
  List<Object?> get props => [
        id,
        title,
        description,
        levelId,
        languageId,
        orderIndex,
        iconUrl,
        totalLessons,
      ];
}
