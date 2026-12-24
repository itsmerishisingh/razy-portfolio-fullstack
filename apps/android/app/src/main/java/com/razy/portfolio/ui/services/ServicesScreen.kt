package com.razy.portfolio.ui.services

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import com.razy.portfolio.ui.components.SourceBanner

@Composable
fun ServicesScreen(
    viewModel: ServicesViewModel,
    onContactClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val state by viewModel.state.collectAsState()
    when (val s = state) {
        is ContentUiState.Loading -> LoadingState(modifier)
        is ContentUiState.Error -> ErrorState(s.message, viewModel::refresh, modifier)
        is ContentUiState.Success -> {
            LazyColumn(
                modifier = modifier,
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item { SourceBanner(s.result.source) }
                item {
                    Text("Services", style = MaterialTheme.typography.displayMedium)
                    Text(
                        "Final price depends on features. Scope is confirmed first, before work starts.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                items(s.result.content.services) { service ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surface
                        ),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(Modifier.padding(16.dp)) {
                            Text(service.name, style = MaterialTheme.typography.headlineSmall)
                            Text(
                                service.priceLabel,
                                style = MaterialTheme.typography.displayMedium,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(service.note, style = MaterialTheme.typography.bodyMedium)
                            Spacer(Modifier.height(8.dp))
                            service.includes.forEach { item ->
                                Text("•  $item", style = MaterialTheme.typography.bodyMedium)
                            }
                            Spacer(Modifier.height(12.dp))
                            Button(onClick = onContactClick) { Text("Enquire") }
                        }
                    }
                }
            }
        }
    }
}
