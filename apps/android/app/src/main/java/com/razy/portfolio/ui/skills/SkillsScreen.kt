package com.razy.portfolio.ui.skills

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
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
import com.razy.portfolio.ui.components.ChipRow
import com.razy.portfolio.ui.components.ErrorState
import com.razy.portfolio.ui.components.LoadingState
import com.razy.portfolio.ui.components.SectionTitle
import com.razy.portfolio.ui.components.SourceBanner

@Composable
fun SkillsScreen(viewModel: SkillsViewModel, modifier: Modifier = Modifier) {
    val state by viewModel.state.collectAsState()
    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            LazyColumn(
                modifier = modifier,
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                item { SourceBanner(s.result.source) }
                item { Text("Skills", style = MaterialTheme.typography.displayMedium) }
                items(s.result.content.skillGroups) { group ->
                    SectionTitle(group.name)
                    ChipRow(group.skills)
                }
            }
        }
    }
}
