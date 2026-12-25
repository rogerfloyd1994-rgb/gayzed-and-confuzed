import java.net.URI
import java.util.Base64

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

fun buildConfigString(value: String): String =
    "\"${value.replace("\\", "\\\\").replace("\"", "\\\"")}\""

val supabaseUrl = providers.gradleProperty("SUPABASE_URL")
    .orElse(providers.environmentVariable("SUPABASE_URL"))
    .getOrElse("")
    .trim()
val supabaseAnonKey = providers.gradleProperty("SUPABASE_ANON_KEY")
    .orElse(providers.environmentVariable("SUPABASE_ANON_KEY"))
    .getOrElse("")
    .trim()
val supabaseUrlIsValid = runCatching {
    val endpoint = URI(supabaseUrl)
    endpoint.scheme == "https" && !endpoint.host.isNullOrBlank() &&
        endpoint.userInfo == null && endpoint.path.orEmpty() in listOf("", "/") &&
        endpoint.query == null && endpoint.fragment == null
}.getOrDefault(false)
val supabaseKeyPayload = supabaseAnonKey.split(".").getOrNull(1)?.let { encoded ->
    runCatching {
        String(Base64.getUrlDecoder().decode(encoded), Charsets.UTF_8)
    }.getOrNull()
}.orEmpty()
require((supabaseUrl.isEmpty() && supabaseAnonKey.isEmpty()) ||
    (supabaseUrl.isNotEmpty() && supabaseAnonKey.isNotEmpty())) {
    "Set both SUPABASE_URL and SUPABASE_ANON_KEY, or leave both unset."
}
require(supabaseUrl.isEmpty() ||
    (supabaseUrlIsValid && !supabaseAnonKey.startsWith("sb_secret_") &&
        !supabaseKeyPayload.contains(Regex("\"role\"\\s*:\\s*\"service_role\"")))) {
    "Android cloud sync requires an HTTPS Supabase origin and a public anon/publishable key."
}

android {
    namespace = "com.motionorganizer"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.motionorganizer"
        minSdk = 26
        targetSdk = 36
        versionCode = 5
        versionName = "1.4"
        buildConfigField("String", "SUPABASE_URL", buildConfigString(supabaseUrl))
        buildConfigField("String", "SUPABASE_ANON_KEY", buildConfigString(supabaseAnonKey))
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.10.0")
    implementation("androidx.camera:camera-camera2:1.4.1")
    implementation("androidx.camera:camera-lifecycle:1.4.1")
    implementation("androidx.camera:camera-video:1.4.1")
    implementation("androidx.camera:camera-view:1.4.1")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("com.google.mlkit:image-labeling:17.0.9")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.9.0")
}
