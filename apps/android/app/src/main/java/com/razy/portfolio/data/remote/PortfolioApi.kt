package com.razy.portfolio.data.remote

import com.razy.portfolio.data.model.ContactRequest
import com.razy.portfolio.data.model.ContactResponse
import com.razy.portfolio.data.model.Envelope
import com.razy.portfolio.data.model.ProfileResponse
import com.razy.portfolio.data.model.ProjectsResponse
import com.razy.portfolio.data.model.SkillsResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST

/**
 * Public /api/v1 contract (docs/API.md). No auth header and no API key:
 * these endpoints are public, and secrets never ship inside the app.
 */
interface PortfolioApi {

    @GET("api/v1/profile")
    suspend fun profile(): Response<Envelope<ProfileResponse>>

    @GET("api/v1/projects")
    suspend fun projects(): Response<Envelope<ProjectsResponse>>

    @GET("api/v1/skills")
    suspend fun skills(): Response<Envelope<SkillsResponse>>

    @POST("api/v1/contact")
    suspend fun contact(@Body body: ContactRequest): Response<Envelope<ContactResponse>>
}
