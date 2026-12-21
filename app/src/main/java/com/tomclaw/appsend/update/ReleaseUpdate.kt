package com.tomclaw.appsend.update

import org.json.JSONObject
import java.net.URI

/** Shared stable release contract for the universal TV/phone APK. */
data class ReleaseUpdate(
    val versionCode: Long,
    val versionName: String,
    val url: String,
    val sha256: String,
    val size: Long,
    /** Paquet visé : celui de l'appli, ou l'autre appli (Test ↔ Beta/Stable). */
    val packageName: String = PACKAGE,
) {
    companion object {
        const val MANIFEST_URL = "https://github.com/MOD-PROD/ApptekaTv/releases/latest/download/update.json"
        private const val BASE = "https://github.com/MOD-PROD/ApptekaTv/releases"

        // Gonzo 21/12 : app.modprod.apptekatv.test pour la Test, app.modprod.apptekatv pour Beta/Stable.
        val PACKAGE: String = com.tomclaw.appsend.BuildConfig.APPLICATION_ID
        private const val TEST_SUFFIX = ".test"

        /** Paquet publié par un canal : la Test est une appli à part, Beta et Stable partagent le même. */
        fun packageFor(channel: String): String = PACKAGE.removeSuffix(TEST_SUFFIX).let {
            if (channel == "test") it + TEST_SUFFIX else it
        }
        const val APK_NAME = "apptekatv-release.apk"

        fun manifestUrl(channel: String): String = when (channel) {
            "test" -> "$BASE/download/test-latest/update.json"
            "beta" -> "$BASE/download/beta-latest/update.json"
            else -> "$BASE/latest/download/update.json"
        }

        fun parse(json: String, installedVersion: Long, channel: String = "stable"): ReleaseUpdate? =
            parse(json, installedVersion, channel, packageFor(channel), APK_NAME)

        fun parse(
            json: String,
            installedVersion: Long,
            channel: String,
            packageName: String,
            apkName: String,
        ): ReleaseUpdate? {
            val obj = JSONObject(json)
            require(obj.getString("packageName") == packageName)
            require(obj.getString("channel") == channel)
            val code = obj.getLong("versionCode")
            if (code <= installedVersion) return null
            val name = obj.getString("versionName")
            val url = obj.getString("url")
            val uri = URI(url)
            require(uri.scheme == "https" && uri.host == "github.com" &&
                uri.userInfo == null && uri.port == -1 &&
                uri.path.startsWith("/MOD-PROD/ApptekaTv/releases/download/") &&
                uri.path.endsWith("/$apkName"))
            val hash = obj.getString("sha256")
            require(hash.matches(Regex("[0-9a-fA-F]{64}")))
            val size = obj.getLong("size")
            require(size in 1L..536870912L)
            require(name.isNotBlank())
            return ReleaseUpdate(code, name, url, hash.lowercase(), size, packageName)
        }
    }
}
