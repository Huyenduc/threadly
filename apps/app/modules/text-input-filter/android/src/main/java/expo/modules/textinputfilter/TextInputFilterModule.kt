package expo.modules.textinputfilter

import android.text.InputFilter
import android.text.Spanned
import android.view.View
import android.view.ViewTreeObserver
import android.widget.TextView
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.UIManagerHelper
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.WeakHashMap

class TextInputFilterModule : Module() {
  private val scrollLockListeners =
    WeakHashMap<TextView, ViewTreeObserver.OnPreDrawListener>()

  override fun definition() = ModuleDefinition {
    Name("TextInputFilter")

    Function("setPreventConsecutiveNewlines") { reactTag: Int, enabled: Boolean ->
      val reactContext = appContext.reactContext as? ReactContext

      if (reactContext != null) {
        UiThreadUtil.runOnUiThread {
          val view =
            UIManagerHelper.getUIManagerForReactTag(reactContext, reactTag)
              ?.resolveView(reactTag) as? TextView ?: return@runOnUiThread

          val filters = view.filters.filterNot { it is ConsecutiveNewlineFilter }

          view.filters =
            if (enabled) {
              filters.plus(ConsecutiveNewlineFilter()).toTypedArray()
            } else {
              filters.toTypedArray()
            }
        }
      }
    }

    Function("setDisableInternalScroll") { reactTag: Int, disabled: Boolean ->
      val reactContext = appContext.reactContext as? ReactContext

      if (reactContext != null) {
        UiThreadUtil.runOnUiThread {
          val view =
            UIManagerHelper.getUIManagerForReactTag(reactContext, reactTag)
              ?.resolveView(reactTag) as? TextView ?: return@runOnUiThread

          if (disabled) {
            if (scrollLockListeners.containsKey(view)) {
              return@runOnUiThread
            }

            view.setOnScrollChangeListener { _, _, scrollY, _, _ ->
              if (scrollY != 0) {
                view.scrollTo(view.scrollX, 0)
              }
            }

            // Keep scrollY at 0 while Fabric catches up with multiline height changes.
            val listener =
              ViewTreeObserver.OnPreDrawListener {
                if (view.scrollY != 0) {
                  view.scrollTo(view.scrollX, 0)
                }
                true
              }

            view.viewTreeObserver.addOnPreDrawListener(listener)
            scrollLockListeners[view] = listener
          } else {
            view.setOnScrollChangeListener(null as View.OnScrollChangeListener?)
            val listener = scrollLockListeners.remove(view) ?: return@runOnUiThread

            if (view.viewTreeObserver.isAlive) {
              view.viewTreeObserver.removeOnPreDrawListener(listener)
            }
          }
        }
      }
    }
  }

  private class ConsecutiveNewlineFilter : InputFilter {
    companion object {
      private const val MAX_CONSECUTIVE_NEWLINES = 2
    }

    override fun filter(
      source: CharSequence,
      start: Int,
      end: Int,
      dest: Spanned,
      dstart: Int,
      dend: Int,
    ): CharSequence? {
      val insertedText = source.subSequence(start, end)

      if ('\n' !in insertedText) {
        return null
      }

      val filteredText = StringBuilder(insertedText.length)
      var precedingNewlines = 0
      var precedingIndex = dstart - 1

      while (dest.getOrNull(precedingIndex) == '\n') {
        precedingNewlines++
        precedingIndex--
      }

      var consecutiveNewlines = precedingNewlines

      for (character in insertedText) {
        if (character == '\n') {
          if (consecutiveNewlines >= MAX_CONSECUTIVE_NEWLINES) {
            continue
          }

          consecutiveNewlines++
        } else {
          consecutiveNewlines = 0
        }

        filteredText.append(character)
      }

      var followingNewlines = 0
      var followingIndex = dend

      while (dest.getOrNull(followingIndex) == '\n') {
        followingNewlines++
        followingIndex++
      }

      val trailingInsertedNewlines = filteredText.reversed().takeWhile { it == '\n' }.length
      val newlinesBeforeTrailingRun =
        if (trailingInsertedNewlines == filteredText.length) precedingNewlines else 0
      val excessNewlines =
        (newlinesBeforeTrailingRun + trailingInsertedNewlines + followingNewlines -
          MAX_CONSECUTIVE_NEWLINES).coerceAtLeast(0)
      val newlinesToRemove = excessNewlines.coerceAtMost(trailingInsertedNewlines)

      repeat(newlinesToRemove) {
        filteredText.deleteCharAt(filteredText.lastIndex)
      }

      return if (filteredText.contentEquals(insertedText)) {
        null
      } else {
        filteredText.toString()
      }
    }
  }
}
