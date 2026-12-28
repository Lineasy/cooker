plugins { id("com.android.application") }

// Numéro de version = numéro du build GitHub : un APK plus récent s'installe par-dessus l'ancien.
val build = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1

android {
    namespace = "com.lineasy.cooker"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.lineasy.cooker"
        minSdk = 26
        targetSdk = 35
        versionCode = build
        versionName = "1.$build"
    }
    // La clé n'est pas dans le dépôt, qui est public : le script de build la fournit.
    signingConfigs {
        create("cooker") {
            storeFile = file(System.getenv("COOKER_KEYSTORE") ?: "cooker.jks")
            storePassword = System.getenv("COOKER_PASS") ?: ""
            keyAlias = "cooker"
            keyPassword = System.getenv("COOKER_PASS") ?: ""
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("cooker")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint { checkReleaseBuilds = false }
    sourceSets["main"].assets.setSrcDirs(listOf(layout.buildDirectory.dir("offline").get().asFile))
}

// Copie hors connexion des apps, rangée comme sur le site pour garder les mêmes adresses.
val offline = tasks.register<Sync>("offline") {
    into(layout.buildDirectory.dir("offline"))
    from(rootDir.parentFile) { include("*.html", "*.js", "*.svg", "manifest.json"); into("nest-cooker") }
    from(rootDir.parentFile.resolve("nest-dock")) { into("nest-cooker/nest-dock") }
    from(rootDir.parentFile.resolve("nest-cortex")) { into("nest-cooker/nest-cortex") }
    from("src/main/assets/coach-cuisine") { into("nest-pulse") } // déposé par le script de compilation
}
tasks.named("preBuild") { dependsOn(offline) }

dependencies {
    // Aligne les versions de Kotlin tirées par les bibliothèques, sinon des classes sont en double.
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.mediarouter:mediarouter:1.7.0")
    implementation("com.google.android.gms:play-services-cast-framework:21.5.0")
}
