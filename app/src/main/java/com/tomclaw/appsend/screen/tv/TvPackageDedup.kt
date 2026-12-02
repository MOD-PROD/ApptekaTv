package com.tomclaw.appsend.screen.tv

import com.tomclaw.appsend.dto.AppEntity

/**
 * Une seule tuile par nom de package (Gonzo 02/12 : les stores affichaient chaque version
 * d'une appli séparément, d'où des doublons). Pour un même package, on garde la version la
 * plus récente : plus grand ver_code, puis date d'envoi la plus récente. La tuile garde la
 * place de la première apparition du package, l'ordre de la liste ne change donc pas.
 */
fun List<AppEntity>.latestPerPackage(): List<AppEntity> {
    val best = LinkedHashMap<String, AppEntity>()
    for (app in this) {
        val key = app.packageName.ifBlank { app.appId }
        val current = best[key]
        if (current == null || isNewer(app, current)) best[key] = app
    }
    return best.values.toList()
}

private fun isNewer(candidate: AppEntity, current: AppEntity): Boolean = when {
    candidate.verCode != current.verCode -> candidate.verCode > current.verCode
    else -> candidate.time > current.time
}
