package com.razy.portfolio.data.local

import com.razy.portfolio.data.model.Brand
import com.razy.portfolio.data.model.PortfolioContent
import com.razy.portfolio.data.model.Profile
import com.razy.portfolio.data.model.Project
import com.razy.portfolio.data.model.Service
import com.razy.portfolio.data.model.SkillGroup
import com.razy.portfolio.data.model.Social
import com.razy.portfolio.data.model.TimelineEntry

/**
 * Real portfolio content bundled with the app, mirroring the web seed data
 * under apps/web/src/lib/data. Shown only when the live API is unreachable (for
 * example before the domain is live), always with an offline notice.
 * Keep in step with the web seed when content changes.
 */
object BundledContent {

    val content: PortfolioContent = PortfolioContent(
        profile = Profile(
            name = "Rishi Singh",
            brand = "RAZY",
            studio = "RISHII STUDIOS",
            role = "Full Stack Developer | Product & Brand Designer",
            location = "Ranchi, Jharkhand, India",
            availability = "Remote worldwide",
            since = "Freelance / founder since 2025",
            email = "officialrishiistudios@gmail.com",
            summary = "I build websites, web apps, Android apps and brand identities " +
                "for businesses that want a clear offer, fast pages and a direct way " +
                "for customers to enquire.",
            socials = listOf(
                Social("Instagram", "@razyofficiall", "https://instagram.com/razyofficiall"),
                Social("GitHub", "itsmerishisingh", "https://github.com/itsmerishisingh"),
                Social("LinkedIn", "rishi-singh-ray", "https://www.linkedin.com/in/rishi-singh-ray")
            ),
            brands = listOf(
                Brand("RAZY", "Main freelance brand — websites, apps and design."),
                Brand("RISHII STUDIOS", "Studio name behind the work."),
                Brand("EVIL MIND PRODUCTION", "Parent brand. Tagline: MINDS CREATE WORLDS."),
                Brand("EVILOCA", "Separate freelance identity."),
                Brand("SNIPORA", "Clipping channel — Business • More • Money.")
            ),
            education = listOf(
                TimelineEntry(
                    "Class 12 Arts (JAC) — appearing", "Exam 2027",
                    "Subjects: English Core, Hindi Elective, History, Geography, Economics."
                ),
                TimelineEntry(
                    "Class 10 (JAC) — completed", "2025",
                    "Completed secondary education."
                )
            ),
            experience = listOf(
                TimelineEntry(
                    "Founder & Full Stack Developer — RAZY (RISHII STUDIOS)",
                    "2025 – Present",
                    "Ranchi / Remote worldwide. Websites, web apps, Android apps, " +
                        "UI/UX and branding for clients and own products."
                )
            ),
            milestones = listOf(
                "17+ projects built (own count) across websites, apps, games, chatbots and dashboards.",
                "Live production websites, including razy.isroot.in and client sites.",
                "Daily GitHub projects with releases."
            )
        ),
        services = listOf(
            Service(
                slug = "single-page-website", name = "Single-page website",
                price = 5999, priceLabel = "₹5,999",
                note = "One premium, mobile-first page with your offer, proof and a direct enquiry button. Basic SEO included.",
                includes = listOf(
                    "1 page, mobile-first design", "WhatsApp / enquiry button",
                    "Basic SEO setup", "Fast, responsive layout"
                )
            ),
            Service(
                slug = "website-admin", name = "Website with admin panel",
                price = 12999, priceLabel = "₹12,999",
                note = "A multi-section website you can update yourself — content, projects, prices and enquiries from one panel.",
                includes = listOf(
                    "Website + admin panel", "Edit content without code",
                    "Enquiry / lead inbox", "Basic SEO setup"
                )
            ),
            Service(
                slug = "full-stack-saas", name = "Full-stack SaaS A-to-Z",
                price = 25000, priceLabel = "₹25,000+",
                note = "Complete product: frontend, backend, database, auth, admin and deployment. Scope confirmed first.",
                includes = listOf(
                    "Frontend + backend + database", "Login and user roles",
                    "Admin dashboard", "Deployment and handover"
                )
            )
        ),
        projects = listOf(
        Project(slug = "jac-result-update", title = "JAC Result Update", category = "Client Project", description = "Student result-update website for JAC board students.", liveUrl = "https://jacresultupdate.vercel.app", featured = true),
        Project(slug = "rishi-os", title = "RISHI.OS", category = "Client Portfolio", description = "Client portfolio website (built for a client).", liveUrl = "https://rishisingh.indevs.in", featured = true),
        Project(slug = "razy-website", title = "RAZY Website", category = "Brand Website", description = "Official RAZY website with services, pricing and legal pages.", liveUrl = "https://razy.isroot.in", featured = true),
        Project(slug = "bark-and-brew-demo", title = "Bark and Brew Dogs Cafe", category = "Client Demo", description = "Cafe demo website with menu, gallery and booking flow. Menu and prices are samples.", liveUrl = "https://bark-and-brew-demo.pages.dev", featured = true),
        Project(slug = "evil-mind-production", title = "EVIL MIND PRODUCTION", category = "Brand Website", description = "Parent brand website in premium black and gold.", liveUrl = "https://evil-mind-production.pages.dev", featured = true),
        Project(slug = "razy-anime-web", title = "RAZY Anime Web", category = "Web App", description = "Anime discovery website — trending, top, seasonal, search and watchlist. Legal data only.", liveUrl = "https://razy-anime.pages.dev", featured = true),
        Project(slug = "hair-studio-demo", title = "Hair Studio Demo", category = "Demo Website", description = "Luxury salon demo website with services and booking flow.", liveUrl = "https://hair-studio-demo-2hs.pages.dev", featured = false),
        Project(slug = "razy-chat", title = "RAZY CHAT", category = "Chat App", description = "Chat application built under the RAZY brand.", liveUrl = null, featured = false),
        Project(slug = "chat-bit", title = "CHAT BIT", category = "Chat App", description = "Chat app project.", liveUrl = null, featured = false),
        Project(slug = "razy-arrow-puzzle", title = "RAZY Arrow Puzzle", category = "Game", description = "Puzzle game project.", liveUrl = null, featured = false),
        Project(slug = "safe-me", title = "SAFE ME", category = "Mobile App", description = "Safety-focused app project.", liveUrl = null, featured = false),
        Project(slug = "idialer", title = "iDialer / DIALERy", category = "Android App", description = "Android dialer app built with Kotlin.", liveUrl = null, featured = false),
        Project(slug = "evil-privet", title = "evil: privet &", category = "Mobile App", description = "Private app project under the Evil brand.", liveUrl = null, featured = false),
        Project(slug = "razy-ott", title = "RAZY OTT", category = "Platform", description = "OTT / streaming-style platform project.", liveUrl = null, featured = false),
        Project(slug = "raymovies", title = "RayMovies", category = "Platform", description = "Movies platform project.", liveUrl = null, featured = false),
        Project(slug = "prime-store", title = "PRIME STORE", category = "E-commerce", description = "E-commerce store project.", liveUrl = null, featured = false),
        Project(slug = "prime-apk", title = "PRIME APK", category = "Android App", description = "Android app project.", liveUrl = null, featured = false),
        Project(slug = "playix", title = "PLAYIX", category = "Platform", description = "Featured project on GitHub.", liveUrl = null, featured = false),
        Project(slug = "razy-api-demo", title = "RAZY API Demo App", category = "Web App", description = "Live weather app with city search, hourly and 7-day forecast.", liveUrl = null, featured = false),
        Project(slug = "automation-system", title = "Automation System", category = "Dashboard", description = "Dashboard to manage automations with ON/OFF control.", liveUrl = null, featured = false),
        Project(slug = "whatsapp-chatbot-simulator", title = "WhatsApp Automation Chat Bot", category = "Chatbot", description = "Chatbot simulator with ready reply rules for business enquiries. Simulator only — not connected to a live number.", liveUrl = null, featured = false),
        Project(slug = "razy-website-chatbot", title = "RAZY Website Chatbot", category = "Chatbot", description = "Website chatbot demo with Hinglish and English answers and lead capture.", liveUrl = null, featured = false),
        Project(slug = "avatar-coaching-demo", title = "Avatar Coaching Demo", category = "Demo Website", description = "Coaching institute demo with courses, batches and admission form.", liveUrl = null, featured = false),
        Project(slug = "raunaq-saree-demo", title = "RAUNAQ Saree Brand Demo", category = "Demo Website", description = "Premium saree brand demo website.", liveUrl = null, featured = false),
        Project(slug = "razy-music-search", title = "RAZY Music Search", category = "Web App", description = "Music search and player demo apps.", liveUrl = null, featured = false),
        Project(slug = "razy-admin-panel", title = "RAZY Admin Panel", category = "Dashboard", description = "Private admin panel — lead pipeline, projects, services and pricing control.", liveUrl = null, featured = false),
        Project(slug = "razy-app-store", title = "RAZY App Store", category = "Platform", description = "App store platform with User, Developer and Admin panels.", liveUrl = null, featured = false),
        Project(slug = "notes-application", title = "Notes Application", category = "Web App", description = "Notes app with tags, pin, search, checklist and archive.", liveUrl = null, featured = false),
        ),
        skillGroups = listOf(
            SkillGroup("Frontend", listOf("HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular", "Tailwind CSS", "Bootstrap", "GSAP", "Three.js")),
            SkillGroup("Backend", listOf("Node.js", "Express", "Python", "Django", "PHP", "Laravel", "Java", "REST API")),
            SkillGroup("Mobile", listOf("Android/Kotlin", "Flutter", "React Native")),
            SkillGroup("Database & Cloud", listOf("Firebase", "Supabase", "MongoDB", "MySQL", "PostgreSQL", "SQLite", "Vercel", "Netlify", "Docker")),
            SkillGroup("CMS & Commerce", listOf("WordPress", "Shopify")),
            SkillGroup("Design", listOf("Figma", "Canva", "Photoshop", "Illustrator", "UI/UX Design", "Logo Design", "Branding")),
            SkillGroup("Video & Marketing", listOf("Video Editing", "CapCut", "Premiere Pro", "SEO", "Social Media", "AI Tools")),
            SkillGroup("Tools", listOf("Git/GitHub", "VS Code", "Android Studio", "Postman"))
        )
    )
}
