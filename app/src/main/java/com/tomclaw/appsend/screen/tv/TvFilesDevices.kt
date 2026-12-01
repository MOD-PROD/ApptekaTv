package com.tomclaw.appsend.screen.tv

import android.content.Context
import com.tomclaw.appsend.screen.tvfiles.FilesBackend
import com.tomclaw.appsend.screen.tvfiles.LocalFilesBackend
import com.tomclaw.appsend.screen.tvfiles.RemoteFilesBackend
import com.tomclaw.appsend.target.DeviceKinds
import com.tomclaw.appsend.target.TvAppsClient
import com.tomclaw.appsend.target.TvReconnect
import com.tomclaw.appsend.target.TvRemoteException
import com.tomclaw.appsend.target.TvTarget
import com.tomclaw.appsend.tvlink.TvLink
import com.tomclaw.appsend.tvlink.TvLinkSender
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Gonzo 30/11 : gestionnaire de fichiers HTML de la TV sur plusieurs appareils.
 * Première ligne = cette TV (ou box) puis les appareils associés ; « Rechercher des appareils »
 * scanne le Wi-Fi (NSD) ; les fichiers passent d'un appareil à l'autre par la liaison chiffrée.
 *
 * L'appareil `""` est toujours cette TV : ses ordres restent ceux de l'explorateur local
 * (TvWebActivity.localFilesRequest), inchangés. Toutes les fonctions sont bloquantes
 * (thread d'E/S) et renvoient un JSON `ok`/`error`, jamais d'exception.
 */
internal class TvFilesDevices(context: Context, private val local: LocalFilesBackend) {
    private val app = context.applicationContext

    /** Cette TV + appareils associés, pour la ligne du haut et « Envoyer vers ». */
    fun devices(): JSONObject {
        val kind = DeviceKinds.current(app, null)
        val list = JSONArray()
        TvTarget.known(app).forEach { c ->
            list.put(
                JSONObject().put("id", c.address.tv).put("name", DeviceKinds.displayName(app, c))
                    .put("kind", DeviceKinds.current(app, c).id)
            )
        }
        return JSONObject()
            .put("local", JSONObject().put("id", "").put("name", app.getString(kind.label)).put("kind", kind.id))
            .put("devices", list)
    }

    /**
     * Appareils Appteka vus sur le Wi-Fi (cette TV exclue) ; `id` non vide = déjà associé.
     * Gonzo 01/12 : mDNS (NSD) ne trouvait rien sur la box ; en parallèle, sonde directe du
     * réseau local (/24 de la TV, port Appteka) et des adresses des appareils déjà associés.
     */
    fun scan(): JSONObject = guarded {
        val self = TvLink.localIpv4()
        val known = TvTarget.known(app)
        val probed = java.util.concurrent.ConcurrentHashMap<String, Pair<Int, JSONObject>>()
        val pool = java.util.concurrent.Executors.newFixedThreadPool(PROBE_THREADS)
        try {
            val targets = linkedSetOf<Pair<String, Int>>()
            known.forEach { targets += it.address.host to it.address.port }
            self?.substringBeforeLast('.')?.let { prefix -> (1..254).forEach { targets += "$prefix.$it" to TvLink.DEFAULT_PORT } }
            targets.filter { it.first != self }.forEach { (host, port) ->
                pool.execute { TvLink.probe(host, port)?.let { probed[host] = port to it } }
            }
            pool.shutdown()
            val nsd = runCatching { TvReconnect.discoverNearby(app) }.getOrDefault(emptyList())
            pool.awaitTermination(PROBE_WAIT_S, java.util.concurrent.TimeUnit.SECONDS)
            val found = JSONArray()
            val seen = mutableSetOf<String>()
            fun add(name: String, host: String, port: Int, tv: String) {
                if (host == self || !seen.add(host)) return
                val match = known.firstOrNull { (tv.isNotEmpty() && it.address.tv == tv) || (it.address.host == host && it.address.port == port) }
                found.put(JSONObject().put("name", name).put("host", host).put("port", port).put("id", match?.address?.tv ?: ""))
            }
            nsd.forEach { d -> add(d.name, d.host, d.port, probed[d.host]?.second?.optString("tv").orEmpty()) }
            probed.forEach { (host, value) -> add(value.second.optString("name").ifBlank { host }, host, value.first, value.second.optString("tv")) }
            JSONObject().put("ok", true).put("found", found).put("self", self ?: "")
        } finally {
            pool.shutdownNow()
        }
    }

    /** Appareil associé tout juste par « Rechercher des appareils » : on demande son type (TV, téléphone…). */
    fun adopt(connection: TvLinkSender.Connection): JSONObject {
        TvTarget.remember(app, connection)
        runCatching {
            val hello = TvLink.request(connection.address, JSONObject().put("type", "hello"))
            DeviceKinds.remember(app, connection, hello.optString("kind"))
        }
        return JSONObject().put("ok", true).put("id", connection.address.tv)
            .put("name", DeviceKinds.displayName(app, connection))
            .put("kind", DeviceKinds.current(app, connection).id)
    }

    fun client(id: String): TvAppsClient? =
        TvTarget.known(app).firstOrNull { it.address.tv == id }?.let { TvAppsClient(app, it) }

    private fun backend(id: String): FilesBackend =
        if (id.isEmpty()) local else RemoteFilesBackend(client(id) ?: throw TvRemoteException("no_associated_device"))

    /** Ordres de l'explorateur sur un appareil associé (mêmes réponses que pour cette TV). */
    fun remote(device: String, req: JSONObject): JSONObject = guarded {
        val b = backend(device)
        val path = req.optString("path")
        val paths = req.optJSONArray("paths").strings()
        when (val op = req.getString("op")) {
            "access" -> b.access()
            "list" -> b.list(path, req.optBoolean("hidden"))
            "copy" -> b.copy(paths, path)
            "move" -> b.move(paths, path)
            "delete" -> b.delete(paths)
            "mkdir" -> b.mkdir(path, req.getString("name"))
            "rename" -> b.rename(path, req.getString("name"))
            // Installation SUR l'appareil distant (il affiche la confirmation Android).
            "install" -> b.install(path)
            else -> throw IllegalArgumentException("unsupported_operation:$op")
        }
    }

    /**
     * Copier/Couper puis Coller sur un autre appareil : [paths] de [from] vers le dossier [destDir]
     * de [to]. Fichiers seulement (un dossier est signalé dans `failedPaths`). Couper = copie
     * réussie puis suppression de l'original.
     */
    fun transfer(from: String, to: String, paths: List<String>, sizes: List<Long>, destDir: String, move: Boolean): JSONObject = guarded {
        require(from != to)
        val failed = JSONArray()
        var done = 0
        var lastError = ""
        paths.forEachIndexed { i, path ->
            val outcome = runCatching { copyOne(from, to, path, sizes.getOrElse(i) { 0L }, destDir) }
            if (outcome.isSuccess && move) {
                runCatching { backend(from).delete(listOf(path)) }.onFailure { lastError = code(it) }
            }
            if (outcome.isSuccess) done++ else {
                failed.put(path)
                lastError = code(outcome.exceptionOrNull()!!)
            }
        }
        if (failed.length() == 0) JSONObject().put("ok", true).put("count", done)
        else JSONObject().put("ok", false).put("error", lastError).put("failedPaths", failed).put("count", done)
    }

    /** « Envoyer vers » : le fichier va dans le premier stockage inscriptible de [to]. */
    fun send(from: String, to: String, path: String, size: Long): JSONObject = guarded {
        require(from != to)
        val roots = backend(to).access().optJSONArray("roots") ?: throw TvRemoteException("remote_storage")
        val root = (0 until roots.length()).map { roots.getJSONObject(it) }
            .firstOrNull { it.optBoolean("writable") } ?: throw TvRemoteException("remote_storage")
        val name = copyOne(from, to, path, size, root.getString("path"))
        JSONObject().put("ok", true).put("sentTo", deviceName(to)).put("name", name)
    }

    fun deviceName(id: String): String =
        if (id.isEmpty()) app.getString(DeviceKinds.current(app, null).label)
        else TvTarget.known(app).firstOrNull { it.address.tv == id }?.let { DeviceKinds.displayName(app, it) } ?: id

    private fun copyOne(from: String, to: String, path: String, size: Long, destDir: String): String {
        val name = path.trimEnd('/').substringAfterLast('/')
        return when {
            from.isEmpty() -> {
                val file = local.file(path)
                if (!file.isFile) throw TvRemoteException("dir_transfer")
                val target = client(to) ?: throw TvRemoteException("no_associated_device")
                file.inputStream().use { target.fsPush(destDir, file.name, it, file.length()) { _, _ -> } }
            }
            to.isEmpty() -> {
                val source = client(from) ?: throw TvRemoteException("no_associated_device")
                local.receive(destDir, name, size) { sink -> source.fsPull(path, sink) { _, _ -> } }
            }
            else -> {
                // Appareil → appareil : via un fichier temporaire de la TV.
                val source = client(from) ?: throw TvRemoteException("no_associated_device")
                val target = client(to) ?: throw TvRemoteException("no_associated_device")
                val temp = File.createTempFile("relay", ".part", app.cacheDir)
                try {
                    temp.outputStream().use { source.fsPull(path, it) { _, _ -> } }
                    temp.inputStream().use { target.fsPush(destDir, name, it, temp.length()) { _, _ -> } }
                } finally {
                    temp.delete()
                }
            }
        }
    }

    private fun JSONArray?.strings(): List<String> =
        if (this == null) emptyList() else (0 until length()).map { getString(it) }

    private fun code(e: Throwable): String = when (e) {
        is TvRemoteException -> e.code
        is java.net.SocketTimeoutException, is java.net.ConnectException,
        is java.net.NoRouteToHostException, is javax.net.ssl.SSLException -> "unreachable"
        is java.io.IOException -> "unreachable"
        else -> e.message?.takeIf { it.matches(Regex("[a-z_]{1,32}")) } ?: "files_error"
    }

    private companion object {
        const val PROBE_THREADS = 48
        const val PROBE_WAIT_S = 6L
    }

    private inline fun guarded(block: () -> JSONObject): JSONObject =
        try {
            block()
        } catch (e: Throwable) {
            JSONObject().put("ok", false).put("error", code(e))
        }
}
