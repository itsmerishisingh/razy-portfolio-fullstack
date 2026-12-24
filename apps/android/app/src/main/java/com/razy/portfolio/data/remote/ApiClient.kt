package com.razy.portfolio.data.remote

import com.google.gson.Gson
import com.razy.portfolio.BuildConfig
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {

    /** Single source of truth for the API origin (see app/build.gradle.kts). */
    val baseUrl: String = BuildConfig.API_BASE_URL

    fun create(gson: Gson = Gson()): PortfolioApi {
        val client = OkHttpClient.Builder()
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(15, TimeUnit.SECONDS)
            .build()
        return Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(client)
            .addConverterFactory(GsonConverterFactory.create(gson))
            .build()
            .create(PortfolioApi::class.java)
    }
}
