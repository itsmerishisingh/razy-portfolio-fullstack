package com.razy.portfolio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.razy.portfolio.ui.navigation.RazyNavHost
import com.razy.portfolio.ui.theme.RazyPortfolioTheme
import com.razy.portfolio.ui.theme.ThemeMode

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val container = (application as RazyApplication).container
        setContent {
            val themeName by container.settingsStore.themeMode
                .collectAsState(initial = ThemeMode.SYSTEM.name)
            val themeMode = runCatching { ThemeMode.valueOf(themeName) }
                .getOrDefault(ThemeMode.SYSTEM)
            RazyPortfolioTheme(themeMode = themeMode) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    RazyNavHost(container = container)
                }
            }
        }
    }
}
