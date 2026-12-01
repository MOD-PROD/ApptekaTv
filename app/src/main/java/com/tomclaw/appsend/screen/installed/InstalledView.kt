package com.tomclaw.appsend.screen.installed

import android.annotation.SuppressLint
import android.view.MenuItem
import android.view.View
import android.widget.TextView
import android.widget.ViewFlipper
import androidx.appcompat.widget.SearchView
import androidx.appcompat.widget.Toolbar
import androidx.recyclerview.widget.DefaultItemAnimator
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import com.tomclaw.appsend.util.adapter.SimpleRecyclerAdapter
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.snackbar.Snackbar
import com.jakewharton.rxrelay3.PublishRelay
import com.tomclaw.appsend.R
import com.tomclaw.appsend.screen.installed.adapter.app.AppItem
import com.tomclaw.appsend.screen.installed.adapter.app.isUpdateBusy
import com.tomclaw.appsend.util.isTvDevice
import com.tomclaw.appsend.util.applyBottomInsets
import com.tomclaw.appsend.util.ActionItem
import com.tomclaw.appsend.util.ActionsAdapter
import com.tomclaw.appsend.util.clicks
import com.tomclaw.appsend.util.hideWithAlphaAnimation
import com.tomclaw.appsend.util.showWithAlphaAnimation
import io.reactivex.rxjava3.core.Observable


interface InstalledView {

    fun showProgress()

    fun showContent()

    fun contentUpdated()

    fun contentUpdated(position: Int)

    fun showPlaceholder()

    fun showError()

    fun showExtractSuccess()

    fun showExtractError()

    fun showItemDialog(item: AppItem)

    /** ATV : « Send to <appareil> » remplace « Share APK via apps » quand un appareil associé est connu. */
    fun setSendTarget(name: String?)

    /** ATV (mode 📺) : titre = TV associée, sous-titre = mémoire de la TV. */
    fun setRemoteTitle(title: String, subtitle: String?)

    fun showOtherEditionDialog(item: AppItem, version: String)

    fun showSnackbar(text: String)

    fun stopPullRefreshing()

    fun isPullRefreshing(): Boolean

    fun navigationClicks(): Observable<Unit>

    fun itemMenuClicks(): Observable<Pair<Int, AppItem>>

    fun searchTextChanged(): Observable<String>

    fun retryClicks(): Observable<Unit>

    fun refreshClicks(): Observable<Unit>

}

