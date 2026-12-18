import 'package:flutter/material.dart';

class AppColors {
  // Primary Colors - Duolingo Blue
  static const Color primary = Color(0xFF1CB0F6);
  static const Color primaryDark = Color(0xFF1899D6);
  static const Color primaryLight = Color(0xFF58C5F7);

  // Secondary Colors - Duolingo Green
  static const Color secondary = Color(0xFF58CC02);
  static const Color secondaryDark = Color(0xFF46A302);
  static const Color secondaryLight = Color(0xFF78D322);

  // Status Colors
  static const Color success = Color(0xFF58CC02);
  static const Color warning = Color(0xFFFFD900);
  static const Color error = Color(0xFFFF4B4B);
  static const Color info = Color(0xFF1CB0F6);

  // Neutral Colors
  static const Color background = Color(0xFFFFFFFF);
  static const Color surface = Color(0xFFF7F7F7);
  static const Color surfaceDark = Color(0xFFE5E5E5);
  static const Color border = Color(0xFFDFE1E6);

  // Text Colors
  static const Color textPrimary = Color(0xFF3C3C3C);
  static const Color textSecondary = Color(0xFF777777);
  static const Color textTertiary = Color(0xFFAFAFAF);
  static const Color textOnPrimary = Color(0xFFFFFFFF);

  // Level Colors
  static const Color level1 = Color(0xFF58CC02); // Green
  static const Color level2 = Color(0xFF1CB0F6); // Blue
  static const Color level3 = Color(0xFFFFD900); // Yellow
  static const Color level4 = Color(0xFFFF9600); // Orange
  static const Color level5 = Color(0xFFFF4B4B); // Red

  // Special Colors
  static const Color xpGold = Color(0xFFFFC800);
  static const Color streakFire = Color(0xFFFF9600);
  static const Color locked = Color(0xFFE5E5E5);
  static const Color completed = Color(0xFF58CC02);

  // Ethiopian Flag
  static const Color ethiopianGreen = Color(0xFF078930);
  static const Color ethiopianYellow = Color(0xFFFCDD09);
  static const Color ethiopianRed = Color(0xFFDA121A);

  // Gradients - Duolingo Style
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFF1CB0F6), Color(0xFF58C5F7)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient successGradient = LinearGradient(
    colors: [Color(0xFF58CC02), Color(0xFF78D322)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient xpGradient = LinearGradient(
    colors: [Color(0xFFFFC800), Color(0xFFFFD900)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient errorGradient = LinearGradient(
    colors: [Color(0xFFFF4B4B), Color(0xFFFF7575)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  // Duolingo-style shadows
  static List<BoxShadow> duolingoShadow({Color? color}) => [
        BoxShadow(
          color: (color ?? const Color(0xFF000000)).withOpacity(0.1),
          offset: const Offset(0, 4),
          blurRadius: 12,
        ),
      ];

  static List<BoxShadow> duolingoShadowLarge({Color? color}) => [
        BoxShadow(
          color: (color ?? const Color(0xFF000000)).withOpacity(0.15),
          offset: const Offset(0, 8),
          blurRadius: 24,
        ),
      ];
}
