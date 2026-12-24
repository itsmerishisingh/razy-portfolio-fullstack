package com.razy.portfolio.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.razy.portfolio.BuildConfig
import com.razy.portfolio.ui.components.LinkButton
import com.razy.portfolio.ui.components.SectionTitle
import com.razy.portfolio.ui.theme.ThemeMode

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(viewModel: SettingsViewModel, modifier: Modifier = Modifier) {
    val themeMode by viewModel.themeMode.collectAsState()
    val cacheCleared by viewModel.cacheCleared.collectAsState()
    val siteUrl = BuildConfig.API_BASE_URL.trimEnd('/')

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text("Settings", style = MaterialTheme.typography.displayMedium)

        SectionTitle("Theme")
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ThemeMode.entries.forEach { mode ->
                FilterChip(
                    selected = themeMode == mode,
                    onClick = { viewModel.setThemeMode(mode) },
                    label = {
                        Text(
                            when (mode) {
                                ThemeMode.SYSTEM -> "System"
                                ThemeMode.LIGHT -> "Light"
                                ThemeMode.DARK -> "Dark"
                            }
                        )
                    }
                )
            }
        }

        SectionTitle("Content")
        Text(
            "The app loads live content from $siteUrl and keeps the last " +
                "successful copy on this device for offline use.",
            style = MaterialTheme.typography.bodyMedium
        )
        OutlinedButton(onClick = viewModel::clearCache) {
            Text("Clear saved content")
        }
        if (cacheCleared) {
            Text(
                "Saved content cleared. Bundled content will show until the next successful load.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }

        SectionTitle("Legal")
        LinkButton("Privacy Policy", "$siteUrl/privacy")
        LinkButton("Terms & Conditions", "$siteUrl/terms")
        LinkButton("Open website", siteUrl)

        Spacer(Modifier.height(16.dp))
        Text(
            "RAZY Portfolio v${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE})",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            "Rishi Singh — RAZY (RISHII STUDIOS), Ranchi, Jharkhand, India",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
