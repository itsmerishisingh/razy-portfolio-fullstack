package com.razy.portfolio.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.razy.portfolio.ui.ContentUiState
import com.razy.portfolio.ui.components.ErrorState
import com.razy.portfolio.ui.components.LoadingState
import com.razy.portfolio.ui.components.ProjectCard
import com.razy.portfolio.ui.components.SectionTitle
import com.razy.portfolio.ui.components.SourceBanner

@Composable
fun HomeScreen(
    viewModel: HomeViewModel,
    onProjectClick: (String) -> Unit,
    onContactClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val state by viewModel.state.collectAsState()
    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            val content = s.result.content
            val profile = content.profile
            LazyColumn(
                modifier = modifier,
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item { SourceBanner(s.result.source) }
                item {
                    Text(
                        profile.brand,
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(profile.name, style = MaterialTheme.typography.displayMedium)
                    Text(profile.role, style = MaterialTheme.typography.bodyLarge)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "${profile.location} · ${profile.availability}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(12.dp))
                    Text(profile.summary, style = MaterialTheme.typography.bodyLarge)
                    Spacer(Modifier.height(16.dp))
                    Button(onClick = onContactClick) { Text("Start a project") }
                }
                item { SectionTitle("Featured projects") }
                items(content.projects.filter { it.featured }) { project ->
                    ProjectCard(project, onClick = { onProjectClick(project.slug) })
                }
                item { SectionTitle("Services & pricing") }
                items(content.services) { service ->
                    Text(
                        "${service.name} — ${service.priceLabel}",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.padding(vertical = 2.dp)
                    )
                }
                item {
                    Text(
                        "Final price depends on features. Scope is confirmed first, before work starts.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
