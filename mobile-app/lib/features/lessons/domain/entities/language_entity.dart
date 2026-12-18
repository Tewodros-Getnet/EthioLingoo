import 'package:equatable/equatable.dart';

class LanguageEntity extends Equatable {
  final String id;
  final String name;
  final String code;
  final String flag;
  final String? description;
  final int totalLevels;
  final bool isActive;

  const LanguageEntity({
    required this.id,
    required this.name,
    required this.code,
    required this.flag,
    this.description,
    this.totalLevels = 0,
    this.isActive = true,
  });

  @override
  List<Object?> get props => [id, name, code, flag, description, totalLevels, isActive];
}
