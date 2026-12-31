package cn.toside.anylisten.mobile

import android.app.Application
import android.graphics.Typeface
import cn.toside.anylisten.mobile.modules.ModulesPackage
import com.ammarahmed.reactnativeworkers.WorkerTurboModules
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactInstanceEventListener
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContext
import com.facebook.react.common.assets.ReactFontManager
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  private val reactPackages: List<ReactPackage> by lazy {
    PackageList(this).packages.apply {
      // Packages that cannot be autolinked yet can be added manually here, for example:
      // add(MyReactNativePackage())
      add(ModulesPackage())
    }
  }

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList = reactPackages,
    ).also { host ->
      host.addReactInstanceEventListener(object : ReactInstanceEventListener {
        override fun onReactContextInitialized(context: ReactContext) {
          if (context is ReactApplicationContext) {
            WorkerTurboModules.initialize(context, reactPackages)
          }
        }
      })
    }
  }

  override fun onCreate() {
    super.onCreate()
    registerAppFonts()
    loadReactNative(this)
  }

  /**
   * 注册应用内置字体，以便 React Native 能直接使用可变字体的各个字重
   */
  private fun registerAppFonts() {
    val fontManager = ReactFontManager.getInstance()
    fontManager.addCustomFont(
      "Inter",
      Typeface.createFromAsset(assets, "fonts/Inter-Variable.ttf"),
    )
    fontManager.addCustomFont(
      "InterItalic",
      Typeface.createFromAsset(assets, "fonts/Inter-Italic-Variable.ttf"),
    )
  }
}
