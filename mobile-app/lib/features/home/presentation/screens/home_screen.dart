import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../../lessons/presentation/providers/lesson_provider.dart';
import '../../../lessons/presentation/providers/user_stats_provider.dart';
import '../../../lessons/domain/entities/level_entity.dart';
import '../../../lessons/domain/entities/unit_entity.dart';
import '../widgets/unit_card.dart';
import '../widgets/stats_header.dart';

// Helper function to flatten all units from all levels
Future<List<UnitEntity>> _getAllUnits(WidgetRef ref, List<LevelEntity> levels) async {
  final List<UnitEntity> allUnits = [];
  
  for (final level in levels) {
    final units = await ref.read(unitsByLevelProvider(level.id).future);
    allUnits.addAll(units);
  }
  
  return allUnits;
}

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authStateProvider);
    final selectedLanguage = ref.watch(selectedLanguageProvider);

    if (selectedLanguage == null) {
      return const Scaffold(
        body: Center(
          child: Text('No language selected'),
        ),
      );
    }

    final levelsAsync = ref.watch(levelsByLanguageProvider(selectedLanguage.id));

    return Scaffold(
      appBar: AppBar(
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(selectedLanguage.flag, style: const TextStyle(fontSize: 20)),
            const SizedBox(width: 8),
            Text(selectedLanguage.name),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            onPressed: () {
              // TODO: Navigate to settings
            },
          ),
        ],
      ),
      body: authState.when(
        data: (user) {
          if (user == null) return const SizedBox.shrink();

          final userStatsAsync = ref.watch(userStatsProvider);

          return Column(
            children: [
              // Stats header
              userStatsAsync.when(
                data: (stats) => StatsHeader(
                  user: user,
                  totalXP: stats.totalXP,
                  currentStreak: stats.currentStreak,
                ),
                loading: () => StatsHeader(
                  user: user,
                  totalXP: 0,
                  currentStreak: 0,
                ),
                error: (_, __) => StatsHeader(
                  user: user,
                  totalXP: 0,
                  currentStreak: 0,
                ),
              ),
              
              const SizedBox(height: 8),
              
              // Learning Path (units without level headers)
              Expanded(
                child: levelsAsync.when(
                  data: (levels) {
                    if (levels.isEmpty) {
                      return const Center(
                        child: Text('No content available yet'),
                      );
                    }

                    // Flatten all units from all levels into a single list
                    return FutureBuilder(
                      future: _getAllUnits(ref, levels),
                      builder: (context, AsyncSnapshot<List<UnitEntity>> snapshot) {
                        if (!snapshot.hasData) {
                          return const Center(child: CircularProgressIndicator());
                        }

                        final allUnits = snapshot.data!;
                        
                        if (allUnits.isEmpty) {
                          return const Center(
                            child: Text('No units available yet'),
                          );
                        }

                        return ListView.builder(
                          padding: const EdgeInsets.all(16),
                          itemCount: allUnits.length,
                          itemBuilder: (context, index) {
                            final unit = allUnits[index];
                            final isLocked = index > 0; // First unit unlocked, rest locked for now
                            
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 16),
                              child: UnitCard(
                                unit: unit,
                                isLocked: isLocked,
                              ),
                            );
                          },
                        );
                      },
                    );
                  },
                  loading: () => const Center(child: CircularProgressIndicator()),
                  error: (error, _) => Center(child: Text('Error: $error')),
                ),
              ),
                                  Container(
                                    width: 40,
                                    height: 40,
                                    decoration: BoxDecoration(
                                      color: Color(int.parse(level.color.replaceFirst('#', '0xFF'))),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Center(
                                      child: Text(
                                        level.code,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontWeight: FontWeight.bold,
                                          fontSize: 14,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          level.name,
                                          style: const TextStyle(
                                            fontSize: 20,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                        if (level.description != null)
                                          Text(
                                            level.description!,
                                            style: const TextStyle(
                                              fontSize: 12,
                                              color: AppColors.textSecondary,
                                            ),
                                          ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),

                            // Units for this level
                            unitsAsync.when(
                              data: (units) {
                                if (units.isEmpty) {
                                  return const Padding(
                                    padding: EdgeInsets.symmetric(vertical: 16),
                                    child: Text('No units available'),
                                  );
                                }

                                return Column(
                                  children: units.map((unit) {
                                    return Padding(
                                      padding: const EdgeInsets.only(bottom: 16),
                                      child: UnitCard(unit: unit),
                                    );
                                  }).toList(),
                                );
                              },
                              loading: () => const Center(
                                child: CircularProgressIndicator(),
                              ),
                              error: (_, __) => const Text('Error loading units'),
                            ),
                          ],
                        );
                      },
                    );
                  },
                  loading: () => const Center(
                    child: CircularProgressIndicator(),
                  ),
                  error: (error, _) => Center(
                    child: Text('Error: $error'),
                  ),
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (_, __) => const Center(child: Text('Error loading user')),
      ),
    );
  }
}
