package `in`.telugufunnygames.campus

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(engine: FlutterEngine) {
        super.configureFlutterEngine(engine)
        MethodChannel(engine.dartExecutor.binaryMessenger, "campus/actions")
            .setMethodCallHandler { call, result ->
                val text = (call.arguments as? String).orEmpty().take(4000)
                val intent = when (call.method) {
                    "share" -> Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, text)
                    }, null)
                    "email" -> Intent(Intent.ACTION_SENDTO).apply {
                        data = Uri.parse("mailto:arunkumarreddyseelam@gmail.com?subject=Telugu%20Funny%20Games&body=" + Uri.encode(text))
                    }
                    else -> {
                        result.notImplemented()
                        return@setMethodCallHandler
                    }
                }
                try {
                    startActivity(intent)
                    result.success(null)
                } catch (_: ActivityNotFoundException) {
                    result.error("UNAVAILABLE", "No compatible app", null)
                }
            }
    }
}
