package com.razy.portfolio.ui.contact

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.razy.portfolio.data.model.ContactRequest
import com.razy.portfolio.data.model.ContactResult
import com.razy.portfolio.data.repository.PortfolioRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface ContactUiState {
    data object Idle : ContactUiState
    data object Sending : ContactUiState
    data object Sent : ContactUiState
    data class Failed(val message: String) : ContactUiState
}

class ContactViewModel(
    private val repository: PortfolioRepository
) : ViewModel() {

    private val _state = MutableStateFlow<ContactUiState>(ContactUiState.Idle)
    val state: StateFlow<ContactUiState> = _state.asStateFlow()

    /** Client-side validation mirrors the API rules in docs/API.md. */
    fun validate(name: String, email: String, subject: String, message: String): String? {
        if (name.isBlank() || name.length > 120) return "Please enter your name (max 120 characters)."
        if (email.isBlank() || email.length > 254 || !EMAIL_REGEX.matches(email.trim())) {
            return "Please enter a valid email address."
        }
        if (subject.length > 200) return "Subject is too long (max 200 characters)."
        if (message.isBlank() || message.length > 5000) {
            return "Please write a message (max 5000 characters)."
        }
        return null
    }

    fun send(name: String, email: String, subject: String, message: String) {
        val problem = validate(name, email, subject, message)
        if (problem != null) {
            _state.value = ContactUiState.Failed(problem)
            return
        }
        viewModelScope.launch {
            _state.value = ContactUiState.Sending
            _state.value = when (
                val result = repository.sendContact(
                    ContactRequest(
                        name = name.trim(),
                        email = email.trim(),
                        subject = subject.trim(),
                        message = message.trim()
                    )
                )
            ) {
                is ContactResult.Success -> ContactUiState.Sent
                is ContactResult.Failure -> ContactUiState.Failed(result.message)
            }
        }
    }

    fun reset() {
        _state.value = ContactUiState.Idle
    }

    companion object {
        private val EMAIL_REGEX = Regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")
    }
}
