plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

// API base URL is configured in exactly one place. Override for staging with:
//   gradle assembleDebug -PAPI_BASE_URL=https://staging.example.com/
// No API keys or secrets belong in this app; the public /api/v1 endpoints
// need no auth, and admin/write secrets stay on the server.
val apiBaseUrl: String =
    (project.findProperty("API_BASE_URL") as String?) ?: "https://www.razy.dpdns.org/"

android {
    namespace = "com.razy.portfolio"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.razy.portfolio"
        minSdk = 24
        targetSdk = 34
        // Bump versionCode by 1 for every Play upload; versionName is the
        // user-visible semantic version. Keep both in step with CHANGELOG.md.
        versionCode = 1
        versionName = "1.0.0"
        buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // No signingConfig is set here on purpose: no keystore exists yet.
            // bundleRelease therefore produces an UNSIGNED .aab, which Play
            // Console will reject until the owner creates a keystore and CI
            // signs with it (see docs/DEPLOYMENT.md "Release signing").
            // Never commit a keystore or its passwords.
        }
        debug {
            isMinifyEnabled = false
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.core.splashscreen)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.retrofit)
    implementation(libs.retrofit.converter.gson)
    implementation(libs.okhttp)
    implementation(libs.gson)
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
}
