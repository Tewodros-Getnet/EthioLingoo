import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../domain/entities/lesson_entity.dart';

class LessonResultScreen extends StatelessWidget {
  final LessonEntity lesson;
  final int score;
  final int totalQuestions;
  final int correctAnswers;
  final int xpEarned;
  final bool passed;
  final int newStreak;

  const LessonResultScreen({
    super.key,
    required this.lesson,
    required this.score,
    required this.totalQuestions,
    required this.correctAnswers,
    required this.xpEarned,
    required this.passed,
    required this.newStreak,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Success/Fail icon
              Container(
                width: 120,
                height: 120,
                decoration: BoxDecoration(
                  color: passed ? AppColors.success : AppColors.warning,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  passed ? Icons.check : Icons.info_outline,
                  size: 72,
                  color: Colors.white,
                ),
              ),

              const SizedBox(height: 32),

              // Title
              Text(
                passed ? 'Lesson Complete!' : 'Keep Practicing!',
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 8),

              Text(
                passed
                    ? 'Great job on completing "${lesson.title}"!'
                    : 'You need 60% to pass. Try again!',
                style: const TextStyle(
                  fontSize: 16,
                  color: AppColors.textSecondary,
                ),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 48),

              // Stats
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _StatCard(
                    icon: Icons.percent,
                    label: 'Score',
                    value: '$score%',
                    color: passed ? AppColors.success : AppColors.warning,
                  ),
                  _StatCard(
                    icon: Icons.check_circle,
                    label: 'Correct',
                    value: '$correctAnswers/$totalQuestions',
                    color: AppColors.primary,
                  ),
                ],
              ),

              const SizedBox(height: 16),

              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _StatCard(
                    icon: Icons.stars,
                    label: 'XP Earned',
                    value: '+$xpEarned',
                    color: AppColors.xpGold,
                  ),
                  _StatCard(
                    icon: Icons.local_fire_department,
                    label: 'Streak',
                    value: '$newStreak days',
                    color: AppColors.streakFire,
                  ),
                ],
              ),

              const SizedBox(height: 48),

              // Continue button
              SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: () {
                    // Go back to home
                    Navigator.popUntil(context, (route) => route.isFirst);
                  },
                  child: const Text('Continue'),
                ),
              ),

              if (!passed) ...[
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: OutlinedButton(
                    onPressed: () {
                      Navigator.pop(context); // Go back to try again
                    },
                    child: const Text('Try Again'),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  const _StatCard({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Container(
        width: 150,
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Icon(icon, size: 32, color: color),
            const SizedBox(height: 8),
            Text(
              value,
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
