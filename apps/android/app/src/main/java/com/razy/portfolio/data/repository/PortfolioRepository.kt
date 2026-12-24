package com.razy.portfolio.data.repository

import com.google.gson.Gson
import com.google.gson.JsonParser
import com.razy.portfolio.data.local.ContentCache
import com.razy.portfolio.data.model.ContactRequest
import com.razy.portfolio.data.model.ContactResult
import com.razy.portfolio.data.model.ContentResult
import com.razy.portfolio.data.model.ContentSource
import com.razy.portfolio.data.model.PortfolioContent
import com.razy.portfolio.data.remote.PortfolioApi
import kotlinx.coroutines.CancellationException

interface PortfolioRepository {
    /** Network first, then on-device cache, then bundled real content. */
    suspend fun loadContent(): ContentResult

    suspend fun sendContact(request: ContactRequest): ContactResult

    suspend fun clearCache()
}

class DefaultPortfolioRepository(
    private val api: PortfolioApi,
    private val cache: ContentCache,
    private val bundledContent: PortfolioContent,
    private val gson: Gson = Gson()
) : PortfolioRepository {

    override suspend fun loadContent(): ContentResult {
        fetchFromNetwork()?.let { content ->
            runCatching { cache.write(gson.toJson(content)) }
            return ContentResult(content, ContentSource.NETWORK)
        }
        readCache()?.let { content ->
            return ContentResult(content, ContentSource.CACHE)
        }
        return ContentResult(bundledContent, ContentSource.BUNDLED)
    }

    private suspend fun fetchFromNetwork(): PortfolioContent? {
        return try {
            val profileBody = api.profile().takeIf { it.isSuccessful }?.body()
                ?.takeIf { it.ok }?.data ?: return null
            val projectsBody = api.projects().takeIf { it.isSuccessful }?.body()
                ?.takeIf { it.ok }?.data ?: return null
            val skillsBody = api.skills().takeIf { it.isSuccessful }?.body()
                ?.takeIf { it.ok }?.data ?: return null
            // An empty project list means something is wrong upstream;
            // prefer cache/bundled real content over a blank portfolio.
            if (projectsBody.items.isEmpty()) return null
            PortfolioContent(
                profile = profileBody.profile.normalized(),
                services = profileBody.services.orEmpty().map { service ->
                    service.copy(includes = service.includes.orEmpty())
                },
                projects = projectsBody.items,
                skillGroups = skillsBody.items.orEmpty().map { group ->
                    group.copy(skills = group.skills.orEmpty())
                }
            )
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            null
        }
    }

    // Gson bypasses Kotlin defaults for missing JSON fields, so lists that
    // the API omitted can arrive null despite the non-null types.
    private fun com.razy.portfolio.data.model.Profile.normalized() = copy(
        socials = socials.orEmpty(),
        brands = brands.orEmpty(),
        education = education.orEmpty(),
        experience = experience.orEmpty(),
        milestones = milestones.orEmpty()
    )

    private suspend fun readCache(): PortfolioContent? {
        return try {
            val json = cache.read() ?: return null
            val content = gson.fromJson(json, PortfolioContent::class.java)
            if (content == null || content.projects.isEmpty()) null else content
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            null
        }
    }

    override suspend fun sendContact(request: ContactRequest): ContactResult {
        return try {
            val response = api.contact(request)
            val body = response.body()
            if (response.isSuccessful && body?.ok == true) {
                ContactResult.Success
            } else {
                val serverMessage = body?.error ?: parseErrorMessage(response.errorBody()?.string())
                ContactResult.Failure(
                    message = serverMessage
                        ?: "Message could not be sent (HTTP ${response.code()}).",
                    httpCode = response.code()
                )
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            ContactResult.Failure(
                message = "Could not reach the server. Check your connection, " +
                    "or email ${bundledContent.profile.email} instead."
            )
        }
    }

    private fun parseErrorMessage(raw: String?): String? {
        if (raw.isNullOrBlank()) return null
        return try {
            JsonParser.parseString(raw).asJsonObject
                .get("error")?.takeIf { it.isJsonPrimitive }?.asString
        } catch (e: Exception) {
            null
        }
    }

    override suspend fun clearCache() {
        cache.clear()
    }
}
