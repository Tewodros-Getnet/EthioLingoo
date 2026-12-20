import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../providers/onboarding_provider.dart';
import 'experience_level_screen.dart';

class TimeCommitmentScreen extends ConsumerStatefulWidget {
  const TimeCommitmentScreen({super.key});

  @override
  ConsumerState<TimeCommitmentScreen> createState() => _TimeCommitmentScreenState();
}

class _TimeCommitmentScreenState extends ConsumerState<TimeCommitmentScreen> {
  int? selectedMinutes;

  final timeOptions = [
    {'minutes': 5, 'title': '5 min/day', 'subtitle': 'Casual', 'emoji': '☕'},
    {'minutes': 10, 'title': '10 min/day', 'subtitle': 'Regular', 'emoji': '🎯'},
    {'minutes': 15, 'title': '15 min/day', 'subtitle': 'Serious', 'emoji': '🔥'},
    {'minutes': 20, 'title': '20 min/day', 'subtitle': 'Intense', 'emoji': '💪'},
  ];

  @override
  Widget build(BuildContext context) {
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
            // Progress
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: LinearProgressIndicator(
                value: 3 / 7, // Step 3 of 7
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
                    
                    // Title
                    const Text(
                      'How much time can you dedicate?',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    
                    const SizedBox(height: 8),
                    
                    const Text(
                      'Be honest! This helps us set realistic goals',
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    
                    const SizedBox(height: 32),
                    
                    // Time options
                    ...timeOptions.map((option) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _TimeOption(
                        emoji: option['emoji'] as String,
                        title: option['title'] as String,
                        subtitle: option['subtitle'] as String,
                        minutes: option['minutes'] as int,
                        isSelected: selectedMinutes == option['minutes'],
                        onTap: () {
                          setState(() {
                            selectedMinutes = option['minutes'] as int;
                          });
                        },
                      ),
                    )),
                  ],
                ),
              ),
            ),
            
            // Continue button
            Padding(
              padding: const EdgeInsets.all(24),
              child: SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: selectedMinutes == null
                      ? null
                      : () {
                          ref.read(onboardingDataProvider.notifier).setStudyTime(selectedMinutes!);
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => const ExperienceLevelScreen(),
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

class _TimeOption extends StatelessWidget {
  final String emoji;
  final String title;
  final String subtitle;
  final int minutes;
  final bool isSelected;
  final VoidCallback onTap;

  const _TimeOption({
    required this.emoji,
    required this.title,
    required this.subtitle,
    required this.minutes,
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
