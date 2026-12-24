package com.razy.portfolio

import com.razy.portfolio.data.model.ContactRequest
import com.razy.portfolio.data.model.ContactResult
import com.razy.portfolio.data.model.ContentResult
import com.razy.portfolio.data.model.ContentSource
import com.razy.portfolio.data.local.BundledContent
import com.razy.portfolio.data.repository.PortfolioRepository
import com.razy.portfolio.ui.contact.ContactUiState
import com.razy.portfolio.ui.contact.ContactViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ContactViewModelTest {

    private val dispatcher = StandardTestDispatcher()

    private class FakeRepository(
        var contactResult: ContactResult = ContactResult.Success
    ) : PortfolioRepository {
        var lastRequest: ContactRequest? = null
        override suspend fun loadContent(): ContentResult =
            ContentResult(BundledContent.content, ContentSource.BUNDLED)
        override suspend fun sendContact(request: ContactRequest): ContactResult {
            lastRequest = request
            return contactResult
        }
        override suspend fun clearCache() = Unit
    }

    @Before fun setUp() { Dispatchers.setMain(dispatcher) }
    @After fun tearDown() { Dispatchers.resetMain() }

    @Test
    fun `validation rejects blank name and bad email`() {
        val vm = ContactViewModel(FakeRepository())
        assertNotNull(vm.validate("", "asha@example.com", "", "Hello"))
        assertNotNull(vm.validate("Asha", "not-an-email", "", "Hello"))
        assertNotNull(vm.validate("Asha", "asha@example.com", "", ""))
        assertNull(vm.validate("Asha", "asha@example.com", "Website", "Hello"))
    }

    @Test
    fun `send success moves state to Sent and trims input`() = runTest(dispatcher) {
        val repo = FakeRepository()
        val vm = ContactViewModel(repo)
        vm.send("  Asha ", " asha@example.com ", " Website ", " Hello ")
        advanceUntilIdle()
        assertEquals(ContactUiState.Sent, vm.state.value)
        assertEquals("Asha", repo.lastRequest?.name)
        assertEquals("", repo.lastRequest?.website) // honeypot stays empty
    }

    @Test
    fun `send failure surfaces server message`() = runTest(dispatcher) {
        val repo = FakeRepository(
            ContactResult.Failure("Please email instead.", httpCode = 503)
        )
        val vm = ContactViewModel(repo)
        vm.send("Asha", "asha@example.com", "", "Hello")
        advanceUntilIdle()
        val state = vm.state.value
        assertTrue(state is ContactUiState.Failed)
        assertEquals("Please email instead.", (state as ContactUiState.Failed).message)
    }

    @Test
    fun `invalid input fails locally without calling repository`() = runTest(dispatcher) {
        val repo = FakeRepository()
        val vm = ContactViewModel(repo)
        vm.send("", "bad", "", "")
        advanceUntilIdle()
        assertTrue(vm.state.value is ContactUiState.Failed)
        assertEquals(null, repo.lastRequest)
    }
}
