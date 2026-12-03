package com.tomclaw.appsend.screen.tv

import com.tomclaw.appsend.dto.AppEntity
import org.junit.Assert.assertEquals
import org.junit.Test

class TvPackageDedupTest {

    private fun app(id: String, pkg: String, code: Int, time: Long = 0) = AppEntity(
        appId = id, packageName = pkg, icon = null, title = pkg, verName = "$code",
        verCode = code, time = time, size = 0, rating = 0f, downloads = 0, status = 0,
        category = null, exclusive = false, sourceUrl = null, abi = null,
    )

    @Test
    fun keepsOneTilePerPackageWithLatestVersion() {
        val list = listOf(
            app("a1", "com.a", 1),
            app("b1", "com.b", 5),
            app("a3", "com.a", 3),
            app("a2", "com.a", 2),
        )
        val result = list.latestPerPackage()
        assertEquals(listOf("a3", "b1"), result.map { it.appId })
    }

    @Test
    fun sameVersionCodeKeepsMostRecentUpload() {
        val list = listOf(app("old", "com.a", 7, time = 10), app("new", "com.a", 7, time = 20))
        assertEquals(listOf("new"), list.latestPerPackage().map { it.appId })
    }
}
