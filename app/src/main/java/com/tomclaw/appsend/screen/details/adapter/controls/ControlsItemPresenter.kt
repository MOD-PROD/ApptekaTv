package com.tomclaw.appsend.screen.details.adapter.controls

import com.tomclaw.appsend.util.adapter.ItemPresenter
import com.tomclaw.appsend.download.AWAIT
import com.tomclaw.appsend.download.COMPLETED
import com.tomclaw.appsend.download.ERROR
import com.tomclaw.appsend.download.IDLE
import com.tomclaw.appsend.download.STARTED
import com.tomclaw.appsend.install.InstallStatus
import com.tomclaw.appsend.screen.details.adapter.ItemListener
import com.tomclaw.appsend.util.NOT_INSTALLED

class ControlsItemPresenter(
    private val listener: ItemListener,
) : ItemPresenter<ControlsItemView, ControlsItem> {

    override fun bindView(view: ControlsItemView, item: ControlsItem, position: Int) {
        view.hideButtons()
        view.enableButtons()
        // ATV-03: TV target and app missing on the TV → a single « Installer sur la TV » button.
        // Installed on the TV: the usual Open / Remove (/ Update) buttons, acting on the TV.
        if (view.showTvInstallButton(installedOnTarget = item.installedVersionCode != NOT_INSTALLED)) {
            view.setOnInstallClickListener { listener.onInstallClick() }
            return
        }
        val isProgress = when (item.downloadState) {
            IDLE -> false
            AWAIT -> true
            STARTED -> true
            COMPLETED -> false
            ERROR -> false
            else -> true
        }
        // Installing reports progress the same way, but only the download is labelled as such.
        val isDownloading = isProgress && item.installStatus == InstallStatus.Idle
        when {
            item.installStatus == InstallStatus.Confirming -> {
                view.showContinueButton()
                view.showCancelButton()
            }

            item.installedVersionCode == NOT_INSTALLED -> {
                if (isDownloading) {
                    view.showCancelButton()
                    view.showDownloadingButton()
                } else {
                    view.showInstallButton()
                    if (isProgress) {
                        view.showCancelButton()
                        view.disableInstallButton()
                    }
                }
            }

            item.installedVersionCode < item.versionCode -> {
                if (isDownloading) {
                    view.showCancelButton()
                    view.showDownloadingButton()
                } else if (isProgress) {
                    view.showCancelButton()
                    view.showUpdateButton()
                    view.disableUpdateButton()
                } else {
                    view.showRemoveButton()
                    view.showUpdateButton()
                }
            }

            else -> {
                if (isProgress) {
                    view.showCancelButton()
                    view.disableLaunchButton()
                } else {
                    view.showRemoveButton()
                    view.showLaunchButton()
                }
            }
        }
        view.setOnInstallClickListener { listener.onInstallClick() }
        view.setOnUpdateClickListener { listener.onInstallClick() }
        view.setOnLaunchClickListener { listener.onLaunchClick(item.packageName) }
        view.setOnRemoveClickListener { listener.onRemoveClick(item.packageName) }
        view.setOnCancelClickListener { listener.onCancelClick(item.appId) }
    }

}
