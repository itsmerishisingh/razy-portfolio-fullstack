package com.razy.portfolio.di

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.google.gson.Gson
import com.razy.portfolio.data.local.BundledContent
import com.razy.portfolio.data.local.DataStoreContentCache
import com.razy.portfolio.data.local.SettingsStore
import com.razy.portfolio.data.remote.ApiClient
import com.razy.portfolio.data.repository.DefaultPortfolioRepository
import com.razy.portfolio.data.repository.PortfolioRepository

/** Manual dependency wiring — small app, no DI framework needed. */
class AppContainer(context: Context) {

    private val appContext = context.applicationContext
    private val gson = Gson()

    val settingsStore: SettingsStore by lazy { SettingsStore(appContext) }

    val repository: PortfolioRepository by lazy {
        DefaultPortfolioRepository(
            api = ApiClient.create(gson),
            cache = DataStoreContentCache(appContext),
            bundledContent = BundledContent.content,
            gson = gson
        )
    }
}

/** Tiny ViewModel factory so screens can inject the repository. */
class SimpleViewModelFactory<T : ViewModel>(
    private val create: () -> T
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T = create() as T
}
