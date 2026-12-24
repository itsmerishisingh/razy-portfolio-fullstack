package com.razy.portfolio

import com.google.gson.Gson
import com.razy.portfolio.data.local.BundledContent
import com.razy.portfolio.data.local.ContentCache
import com.razy.portfolio.data.model.ContactRequest
import com.razy.portfolio.data.model.ContactResponse
import com.razy.portfolio.data.model.ContactResult
import com.razy.portfolio.data.model.ContentSource
import com.razy.portfolio.data.model.Envelope
import com.razy.portfolio.data.model.ProfileResponse
import com.razy.portfolio.data.model.ProjectsResponse
import com.razy.portfolio.data.model.SkillsResponse
import com.razy.portfolio.data.remote.PortfolioApi
import com.razy.portfolio.data.repository.DefaultPortfolioRepository
import kotlinx.coroutines.test.runTest
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import java.io.IOException

class PortfolioRepositoryTest {

    private class FakeCache(var stored: String? = null) : ContentCache {
        override suspend fun read(): String? = stored
        override suspend fun write(json: String) { stored = json }
        override suspend fun clear() { stored = null }
    }

    private class FakeApi(
        var failNetwork: Boolean = false,
        var contactResponse: Response<Envelope<ContactResponse>> =
            Response.success(Envelope(ok = true, data = ContactResponse(received = true)))
    ) : PortfolioApi {
        private val bundled = BundledContent.content
        override suspend fun profile(): Response<Envelope<ProfileResponse>> {
            if (failNetwork) throw IOException("offline")
            return Response.success(
                Envelope(ok = true, data = ProfileResponse(bundled.profile, bundled.services))
            )
        }
        override suspend fun projects(): Response<Envelope<ProjectsResponse>> {
            if (failNetwork) throw IOException("offline")
            return Response.success(
                Envelope(ok = true, data = ProjectsResponse(bundled.projects, "fallback"))
            )
        }
        override suspend fun skills(): Response<Envelope<SkillsResponse>> {
            if (failNetwork) throw IOException("offline")
            return Response.success(
                Envelope(ok = true, data = SkillsResponse(bundled.skillGroups))
            )
        }
        override suspend fun contact(
            body: ContactRequest
        ): Response<Envelope<ContactResponse>> {
            if (failNetwork) throw IOException("offline")
            return contactResponse
        }
    }

    private fun repository(api: FakeApi, cache: FakeCache) =
        DefaultPortfolioRepository(api, cache, BundledContent.content, Gson())

    @Test
    fun `network success returns NETWORK and writes cache`() = runTest {
        val cache = FakeCache()
        val result = repository(FakeApi(), cache).loadContent()
        assertEquals(ContentSource.NETWORK, result.source)
        assertEquals(BundledContent.content.projects.size, result.content.projects.size)
        assertTrue(cache.stored != null)
    }

    @Test
    fun `network failure with cache returns CACHE`() = runTest {
        val cache = FakeCache(Gson().toJson(BundledContent.content))
        val result = repository(FakeApi(failNetwork = true), cache).loadContent()
        assertEquals(ContentSource.CACHE, result.source)
        assertEquals("Rishi Singh", result.content.profile.name)
    }

    @Test
    fun `network failure without cache returns BUNDLED real content`() = runTest {
        val result = repository(FakeApi(failNetwork = true), FakeCache()).loadContent()
        assertEquals(ContentSource.BUNDLED, result.source)
        assertTrue(result.content.projects.isNotEmpty())
        assertEquals("₹5,999", result.content.services.first().priceLabel)
    }

    @Test
    fun `corrupt cache falls through to BUNDLED`() = runTest {
        val result = repository(FakeApi(failNetwork = true), FakeCache("{not json"))
            .loadContent()
        assertEquals(ContentSource.BUNDLED, result.source)
    }

    @Test
    fun `contact success maps to Success`() = runTest {
        val result = repository(FakeApi(), FakeCache()).sendContact(
            ContactRequest("Asha", "asha@example.com", "Website", "Hello")
        )
        assertEquals(ContactResult.Success, result)
    }

    @Test
    fun `contact 503 surfaces the server email-alternative message`() = runTest {
        val body = """{"ok":false,"data":null,"error":"Contact form backend is not configured yet. Please email officialrishiistudios@gmail.com instead."}"""
        val api = FakeApi(
            contactResponse = Response.error(
                503, body.toResponseBody("application/json".toMediaType())
            )
        )
        val result = repository(api, FakeCache()).sendContact(
            ContactRequest("Asha", "asha@example.com", "Website", "Hello")
        )
        assertTrue(result is ContactResult.Failure)
        val failure = result as ContactResult.Failure
        assertEquals(503, failure.httpCode)
        assertTrue(failure.message.contains("officialrishiistudios@gmail.com"))
    }

    @Test
    fun `contact offline failure never fakes success`() = runTest {
        val result = repository(FakeApi(failNetwork = true), FakeCache()).sendContact(
            ContactRequest("Asha", "asha@example.com", "Website", "Hello")
        )
        assertTrue(result is ContactResult.Failure)
    }
}
