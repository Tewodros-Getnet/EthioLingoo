import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../lessons/domain/entities/language_entity.dart';
import '../../../lessons/presentation/providers/lesson_provider.dart';
import '../providers/onboarding_provider.dart';
import 'goal_selection_screen.dart';

class OnboardingLanguageSelectionScreen extends ConsumerWidget {
  const OnboardingLanguageSelectionScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final languagesAsync = ref.watch(languagesProvider);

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
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Progress indicator
              LinearProgressIndicator(
                value: 1 / 7, // Step 1 of 7
                backgroundColor: AppColors.surfaceDark,
                valueColor: const AlwaysStoppedAnimation(AppColors.success),
              ),
              
              const SizedBox(height: 32),
              
              // Title
              const Text(
                'I want to learn...',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                ),
              ),
              
              const SizedBox(height: 8),
              
              const Text(
                'Choose an Ethiopian language',
                style: TextStyle(
                  fontSize: 16,
                  color: AppColors.textSecondary,
                ),
              ),
              
              const SizedBox(height: 32),
              
              // Languages list
              Expanded(
                child: languagesAsync.when(
                  data: (languages) {
                    if (languages.isEmpty) {
                      return const Center(
                        child: Text('No languages available yet'),
                      );
                    }

                    return ListView.separated(
                      itemCount: languages.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 12),
                      itemBuilder: (context, index) {
                        final language = languages[index];
                        return _LanguageOption(
                          language: language,
                          onTap: () {
                            ref.read(onboardingDataProvider.notifier).setLanguage(language);
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => const GoalSelectionScreen(),
                              ),
                            );
                          },
                        );
                      },
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (_, __) => const Center(child: Text('Error loading languages')),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _LanguageOption extends StatelessWidget {
  final LanguageEntity language;
  final VoidCallback onTap;

  const _LanguageOption({
    required this.language,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            border: Border.all(color: AppColors.surfaceDark, width: 2),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              // Flag
              Text(
                language.flag,
                style: const TextStyle(fontSize: 40),
              ),
              
              const SizedBox(width: 16),
              
              // Language name
              Expanded(
                child: Text(
                  language.name,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              
              // Arrow
              const Icon(
                Icons.arrow_forward_ios,
                color: AppColors.textTertiary,
                size: 20,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
