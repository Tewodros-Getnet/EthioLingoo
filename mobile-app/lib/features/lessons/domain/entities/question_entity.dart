import 'package:equatable/equatable.dart';

enum QuestionType {
  multipleChoice,
  fillInTheBlank,
  matching,
  translate,
  listenAndType,
  speakAndRecord,
}

class QuestionEntity extends Equatable {
  final String id;
  final String lessonId;
  final QuestionType type;
  final String prompt;
  final String? imageUrl;
  final String? audioUrl;
  final List<String> options; // For multiple choice
  final String correctAnswer;
  final String? explanation;
  final int orderIndex;

  const QuestionEntity({
    required this.id,
    required this.lessonId,
    required this.type,
    required this.prompt,
    this.imageUrl,
    this.audioUrl,
    this.options = const [],
    required this.correctAnswer,
    this.explanation,
    required this.orderIndex,
  });

  @override
  List<Object?> get props => [
        id,
        lessonId,
        type,
        prompt,
        imageUrl,
        audioUrl,
        options,
        correctAnswer,
        explanation,
        orderIndex,
      ];
}
