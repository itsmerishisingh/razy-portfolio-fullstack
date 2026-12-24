package com.razy.portfolio

import com.razy.portfolio.data.local.BundledContent
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Guards the bundled fallback against drifting from the real web seed data. */
class BundledContentTest {

    private val content = BundledContent.content

    @Test
    fun `profile is the real owner data`() {
        assertEquals("Rishi Singh", content.profile.name)
        assertEquals("RAZY", content.profile.brand)
        assertEquals("Ranchi, Jharkhand, India", content.profile.location)
        assertEquals("officialrishiistudios@gmail.com", content.profile.email)
    }

    @Test
    fun `pricing matches the published tiers`() {
        assertEquals(
            listOf("₹5,999", "₹12,999", "₹25,000+"),
            content.services.map { it.priceLabel }
        )
    }

    @Test
    fun `projects are present with unique slugs and featured items`() {
        assertTrue(content.projects.size >= 20)
        assertEquals(
            content.projects.size,
            content.projects.map { it.slug }.distinct().size
        )
        assertTrue(content.projects.any { it.featured })
        assertTrue(content.projects.any { it.slug == "jac-result-update" })
    }

    @Test
    fun `no WhatsApp number or secret-like content is bundled`() {
        val allText = content.toString()
        assertTrue(!allText.contains("wa.me"))
        assertTrue(!allText.contains("service_role", ignoreCase = true))
    }
}
