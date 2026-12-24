package com.razy.portfolio.ui.projects

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.razy.portfolio.ui.ContentUiState
import com.razy.portfolio.ui.components.EmptyState
import com.razy.portfolio.ui.components.ErrorState
import com.razy.portfolio.ui.components.LoadingState
import com.razy.portfolio.ui.components.SourceBanner
import com.razy.portfolio.ui.components.openUrl

@Composable
fun ProjectDetailScreen(
    slug: String,
    viewModel: ProjectsViewModel,
    onContactClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val state by viewModel.state.collectAsState()
    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            val project = s.result.content.projects.firstOrNull { it.slug == slug }
            if (project == null) {
                EmptyState("This project could not be found.", modifier)
                return
            }
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                SourceBanner(s.result.source)
                Text(
                    project.category.uppercase(),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(project.title, style = MaterialTheme.typography.displayMedium)
                Text(project.description, style = MaterialTheme.typography.bodyLarge)
                Spacer(Modifier.height(12.dp))
                if (project.liveUrl != null) {
                    val openLive = openUrl(project.liveUrl)
                    Button(onClick = openLive) { Text("Open live site") }
                    Text(
                        project.liveUrl,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                } else {
                    Text(
                        "No public live link for this project yet.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Spacer(Modifier.height(16.dp))
                Button(onClick = onContactClick) { Text("Build something like this") }
            }
        }
    }
}
