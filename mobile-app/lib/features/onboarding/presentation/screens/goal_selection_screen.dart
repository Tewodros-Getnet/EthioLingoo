import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../providers/onboarding_provider.dart';
import 'time_commitment_screen.dart';

class GoalSelectionScreen extends ConsumerStatefulWidget {
  const GoalSelectionScreen({super.key});

  @override
  ConsumerState<GoalSelectionScreen> createState() => _GoalSelectionScreenState();
}

class _GoalSelectionScreenState extends ConsumerState<GoalSelectionScreen> {
  String? selectedGoal;

  final goals = [
    {'id': 'culture', 'icon': Icons.museum, 'title': 'Learn about my culture'},
    {'id': 'family', 'icon': Icons.family_restroom, 'title': 'Connect with family'},
    {'id': 'travel', 'icon': Icons.flight_takeoff, 'title': 'Travel to Ethiopia'},
    {'id': 'work', 'icon': Icons.work, 'title': 'Advance my career'},
    {'id': 'school', 'icon': Icons.school, 'title': 'Help with school'},
    {'id': 'brain', 'icon': Icons.psychology, 'title': 'Exercise my brain'},
    {'id': 'other', 'icon': Icons.lightbulb, 'title': 'Other reason'},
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
                value: 2 / 7, // Step 2 of 7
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
                    Text(
                      'Why are you learning ${ref.watch(onboardingDataProvider).selectedLanguage?.name ?? "this language"}?',
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    
                    const SizedBox(height: 8),
                    
                    const Text(
                      'This helps us personalize your experience',
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    
                    const SizedBox(height: 32),
                    
                    // Goals
                    ...goals.map((goal) => Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: _GoalOption(
                        icon: goal['icon'] as IconData,
                        title: goal['title']!,
                        isSelected: selectedGoal == goal['id'],
                        onTap: () {
                          setState(() {
                            selectedGoal = goal['id'];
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
                  onPressed: selectedGoal == null
                      ? null
                      : () {
                          ref.read(onboardingDataProvider.notifier).setGoal(selectedGoal!);
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => const TimeCommitmentScreen(),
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

class _GoalOption extends StatelessWidget {
  final IconData icon;
  final String title;
  final bool isSelected;
  final VoidCallback onTap;

  const _GoalOption({
    required this.icon,
    required this.title,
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
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: isSelected ? AppColors.primary : AppColors.surfaceDark,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  icon,
                  size: 28,
                  color: isSelected ? Colors.white : AppColors.textSecondary,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                    color: isSelected ? AppColors.primary : AppColors.textPrimary,
                  ),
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
