package com.razy.portfolio.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

// Palette mirrors the web design tokens in apps/web/src/app/globals.css:
// warm paper, deep ink, vermilion accent. No gradients, sharp editorial feel.
private val Paper = Color(0xFFF7F2EA)
private val PaperSurface = Color(0xFFFFFCF6)
private val Ink = Color(0xFF1C1917)
private val InkMuted = Color(0xFF5C554E)
private val Vermilion = Color(0xFFC2410C)
private val Line = Color(0xFFE3D9C8)

private val DarkBg = Color(0xFF141110)
private val DarkSurface = Color(0xFF1D1917)
private val DarkInk = Color(0xFFEDE6DA)
private val DarkMuted = Color(0xFFB8AEA0)
private val DarkAccent = Color(0xFFFB923C)
private val DarkLine = Color(0xFF38302A)

private val LightColors = lightColorScheme(
    primary = Vermilion,
    onPrimary = PaperSurface,
    background = Paper,
    onBackground = Ink,
    surface = PaperSurface,
    onSurface = Ink,
    surfaceVariant = Line,
    onSurfaceVariant = InkMuted,
    outline = Line,
    outlineVariant = Line
)

private val DarkColors = darkColorScheme(
    primary = DarkAccent,
    onPrimary = DarkBg,
    background = DarkBg,
    onBackground = DarkInk,
    surface = DarkSurface,
    onSurface = DarkInk,
    surfaceVariant = DarkLine,
    onSurfaceVariant = DarkMuted,
    outline = DarkLine,
    outlineVariant = DarkLine
)

// Serif display for headings (matches the web editorial direction),
// default sans for body text.
private val RazyTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold,
        fontSize = 44.sp, lineHeight = 48.sp
    ),
    displayMedium = TextStyle(
        fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold,
        fontSize = 34.sp, lineHeight = 38.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold,
        fontSize = 26.sp, lineHeight = 30.sp
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.Serif, fontWeight = FontWeight.SemiBold,
        fontSize = 21.sp, lineHeight = 25.sp
    ),
    titleMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 16.sp),
    bodyLarge = TextStyle(fontSize = 16.sp, lineHeight = 23.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
)

enum class ThemeMode { SYSTEM, LIGHT, DARK }

@Composable
fun RazyPortfolioTheme(
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    content: @Composable () -> Unit
) {
    val dark = when (themeMode) {
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }
    MaterialTheme(
        colorScheme = if (dark) DarkColors else LightColors,
        typography = RazyTypography,
        content = content
    )
}
