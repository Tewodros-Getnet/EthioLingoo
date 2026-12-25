import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/entities/lesson_entity.dart';
import '../../domain/entities/question_entity.dart';
import '../providers/lesson_provider.dart';
import '../providers/user_stats_provider.dart';
import 'lesson_result_screen.dart';

class LessonQuizScreen extends ConsumerStatefulWidget {
  final LessonEntity lesson;
  final List<QuestionEntity> questions;

  const LessonQuizScreen({
    super.key,
    required this.lesson,
    required this.questions,
  });

  @override
  ConsumerState<LessonQuizScreen> createState() => _LessonQuizScreenState();
}

class _LessonQuizScreenState extends ConsumerState<LessonQuizScreen> {
  int _currentQuestionIndex = 0;
  final Map<String, dynamic> _answers = {};
  final Stopwatch _stopwatch = Stopwatch();
  String? _selectedAnswer;
  bool _showFeedback = false;
  bool _isCorrect = false;

  @override
  void initState() {
    super.initState();
    _stopwatch.start();
  }

  @override
  void dispose() {
    _stopwatch.stop();
    super.dispose();
  }

  QuestionEntity get _currentQuestion => widget.questions[_currentQuestionIndex];

  void _submitAnswer() {
    if (_selectedAnswer == null) return;

    final isCorrect = _selectedAnswer == _currentQuestion.correctAnswer;

    setState(() {
      _isCorrect = isCorrect;
      _showFeedback = true;
    });

    // Store answer
    _answers[_currentQuestion.id] = {
      'questionId': _currentQuestion.id,
      'correct': isCorrect,
    };

    // Auto advance after 1.5 seconds
    Future.delayed(const Duration(milliseconds: 1500), () {
      if (mounted) {
        _nextQuestion();
      }
    });
  }

  void _nextQuestion() {
    if (_currentQuestionIndex < widget.questions.length - 1) {
      setState(() {
        _currentQuestionIndex++;
        _selectedAnswer = null;
        _showFeedback = false;
        _isCorrect = false;
      });
    } else {
      _finishLesson();
    }
  }

