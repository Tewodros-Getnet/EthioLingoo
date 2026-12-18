import 'package:equatable/equatable.dart';

class LevelEntity extends Equatable {
  final String id;
  final String name;
  final String code; // 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'
  final String? description;
  final String languageId;
  final int orderIndex;
  final String? iconUrl;
  final String color; // Hex color code

  const LevelEntity({
    required this.id,
    required this.name,
    required this.code,
    this.description,
    required this.languageId,
    required this.orderIndex,
    this.iconUrl,
    this.color = '#58CC02',
  });

  @override
  List<Object?> get props => [
        id,
        name,
        code,
        description,
        languageId,
        orderIndex,
        iconUrl,
        color,
      ];
}
