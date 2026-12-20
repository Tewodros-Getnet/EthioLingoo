import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../providers/onboarding_provider.dart';
import 'daily_goal_screen.dart';

class ExperienceLevelScreen extends ConsumerStatefulWidget {
  const ExperienceLevelScreen({super.key});

  @override
  ConsumerState<ExperienceLevelScreen> createState() => _ExperienceLevelScreenState();
}

class _ExperienceLevelScreenState extends ConsumerState<ExperienceLevelScreen> {
  String? selectedLevel;

  final levels = [
    {
      'id': 'beginner',
      'emoji': '🌱',
      'title': 'Complete beginner',
      'subtitle': 'I\'m new to ${''} //will be filled with language name
    },
    {
      'id': 'some_knowledge',
      'emoji': '📖',
      'title': 'I know a little',
      'subtitle': 'I know some words and phrases'
    },
    {
      'id': 'intermediate',
      'emoji': '🎓',
      'title': 'I\'m intermediate',
      'subtitle': 'I can have simple conversations'
    },
  ];

  @override
  Widget build(BuildContext context) {
    final languageName = ref.watch(onboardingDataProvider).selectedLanguage?.name ?? 'this language';
    
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: LinearProgressIndicator(
                value: 4 / 7,
                backgroundColor: AppColors.surfaceDark,
                valueColor: const AlwaysStoppedAnimation(AppColors.success),
              ),
            ),
            
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const SizedBox(height: 16),
                    
                    Text(
                      'Do you have any experience with $languageName?',
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    
                    const SizedBox(height: 8),
                    
                    const Text(
                      'This helps us find the right starting point',
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    
                    const SizedBox(height: 32),
                    
                    ...levels.map((level) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _LevelOption(
                        emoji: level['emoji']!,
                        title: level['title']!,
                        subtitle: level['id'] == 'beginner' 
                            ? 'I\'m new to $languageName'
                            : level['subtitle']!,
                        isSelected: selectedLevel == level['id'],
                        onTap: () {
                          setState(() {
                            selectedLevel = level['id'];
                          });
                        },
                      ),
                    )),
                  ],
                ),
              ),
            ),
            
            Padding(
              padding: const EdgeInsets.all(24),
              child: SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: selectedLevel == null
                      ? null
                      : () {
                          ref.read(onboardingDataProvider.notifier).setExperienceLevel(selectedLevel!);
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => const DailyGoalScreen(),
                            ),
                          );
                        },
                  child: const Text('CONTINUE'),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _LevelOption extends StatelessWidget {
  final String emoji;
  final String title;
  final String subtitle;
  final bool isSelected;
  final VoidCallback onTap;

  const _LevelOption({
    required this.emoji,
    required this.title,
    required this.subtitle,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: isSelected ? AppColors.primary.withOpacity(0.1) : AppColors.surface,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            border: Border.all(
              color: isSelected ? AppColors.primary : AppColors.surfaceDark,
              width: 2,
            ),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              Text(emoji, style: const TextStyle(fontSize: 32)),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                        color: isSelected ? AppColors.primary : AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              if (isSelected)
                const Icon(Icons.check_circle, color: AppColors.primary),
            ],
          ),
        ),
      ),
    );
  }
}
