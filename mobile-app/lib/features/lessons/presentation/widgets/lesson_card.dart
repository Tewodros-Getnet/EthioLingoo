import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../domain/entities/lesson_entity.dart';
import '../screens/lesson_detail_screen.dart';

class LessonCard extends StatelessWidget {
  final LessonEntity lesson;
  final bool isLocked;

  const LessonCard({
    super.key,
    required this.lesson,
    this.isLocked = false,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: isLocked
            ? null
            : () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => LessonDetailScreen(lesson: lesson),
                  ),
                );
              },
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Row(
            children: [
              // Icon
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  color: isLocked ? AppColors.locked : AppColors.primary,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  isLocked ? Icons.lock : Icons.play_circle_filled,
                  color: isLocked ? AppColors.textTertiary : Colors.white,
                  size: 32,
                ),
              ),

              const SizedBox(width: 16),

              // Lesson info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      lesson.title,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                        color: isLocked ? AppColors.textTertiary : AppColors.textPrimary,
                      ),
                    ),
                    if (lesson.description != null) ...[
                      const SizedBox(height: 4),
                      Text(
                        lesson.description!,
                        style: const TextStyle(
                          fontSize: 14,
                          color: AppColors.textSecondary,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(
                          Icons.stars,
                          size: 16,
                          color: AppColors.xpGold,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '${lesson.xpReward} XP',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                            color: AppColors.xpGold,
                          ),
                        ),
                        const SizedBox(width: 16),
                        const Icon(
                          Icons.access_time,
                          size: 16,
                          color: AppColors.textSecondary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '${lesson.estimatedDuration} min',
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              // Arrow or lock
              Icon(
                isLocked ? Icons.lock : Icons.arrow_forward_ios,
                color: isLocked ? AppColors.textTertiary : AppColors.primary,
                size: 20,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
