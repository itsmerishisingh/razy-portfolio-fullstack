package com.razy.portfolio.ui.projects

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.razy.portfolio.ui.ContentUiState
import com.razy.portfolio.ui.components.EmptyState
import com.razy.portfolio.ui.components.ErrorState
import com.razy.portfolio.ui.components.LoadingState
import com.razy.portfolio.ui.components.ProjectCard
import com.razy.portfolio.ui.components.SourceBanner

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProjectsScreen(
    viewModel: ProjectsViewModel,
    onProjectClick: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val state by viewModel.state.collectAsState()
    var query by rememberSaveable { mutableStateOf("") }
    var category by rememberSaveable { mutableStateOf("All") }

    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            val projects = s.result.content.projects
            val categories = listOf("All") + projects.map { it.category }.distinct()
            val visible = projects.filter { project ->
                (category == "All" || project.category == category) &&
                    (query.isBlank() ||
                        project.title.contains(query, ignoreCase = true) ||
                        project.description.contains(query, ignoreCase = true))
            }
            LazyColumn(
                modifier = modifier,
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item { SourceBanner(s.result.source) }
                item {
                    Text("Projects", style = MaterialTheme.typography.displayMedium)
                    Text(
                        "${projects.size} projects",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                item {
                    OutlinedTextField(
                        value = query,
                        onValueChange = { query = it },
                        label = { Text("Search projects") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        categories.forEach { cat ->
                            FilterChip(
                                selected = category == cat,
                                onClick = { category = cat },
                                label = { Text(cat) }
                            )
                        }
                    }
                }
                if (visible.isEmpty()) {
                    item { EmptyState("No projects match your search.") }
                }
                items(visible) { project ->
                    ProjectCard(project, onClick = { onProjectClick(project.slug) })
                }
            }
        }
    }
}
