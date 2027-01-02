# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# ---------------------------------------------------------------------------
# @ammarahmed/react-native-workers
#
# The library ships no consumer ProGuard rules, but its C++ core resolves these
# classes and their members *by name* through JNI
# (facebook::jni::findClassStatic("com/ammarahmed/reactnativeworkers/XXX") +
# method(cls, "name", "signature")). Without keep rules R8 removes or renames
# them (e.g. WorkerAssets is stripped entirely, WorkerTurboModules -> hh3),
# which breaks worker startup at runtime with
#   ClassNotFoundException: Didn't find class
#     "com.ammarahmed.reactnativeworkers.WorkerAssets"
# and leaves the app on a white screen, since the main logic runs in workers.
#
# Keep the whole package: WorkerAssets, WorkerNativeQueue, WorkerTurboModules,
# WorkerBlobModule, WorkerDeviceEventEmitter, MainThreadScheduler, ...
# ---------------------------------------------------------------------------
-keep class com.ammarahmed.reactnativeworkers.** { *; }

# JNI entry points must keep their names too (defensive, shared with other
# native modules in the app).
-keepclasseswithmembernames class * {
    native <methods>;
}
