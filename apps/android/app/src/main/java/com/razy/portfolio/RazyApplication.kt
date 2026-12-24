package com.razy.portfolio

import android.app.Application
import com.razy.portfolio.di.AppContainer

class RazyApplication : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
    }
}
