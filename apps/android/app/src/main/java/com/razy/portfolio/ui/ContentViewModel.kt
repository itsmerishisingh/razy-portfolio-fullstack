package com.razy.portfolio.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.razy.portfolio.data.model.ContentResult
import com.razy.portfolio.data.repository.PortfolioRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface ContentUiState {
    data object Loading : ContentUiState
    data class Success(val result: ContentResult) : ContentUiState
    data class Error(val message: String) : ContentUiState
}

/**
 * Shared loading logic for content screens. The repository already falls
 * back network -> cache -> bundled, so Error is a last-resort state.
 */
abstract class ContentViewModel(
    private val repository: PortfolioRepository
) : ViewModel() {

    private val _state = MutableStateFlow<ContentUiState>(ContentUiState.Loading)
    val state: StateFlow<ContentUiState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = ContentUiState.Loading
            _state.value = try {
                ContentUiState.Success(repository.loadContent())
            } catch (e: Exception) {
                ContentUiState.Error(
                    e.message ?: "Something went wrong while loading content."
                )
            }
        }
    }
}
