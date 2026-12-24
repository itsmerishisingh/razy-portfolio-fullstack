# RAZY Portfolio — Android app

Kotlin + Jetpack Compose client for the RAZY portfolio platform. It consumes
the same public `/api/v1` API as the website (contract: `docs/API.md`).

## What it does

- Screens: Home, Projects, Project Details, Skills, Services, About,
  Contact, Settings — each with its own ViewModel.
- Repository layer with honest content sourcing: live API first, then the
  last successful response cached on-device (DataStore), then real portfolio
  content bundled with the app. Offline states say so on screen; nothing
  fakes success.
- Contact form posts to `POST /api/v1/contact` and shows the API's actual
  response, including the 503 "email instead" state while the backend
  database is not configured.
- Light/dark theme matching the web palette (warm paper / deep ink /
  vermilion), theme choice persisted in Settings.
- Only permission: `INTERNET`. No API keys or secrets in the app.

## Configuration

The API origin is set in exactly one place — `API_BASE_URL` in
`app/build.gradle.kts` (default `https://www.razy.dpdns.org/`). Override for
staging:

```bash
gradle assembleDebug -PAPI_BASE_URL=https://staging.example.com/
```

## Building

Requires JDK 17 and the Android SDK (API 34). The Gradle wrapper jar is not
committed; either open the project in Android Studio (it generates the
wrapper), run `gradle wrapper` once with a local Gradle 8.9, or let CI build
it (`.github/workflows/android.yml` installs Gradle 8.9 directly).

```bash
cd apps/android
gradle testDebugUnitTest   # unit tests
gradle assembleDebug       # installable debug APK
gradle bundleRelease       # release AAB (UNSIGNED until a keystore exists)
```

## Release signing — read before Play upload

No signing keystore exists yet, so release builds are **unsigned** and Play
Console will reject them. The owner must generate a keystore once, back it
up, and add the CI secrets described in `docs/DEPLOYMENT.md`
("Release signing"). Never commit a keystore or its passwords.

## Versioning

`versionCode` / `versionName` live in `app/build.gradle.kts`. Bump
`versionCode` by 1 for every Play upload and keep `versionName` in step
with `CHANGELOG.md`.

## Structure

```text
app/src/main/java/com/razy/portfolio/
├── MainActivity.kt          # splash + theme + nav host
├── RazyApplication.kt       # manual DI container
├── di/                      # AppContainer, ViewModel factory
├── data/
│   ├── model/               # API DTOs + domain models
│   ├── remote/              # Retrofit API interface + client
│   ├── local/               # DataStore cache/settings, bundled content
│   └── repository/          # network -> cache -> bundled logic
└── ui/
    ├── theme/               # palette + typography (mirrors web tokens)
    ├── navigation/          # routes, bottom tabs, top bar
    ├── components/          # shared loading/error/empty/offline UI
    └── home|projects|skills|services|about|contact|settings/
                             # one Screen + ViewModel per destination
```
