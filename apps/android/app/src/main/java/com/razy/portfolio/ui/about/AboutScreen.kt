package com.razy.portfolio.ui.about

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.razy.portfolio.ui.ContentUiState
import com.razy.portfolio.ui.components.ErrorState
import com.razy.portfolio.ui.components.LinkButton
import com.razy.portfolio.ui.components.LoadingState
import com.razy.portfolio.ui.components.SectionTitle
import com.razy.portfolio.ui.components.SourceBanner

@Composable
fun AboutScreen(viewModel: AboutViewModel, modifier: Modifier = Modifier) {
    val state by viewModel.state.collectAsState()
    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            val profile = s.result.content.profile
            LazyColumn(
                modifier = modifier,
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                item { SourceBanner(s.result.source) }
                item {
                    Text("About", style = MaterialTheme.typography.displayMedium)
                    Text(profile.name, style = MaterialTheme.typography.headlineSmall)
                    Text(profile.role, style = MaterialTheme.typography.bodyLarge)
                    Text(
                        "${profile.brand} · ${profile.studio}",
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Text(
                        "${profile.location} · ${profile.availability} · ${profile.since}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(profile.summary, style = MaterialTheme.typography.bodyLarge)
                }
                item { SectionTitle("Milestones") }
                items(profile.milestones) { milestone ->
                    Text("•  $milestone", style = MaterialTheme.typography.bodyMedium)
                }
                item { SectionTitle("Experience") }
                items(profile.experience) { entry ->
                    Text(entry.title, style = MaterialTheme.typography.titleMedium)
                    Text(
                        entry.period,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(entry.detail, style = MaterialTheme.typography.bodyMedium)
                    Spacer(Modifier.height(8.dp))
                }
                item { SectionTitle("Education") }
                items(profile.education) { entry ->
                    Text(entry.title, style = MaterialTheme.typography.titleMedium)
                    Text(
                        entry.period,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(entry.detail, style = MaterialTheme.typography.bodyMedium)
                    Spacer(Modifier.height(8.dp))
                }
                item { SectionTitle("Brands") }
                items(profile.brands) { brand ->
                    Text(brand.name, style = MaterialTheme.typography.titleMedium)
                    Text(brand.note, style = MaterialTheme.typography.bodyMedium)
                    Spacer(Modifier.height(6.dp))
                }
                item { SectionTitle("Find me online") }
                items(profile.socials) { social ->
                    Row(
                        modifier = Modifier.padding(vertical = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        LinkButton("${social.label} ${social.handle}", social.url)
                    }
                }
                item {
                    Spacer(Modifier.height(8.dp))
                    Text(
                        "Email: ${profile.email}",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }
    }
}
