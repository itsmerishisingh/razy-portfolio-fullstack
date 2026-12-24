package com.razy.portfolio.data.model

/** Response envelope used by every /api/v1 endpoint: { ok, data, error }. */
data class Envelope<T>(
    val ok: Boolean = false,
    val data: T? = null,
    val error: String? = null
)

data class Social(
    val label: String = "",
    val handle: String = "",
    val url: String = ""
)

data class Brand(
    val name: String = "",
    val note: String = ""
)

data class TimelineEntry(
    val title: String = "",
    val period: String = "",
    val detail: String = ""
)

data class Profile(
    val name: String = "",
    val brand: String = "",
    val studio: String = "",
    val role: String = "",
    val location: String = "",
    val availability: String = "",
    val since: String = "",
    val email: String = "",
    val summary: String = "",
    val socials: List<Social> = emptyList(),
    val brands: List<Brand> = emptyList(),
    val education: List<TimelineEntry> = emptyList(),
    val experience: List<TimelineEntry> = emptyList(),
    val milestones: List<String> = emptyList()
)

data class Service(
    val slug: String = "",
    val name: String = "",
    val price: Int = 0,
    val priceLabel: String = "",
    val note: String = "",
    val includes: List<String> = emptyList()
)

data class Project(
    val slug: String = "",
    val title: String = "",
    val category: String = "",
    val description: String = "",
    val liveUrl: String? = null,
    val featured: Boolean = false
)

data class SkillGroup(
    val name: String = "",
    val skills: List<String> = emptyList()
)

/** GET /api/v1/profile */
data class ProfileResponse(
    val profile: Profile = Profile(),
    val services: List<Service> = emptyList()
)

/** GET /api/v1/projects */
data class ProjectsResponse(
    val items: List<Project> = emptyList(),
    val source: String? = null
)

/** GET /api/v1/skills */
data class SkillsResponse(
    val items: List<SkillGroup> = emptyList()
)

/** POST /api/v1/contact request body. `website` is the server honeypot: always empty. */
data class ContactRequest(
    val name: String,
    val email: String,
    val subject: String,
    val message: String,
    val website: String = ""
)

/** POST /api/v1/contact success body (HTTP 201). */
data class ContactResponse(
    val id: String? = null,
    val received: Boolean = false
)

/** Everything the UI renders, regardless of where it came from. */
data class PortfolioContent(
    val profile: Profile,
    val services: List<Service>,
    val projects: List<Project>,
    val skillGroups: List<SkillGroup>
)

/** Where the content on screen actually came from. Shown honestly in the UI. */
enum class ContentSource {
    /** Fresh from the live /api/v1 API. */
    NETWORK,

    /** Last successful API response, stored on this device. */
    CACHE,

    /** Real content bundled with the app; API unreachable / not live yet. */
    BUNDLED
}

data class ContentResult(
    val content: PortfolioContent,
    val source: ContentSource
)

/** Outcome of a contact submission; never fakes success. */
sealed interface ContactResult {
    data object Success : ContactResult
    data class Failure(val message: String, val httpCode: Int? = null) : ContactResult
}
