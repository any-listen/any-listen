package cn.toside.anylisten.mobile.modules

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import cn.toside.anylisten.mobile.modules.filesystem.FileSystemModule
import cn.toside.anylisten.mobile.modules.filesystemwatcher.FileSystemWatcherModule
import cn.toside.anylisten.mobile.modules.utils.CryptoModule
import cn.toside.anylisten.mobile.modules.utils.UtilsModule
import cn.toside.anylisten.mobile.modules.app.AppModule
import cn.toside.anylisten.mobile.modules.proxyserver.ProxyServerModule

class ModulesPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    when (name) {
      NativeFileSystemSpec.NAME -> FileSystemModule(reactContext)
      NativeFileSystemWatcherSpec.NAME -> FileSystemWatcherModule(reactContext)
      NativeUtilsSpec.NAME -> UtilsModule(reactContext)
      NativeCryptoSpec.NAME -> CryptoModule(reactContext)
      NativeAppSpec.NAME -> AppModule(reactContext)
      NativeProxyServerSpec.NAME -> ProxyServerModule(reactContext)
      else -> null
    }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
    ReactModuleInfoProvider {
      mapOf(
        NativeFileSystemWatcherSpec.NAME to ReactModuleInfo(
          NativeFileSystemWatcherSpec.NAME,
          FileSystemWatcherModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
        NativeFileSystemSpec.NAME to ReactModuleInfo(
          NativeFileSystemSpec.NAME,
          FileSystemModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
        NativeUtilsSpec.NAME to ReactModuleInfo(
          NativeUtilsSpec.NAME,
          UtilsModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
        NativeCryptoSpec.NAME to ReactModuleInfo(
          NativeCryptoSpec.NAME,
          CryptoModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
        NativeAppSpec.NAME to ReactModuleInfo(
          NativeAppSpec.NAME,
          AppModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
        NativeProxyServerSpec.NAME to ReactModuleInfo(
          NativeProxyServerSpec.NAME,
          ProxyServerModule::class.java.name,
          false,
          false,
          false,
          true,
        ),
      )
    }
}
