// Root build file: plugin versions live in gradle/libs.versions.toml.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}

// TEMP CI DEBUG: surface the real failure as a GitHub annotation (logs are
// not reachable from the fixing environment). Remove once CI is green.
gradle.buildFinished {
    var failure: Throwable? = this.failure
    var depth = 0
    while (failure != null && depth < 6) {
        val message = (failure.message ?: failure.toString())
            .replace("\n", " | ")
            .take(900)
        println("::error::CI-DEBUG[$depth] ${failure.javaClass.name}: $message")
        failure = failure.cause
        depth++
    }
}
