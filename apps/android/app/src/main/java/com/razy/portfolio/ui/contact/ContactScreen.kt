package com.razy.portfolio.ui.contact

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import com.razy.portfolio.data.local.BundledContent
import com.razy.portfolio.ui.components.openUrl

@Composable
fun ContactScreen(viewModel: ContactViewModel, modifier: Modifier = Modifier) {
    val state by viewModel.state.collectAsState()
    var name by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var subject by rememberSaveable { mutableStateOf("") }
    var message by rememberSaveable { mutableStateOf("") }
    val contactEmail = BundledContent.content.profile.email
    val openMail = openUrl("mailto:$contactEmail")

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Contact", style = MaterialTheme.typography.displayMedium)
        Text(
            "Tell me what you want to build. Scope and price are confirmed first.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        if (state is ContactUiState.Sent) {
            Text(
                "Message sent. Thank you — I will reply to your email.",
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.primary
            )
            OutlinedButton(onClick = {
                name = ""; email = ""; subject = ""; message = ""
                viewModel.reset()
            }) { Text("Send another message") }
            return@Column
        }

        OutlinedTextField(
            value = name, onValueChange = { name = it },
            label = { Text("Your name") }, singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = email, onValueChange = { email = it },
            label = { Text("Your email") }, singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = subject, onValueChange = { subject = it },
            label = { Text("Subject (optional)") }, singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = message, onValueChange = { message = it },
            label = { Text("Message") }, minLines = 5,
            modifier = Modifier.fillMaxWidth()
        )

        when (val s = state) {
            is ContactUiState.Sending -> {
                CircularProgressIndicator()
                Text("Sending…", style = MaterialTheme.typography.bodyMedium)
            }
            is ContactUiState.Failed -> {
                // Shows the API's honest response, including the 503
                // "email instead" state while the backend is not configured.
                Text(
                    s.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                OutlinedButton(onClick = openMail) {
                    Text("Email $contactEmail")
                }
            }
            else -> Unit
        }

        Button(
            onClick = { viewModel.send(name, email, subject, message) },
            enabled = state !is ContactUiState.Sending,
            modifier = Modifier.fillMaxWidth()
        ) { Text("Send message") }

        Spacer(Modifier.height(4.dp))
        Text(
            "Prefer email? $contactEmail",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
