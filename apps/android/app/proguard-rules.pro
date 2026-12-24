# Gson reflects over API model classes; keep them and their generic signatures.
-keepattributes Signature
-keepattributes *Annotation*
-keep class com.razy.portfolio.data.model.** { *; }
# Retrofit interfaces are invoked reflectively.
-keep,allowobfuscation interface com.razy.portfolio.data.remote.** { *; }
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