class InstalledViewImpl(
    private val view: View,
    private val preferences: InstalledPreferencesProvider,
    private val adapter: SimpleRecyclerAdapter
) : InstalledView {

    private val context = view.context
    private val toolbar: Toolbar = view.findViewById(R.id.toolbar)
    private val refresher: SwipeRefreshLayout = view.findViewById(R.id.swipe_refresh)
    private val flipper: ViewFlipper = view.findViewById(R.id.view_flipper)
    private val recycler: RecyclerView = view.findViewById(R.id.recycler)
    private val overlayProgress: View = view.findViewById(R.id.overlay_progress)
    private val error: TextView = view.findViewById(R.id.error_text)
    private val retryButton: View = view.findViewById(R.id.button_retry)

    private val navigationRelay = PublishRelay.create<Unit>()
    private val itemMenuRelay = PublishRelay.create<Pair<Int, AppItem>>()
    private val searchTextRelay = PublishRelay.create<String>()
    private val retryRelay = PublishRelay.create<Unit>()
    private val refreshRelay = PublishRelay.create<Unit>()
    private var sendTarget: String? = null

    init {
        toolbar.setTitle(R.string.nav_installed)
        toolbar.inflateMenu(R.menu.installed_menu)
        toolbar.setNavigationOnClickListener { navigationRelay.accept(Unit) }
        val searchItem: MenuItem = toolbar.menu.findItem(R.id.menu_search)
        val searchView: SearchView = searchItem.actionView as SearchView
        searchView.setOnQueryTextListener(object : SearchView.OnQueryTextListener {
            override fun onQueryTextSubmit(query: String): Boolean {
                searchTextRelay.accept(query)
                return true
            }

            override fun onQueryTextChange(newText: String): Boolean {
                searchTextRelay.accept(newText)
                return true
            }
        })

        val orientation = RecyclerView.VERTICAL
        val layoutManager = LinearLayoutManager(view.context, orientation, false)
        adapter.setHasStableIds(true)
        recycler.adapter = adapter
        recycler.layoutManager = layoutManager
        recycler.itemAnimator = DefaultItemAnimator()
        recycler.itemAnimator?.changeDuration = DURATION_MEDIUM

        if (context.isTvDevice()) setupTvOptions()

        refresher.setOnRefreshListener { refreshRelay.accept(Unit) }

        retryButton.clicks(retryRelay)

        // Insets: the list keeps its last row clear of the
        // navigation bar while still scrolling underneath it.
        recycler.applyBottomInsets()
    }


    private fun setupTvOptions() {
        val prefs = context.getSharedPreferences(context.packageName + "_preferences", android.content.Context.MODE_PRIVATE)
        val bar = android.widget.LinearLayout(context).apply {
            orientation = android.widget.LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
        }
        val user = android.widget.CheckBox(context).apply {
            text = context.getString(R.string.installed_filter_user)
            isChecked = prefs.getBoolean("pref_installed_user", true)
        }
        val system = android.widget.CheckBox(context).apply {
            text = context.getString(R.string.installed_filter_system)
            isChecked = prefs.getBoolean(SHOW_SYSTEM_APPS_PREF_KEY, false)
        }
        if (!user.isChecked && !system.isChecked) user.isChecked = true
        fun saveFilters() {
            prefs.edit().putBoolean("pref_installed_user", user.isChecked)
                .putBoolean(SHOW_SYSTEM_APPS_PREF_KEY, system.isChecked).apply()
            refreshRelay.accept(Unit)
        }
        user.setOnCheckedChangeListener { _, checked ->
            if (!checked && !system.isChecked) user.isChecked = true else saveFilters()
        }
        system.setOnCheckedChangeListener { _, checked ->
            if (!checked && !user.isChecked) system.isChecked = true else saveFilters()
        }
        bar.addView(user)
        bar.addView(system)
        val keys = arrayOf(SORT_ORDER_ASCENDING, SORT_ORDER_DESCENDING, SORT_ORDER_INSTALL_TIME, SORT_ORDER_UPDATE_TIME, SORT_ORDER_APP_SIZE)
        val labels = arrayOf(R.string.sort_order_ascending, R.string.sort_order_descending, R.string.sort_order_install_time, R.string.sort_order_update_time, R.string.sort_order_app_size).map { context.getString(it) }.toTypedArray()
        val sort = android.widget.Button(context)
        fun sortLabel() {
            sort.text = labels[keys.indexOf(prefs.getString(SORT_ORDER_PREF_KEY, SORT_ORDER_ASCENDING)).coerceAtLeast(0)]
        }
        sortLabel()
        sort.setOnClickListener {
            androidx.appcompat.app.AlertDialog.Builder(context).setTitle(R.string.installed_sort)
                .setItems(labels) { _, index ->
                    prefs.edit().putString(SORT_ORDER_PREF_KEY, keys[index]).apply()
                    sortLabel()
                    refreshRelay.accept(Unit)
                }.show()
        }
        bar.addView(sort)
        val modes = arrayOf(R.string.installed_display_mosaic, R.string.installed_display_compact, R.string.installed_display_list, R.string.installed_display_details).map { context.getString(it) }.toTypedArray()
        val mode = android.widget.Button(context)
        fun applyMode(index: Int) {
            mode.text = modes[index]
            recycler.layoutManager = when (index) {
                0 -> androidx.recyclerview.widget.GridLayoutManager(context, 3)
                1 -> androidx.recyclerview.widget.GridLayoutManager(context, 5)
                else -> LinearLayoutManager(context)
            }
        }
        applyMode(prefs.getInt("pref_installed_display", 2).coerceIn(0, 3))
        mode.setOnClickListener {
            androidx.appcompat.app.AlertDialog.Builder(context).setTitle(R.string.installed_display)
                .setItems(modes) { _, index ->
                    prefs.edit().putInt("pref_installed_display", index).apply()
                    applyMode(index)
                }.show()
        }
        bar.addView(mode)
        toolbar.addView(bar, Toolbar.LayoutParams(android.view.ViewGroup.LayoutParams.WRAP_CONTENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT))
    }

    override fun showProgress() {
        refresher.isEnabled = false
        flipper.displayedChild = 0
        overlayProgress.showWithAlphaAnimation(animateFully = true)
    }

    override fun showContent() {
        refresher.isEnabled = true
        flipper.displayedChild = 0
        overlayProgress.hideWithAlphaAnimation(animateFully = false)
    }

    override fun showPlaceholder() {
        refresher.isRefreshing = false
        refresher.isEnabled = true
        flipper.displayedChild = 1
    }

    override fun showError() {
        refresher.isEnabled = true
        flipper.displayedChild = 2

        error.setText(R.string.load_files_error)
    }

    override fun showExtractSuccess() {
        showSnackbar(context.resources.getString(R.string.app_extract_success))
    }

    override fun showExtractError() {
        showSnackbar(context.resources.getString(R.string.app_extract_failed))
    }

    override fun showItemDialog(item: AppItem) {
        val bottomSheetDialog = BottomSheetDialog(context)
        val sheetView = View.inflate(context, R.layout.bottom_sheet_actions, null)
        val actionsRecycler: RecyclerView = sheetView.findViewById(R.id.actions_recycler)

        val otherEdition = ActionItem(
            MENU_OTHER_EDITION,
            context.getString(R.string.other_edition_hint),
            R.drawable.ic_info
        ).takeIf { item.otherEdition != null }
        val actions = listOfNotNull(
            ActionItem(MENU_UPDATE, context.getString(R.string.update), R.drawable.ic_system_update)
                .takeIf { context.isTvDevice() && item.update != null && !item.updateState.isUpdateBusy() },
            otherEdition,
            ActionItem(MENU_RUN, context.getString(R.string.run_app), R.drawable.ic_run),
            // TV / box : « Partager » reste toujours présent ; l'envoi à l'appareil associé est une action en plus.
            // Téléphone : inchangé (« Send to <TV> » remplace le partage quand une TV est connue).
            if (context.isTvDevice()) ActionItem(MENU_SHARE, context.getString(R.string.share_apk), R.drawable.ic_share)
            else sendTarget?.let { ActionItem(MENU_SHARE, context.getString(R.string.tv_send_to, it), R.drawable.ic_share) }
                ?: ActionItem(MENU_SHARE, context.getString(R.string.share_apk), R.drawable.ic_share),
            sendTarget?.takeIf { context.isTvDevice() }
                ?.let { ActionItem(MENU_SEND_TO, context.getString(R.string.tv_send_to, it), R.drawable.ic_share) },
            ActionItem(MENU_EXTRACT, context.getString(R.string.extract_apk), R.drawable.ic_floppy),
            ActionItem(MENU_UPLOAD, context.getString(R.string.upload_apk), R.drawable.ic_cloud_upload),
            ActionItem(MENU_BLUETOOTH, context.getString(R.string.bluetooth_apk), R.drawable.ic_bluetooth),
            ActionItem(MENU_FIND_ON_GP, context.getString(R.string.find_on_gp), R.drawable.ic_google_play),
            ActionItem(MENU_FIND_ON_STORE, context.getString(R.string.find_on_store), R.drawable.ic_store),
            ActionItem(MENU_PERMISSIONS, context.getString(R.string.required_permissions), R.drawable.ic_lock_open),
            ActionItem(MENU_DETAILS, context.getString(R.string.app_details), R.drawable.ic_settings),
            ActionItem(MENU_REMOVE, context.getString(R.string.remove_app), R.drawable.ic_delete)
        )

        val actionsAdapter = ActionsAdapter(actions) { actionId ->
            bottomSheetDialog.dismiss()
            itemMenuRelay.accept(Pair(actionId, item))
        }

        actionsRecycler.layoutManager = LinearLayoutManager(context)
        actionsRecycler.adapter = actionsAdapter

        bottomSheetDialog.setContentView(sheetView)
        bottomSheetDialog.show()
    }

    override fun setSendTarget(name: String?) {
        sendTarget = name
    }

    override fun setRemoteTitle(title: String, subtitle: String?) {
        // ATV: TV icon supplied by Gonzo (Android robot), tinted like the title, before the TV's name.
        val icon = androidx.core.content.ContextCompat.getDrawable(context, com.tomclaw.appsend.target.DeviceKinds.remoteIcon(context))?.mutate()
        if (icon == null) {
            toolbar.title = title
        } else {
            val size = (context.resources.displayMetrics.density * 24).toInt()
            icon.setBounds(0, 0, size, size)
            icon.setTint(com.google.android.material.color.MaterialColors.getColor(toolbar, com.google.android.material.R.attr.colorOnSurface))
            toolbar.title = android.text.SpannableString("  $title").apply {
                setSpan(android.text.style.ImageSpan(icon, android.text.style.DynamicDrawableSpan.ALIGN_BOTTOM),
                    0, 1, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            }
        }
        toolbar.subtitle = subtitle
    }

    override fun showOtherEditionDialog(item: AppItem, version: String) {
        val bottomSheetDialog = BottomSheetDialog(context)
        val sheetView = View.inflate(context, R.layout.bottom_sheet_other_edition, null)
        sheetView.findViewById<TextView>(R.id.other_edition_version).text = version
        sheetView.findViewById<View>(R.id.other_edition_open).setOnClickListener {
            bottomSheetDialog.dismiss()
            itemMenuRelay.accept(Pair(MENU_OPEN_OTHER_EDITION, item))
        }
        bottomSheetDialog.setContentView(sheetView)
        bottomSheetDialog.show()
    }

    override fun showSnackbar(text: String) {
        Snackbar.make(recycler, text, Snackbar.LENGTH_SHORT).show()
    }

    @SuppressLint("NotifyDataSetChanged")
    override fun contentUpdated() {
        adapter.notifyDataSetChanged()
    }

    override fun contentUpdated(position: Int) {
        // With a payload the row rebinds in place: no cross-fade to another
        // holder, so the progress ring keeps animating instead of restarting.
        adapter.notifyItemChanged(position, PAYLOAD_STATE)
    }

    override fun stopPullRefreshing() {
        refresher.isRefreshing = false
    }

    override fun isPullRefreshing(): Boolean = refresher.isRefreshing

    override fun navigationClicks(): Observable<Unit> = navigationRelay

    override fun itemMenuClicks(): Observable<Pair<Int, AppItem>> = itemMenuRelay

    override fun searchTextChanged(): Observable<String> = searchTextRelay

    override fun retryClicks(): Observable<Unit> = retryRelay

    override fun refreshClicks(): Observable<Unit> = refreshRelay

}

const val MENU_RUN = 1
const val MENU_SHARE = 2
const val MENU_EXTRACT = 3
const val MENU_UPLOAD = 4
const val MENU_BLUETOOTH = 5
const val MENU_FIND_ON_GP = 6
const val MENU_FIND_ON_STORE = 7
const val MENU_PERMISSIONS = 8
const val MENU_DETAILS = 9
const val MENU_REMOVE = 10
const val MENU_OTHER_EDITION = 11
const val MENU_OPEN_OTHER_EDITION = 12
const val MENU_UPDATE = 13
const val MENU_SEND_TO = 14

private const val DURATION_MEDIUM = 300L

private const val PAYLOAD_STATE = "state"
