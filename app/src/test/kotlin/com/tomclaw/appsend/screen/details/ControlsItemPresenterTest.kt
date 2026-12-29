package com.tomclaw.appsend.screen.details

import com.tomclaw.appsend.download.AWAIT
import com.tomclaw.appsend.download.COMPLETED
import com.tomclaw.appsend.download.ERROR
import com.tomclaw.appsend.download.IDLE
import com.tomclaw.appsend.download.STARTED
import com.tomclaw.appsend.install.InstallStatus
import com.tomclaw.appsend.screen.details.adapter.ItemListener
import com.tomclaw.appsend.screen.details.adapter.controls.ControlsItem
import com.tomclaw.appsend.screen.details.adapter.controls.ControlsItemPresenter
import com.tomclaw.appsend.screen.details.adapter.controls.ControlsItemView
import com.tomclaw.appsend.util.NOT_INSTALLED
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.lang.reflect.Proxy

class ControlsItemPresenterTest {

    @Test
    fun `pending confirmation offers an enabled action and cancellation`() {
        val calls = mutableListOf<String>()
        val view = recorder<ControlsItemView>(calls)
        val presenter = ControlsItemPresenter(recorder<ItemListener>(mutableListOf()))

        presenter.bindView(view, item(InstallStatus.Confirming), 0)

        assertTrue("showContinueButton" in calls)
        assertTrue("showCancelButton" in calls)
        assertFalse("disableInstallButton" in calls)

        calls.clear()
        presenter.bindView(view, item(InstallStatus.Idle), 0)

        assertTrue("showInstallButton" in calls)
        assertFalse("showContinueButton" in calls)
    }

    @Test
    fun `download replaces the install and update buttons until it completes`() {
        val calls = mutableListOf<String>()
        val view = recorder<ControlsItemView>(calls)
        val presenter = ControlsItemPresenter(recorder<ItemListener>(mutableListOf()))

        // Install, then update of an older version.
        for (installed in listOf(NOT_INSTALLED, 0)) {
            for (state in listOf(AWAIT, STARTED, 0, 42, 100)) {
                calls.clear()
                presenter.bindView(view, item(InstallStatus.Idle, state, installed), 0)
                assertTrue("showDownloadingButton" in calls)
                assertTrue("showCancelButton" in calls)
                assertFalse("showInstallButton" in calls)
                assertFalse("showUpdateButton" in calls)
            }
            for (state in listOf(IDLE, COMPLETED, ERROR)) {
                calls.clear()
                presenter.bindView(view, item(InstallStatus.Idle, state, installed), 0)
                assertFalse("showDownloadingButton" in calls)
            }
            calls.clear()
            presenter.bindView(view, item(InstallStatus.Writing(42), 42, installed), 0)
            assertFalse("showDownloadingButton" in calls)
        }
    }

    private fun item(
        status: InstallStatus,
        downloadState: Int = COMPLETED,
        installedVersionCode: Int = NOT_INSTALLED,
    ) = ControlsItem(
        id = 1,
        appId = "app",
        packageName = "app",
        versionCode = 1,
        sdkVersion = 23,
        androidVersion = "6.0",
        size = 1,
        link = "",
        expiresIn = 60,
        installedVersionCode = installedVersionCode,
        downloadState = downloadState,
        installStatus = status,
    )

    private inline fun <reified T : Any> recorder(calls: MutableList<String>): T = requireNotNull(
        T::class.java.cast(
            Proxy.newProxyInstance(T::class.java.classLoader, arrayOf(T::class.java)) { _, method, _ ->
                calls += method.name
                // ATV : showTvInstallButton renvoie un Boolean (pas de TV choisie ici → false).
                if (method.returnType == java.lang.Boolean.TYPE) false else null
            }
        )
    )
}