  Future<void> _finishLesson() async {
    _stopwatch.stop();

    // Calculate score
    final correctAnswers = _answers.values.where((a) => a['correct'] == true).length;
    final score = ((correctAnswers / widget.questions.length) * 100).round();

    try {
      final repository = ref.read(lessonRepositoryProvider);
      final result = await repository.completeLesson(
        lessonId: widget.lesson.id,
        score: score,
        timeSpent: _stopwatch.elapsed.inSeconds,
        answers: _answers.values.cast<Map<String, dynamic>>().toList(),
      );

      if (mounted) {
        // Refresh user stats
        ref.invalidate(userStatsProvider);

        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => LessonResultScreen(
              lesson: widget.lesson,
              score: score,
              totalQuestions: widget.questions.length,
              correctAnswers: correctAnswers,
              xpEarned: result['xpEarned'] as int,
              passed: result['passed'] as bool,
              newStreak: result['newStreak'] as int,
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error: ${e.toString()}'),
            backgroundColor: AppColors.error,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final progress = (_currentQuestionIndex + 1) / widget.questions.length;

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () {
            showDialog(
              context: context,
              builder: (context) => AlertDialog(
                title: const Text('Quit Lesson?'),
                content: const Text('Your progress will be lost.'),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel'),
                  ),
                  TextButton(
                    onPressed: () {
                      Navigator.pop(context); // Close dialog
                      Navigator.pop(context); // Close quiz
                    },
                    child: const Text('Quit'),
                  ),
                ],
              ),
            );
          },
        ),
        title: Text('${_currentQuestionIndex + 1}/${widget.questions.length}'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(4),
          child: LinearProgressIndicator(
            value: progress,
            backgroundColor: AppColors.surfaceDark,
            valueColor: const AlwaysStoppedAnimation(AppColors.success),
          ),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Question prompt
                  Text(
                    _currentQuestion.prompt,
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),

                  const SizedBox(height: 32),

                  // Options (for multiple choice)
                  if (_currentQuestion.type == QuestionType.multipleChoice) ...[
                    ..._currentQuestion.options.map((option) {
                      final isSelected = _selectedAnswer == option;
                      final showAsCorrect = _showFeedback && option == _currentQuestion.correctAnswer;
                      final showAsWrong = _showFeedback && isSelected && !_isCorrect;

                      return Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: _OptionButton(
                          text: option,
                          isSelected: isSelected,
                          isCorrect: showAsCorrect,
                          isWrong: showAsWrong,
                          enabled: !_showFeedback,
                          onTap: () {
                            if (!_showFeedback) {
                              setState(() {
                                _selectedAnswer = option;
                              });
                            }
                          },
                        ),
                      );
                    }),
                  ],

                  // For other question types, we'll add later
                  if (_currentQuestion.type != QuestionType.multipleChoice)
                    const Center(
                      child: Padding(
                        padding: EdgeInsets.all(32),
                        child: Text(
                          'This question type is not yet implemented',
                          style: TextStyle(color: AppColors.textSecondary),
                        ),
                      ),
                    ),

                  // Feedback
                  if (_showFeedback) ...[
                    const SizedBox(height: 24),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: _isCorrect
                            ? AppColors.success.withOpacity(0.1)
                            : AppColors.error.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: _isCorrect ? AppColors.success : AppColors.error,
                          width: 2,
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            _isCorrect ? Icons.check_circle : Icons.cancel,
                            color: _isCorrect ? AppColors.success : AppColors.error,
                            size: 32,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _isCorrect ? 'Correct!' : 'Incorrect',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                    color: _isCorrect ? AppColors.success : AppColors.error,
                                  ),
                                ),
                                if (!_isCorrect && _currentQuestion.explanation != null) ...[
                                  const SizedBox(height: 4),
                                  Text(
                                    _currentQuestion.explanation!,
                                    style: const TextStyle(
                                      fontSize: 14,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),

          // Check/Continue button
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: _selectedAnswer == null || _showFeedback ? null : _submitAnswer,
                  child: Text(_showFeedback ? 'Loading...' : 'Check'),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _OptionButton extends StatelessWidget {
  final String text;
  final bool isSelected;
  final bool isCorrect;
  final bool isWrong;
  final bool enabled;
  final VoidCallback onTap;

  const _OptionButton({
    required this.text,
    required this.isSelected,
    required this.isCorrect,
    required this.isWrong,
    required this.enabled,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    Color borderColor = AppColors.surfaceDark;
    Color backgroundColor = AppColors.surface;
    Color textColor = AppColors.textPrimary;

    if (isCorrect) {
      borderColor = AppColors.success;
      backgroundColor = AppColors.success.withOpacity(0.1);
      textColor = AppColors.success;
    } else if (isWrong) {
      borderColor = AppColors.error;
      backgroundColor = AppColors.error.withOpacity(0.1);
      textColor = AppColors.error;
    } else if (isSelected) {
      borderColor = AppColors.primary;
      backgroundColor = AppColors.primary.withOpacity(0.1);
    }

    return InkWell(
      onTap: enabled ? onTap : null,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: backgroundColor,
          border: Border.all(color: borderColor, width: 2),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            if (isCorrect)
              const Icon(Icons.check_circle, color: AppColors.success, size: 24)
            else if (isWrong)
              const Icon(Icons.cancel, color: AppColors.error, size: 24)
            else
              Container(
                width: 24,
                height: 24,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: isSelected ? AppColors.primary : AppColors.textTertiary,
                    width: 2,
                  ),
                  color: isSelected ? AppColors.primary : Colors.transparent,
                ),
              ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                text,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: isSelected || isCorrect || isWrong
                      ? FontWeight.w600
                      : FontWeight.normal,
                  color: textColor,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
