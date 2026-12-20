import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../lessons/domain/entities/unit_entity.dart';
import '../../../lessons/presentation/providers/lesson_provider.dart';
import '../../../lessons/presentation/screens/unit_detail_screen.dart';

class UnitCard extends ConsumerWidget {
  final UnitEntity unit;
  final bool isLocked;

  const UnitCard({
    super.key,
    required this.unit,
    this.isLocked = false,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final lessonsAsync = ref.watch(lessonsByUnitProvider(unit.id));

    return Card(
      elevation: isLocked ? 1 : 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: isLocked
            ? const BorderSide(color: AppColors.surfaceDark, width: 2)
            : BorderSide.none,
      ),
      child: InkWell(
        onTap: isLocked
            ? null
            : () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => UnitDetailScreen(unit: unit),
                  ),
                );
              },
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            gradient: isLocked
                ? null
                : LinearGradient(
                    colors: [
                      AppColors.primary.withOpacity(0.1),
                      AppColors.secondary.withOpacity(0.1),
                    ],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              // Icon
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  color: isLocked
                      ? AppColors.surfaceDark
                      : AppColors.primary,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  isLocked ? Icons.lock : Icons.school,
                  size: 30,
                  color: isLocked ? AppColors.textTertiary : Colors.white,
                ),
              ),

              const SizedBox(width: 16),

              // Content
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      unit.title,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: isLocked
                            ? AppColors.textSecondary
                            : AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 4),
                    lessonsAsync.when(
                      data: (lessons) => Text(
                        isLocked
                            ? 'Complete previous units to unlock'
                            : '${lessons.length} lessons',
                        style: TextStyle(
                          fontSize: 14,
                          color: isLocked
                              ? AppColors.textTertiary
                              : AppColors.textSecondary,
                        ),
                      ),
                      loading: () => const Text('...'),
                      error: (_, __) => const Text(''),
                    ),
                  ],
                ),
              ),

              // Arrow or lock icon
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
