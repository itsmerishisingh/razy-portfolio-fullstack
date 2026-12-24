package com.razy.portfolio.data.local

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "razy_portfolio")

/** Raw JSON cache of the last successful API content. Interface = testable. */
interface ContentCache {
    suspend fun read(): String?
    suspend fun write(json: String)
    suspend fun clear()
}

class DataStoreContentCache(private val context: Context) : ContentCache {

    private val key = stringPreferencesKey("portfolio_content_json")

    override suspend fun read(): String? =
        context.dataStore.data.map { it[key] }.first()

    override suspend fun write(json: String) {
        context.dataStore.edit { it[key] = json }
    }

    override suspend fun clear() {
        context.dataStore.edit { it.remove(key) }
    }
}

/** User settings persisted on-device (theme choice). */
class SettingsStore(private val context: Context) {

    private val themeKey = stringPreferencesKey("theme_mode")

    val themeMode: Flow<String> =
        context.dataStore.data.map { it[themeKey] ?: "SYSTEM" }

    suspend fun setThemeMode(mode: String) {
        context.dataStore.edit { it[themeKey] = mode }
    }
}
