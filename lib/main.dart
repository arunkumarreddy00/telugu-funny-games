import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle.light);
  runApp(
    MaterialApp(
      theme: ThemeData.dark(),
      debugShowCheckedModeBanner: false,
      title: 'Telugu Funny Games',
      home: const AnnotatedRegion<SystemUiOverlayStyle>(
        value: SystemUiOverlayStyle.light,
        child: Arcade(),
      ),
    ),
  );
}

class Arcade extends StatefulWidget {
  const Arcade({super.key});

  @override
  State<Arcade> createState() => _ArcadeState();
}

class _ArcadeState extends State<Arcade> with WidgetsBindingObserver {
  static const platform = MethodChannel('campus/actions');
  static const background = Color(0xff0b0b14);
  final browser = WebViewController();
  bool loading = true;
  bool failed = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    configure();
  }

  Future<void> configure() async {
    await browser.setBackgroundColor(background);
    await browser.setJavaScriptMode(JavaScriptMode.unrestricted);
    await browser.addJavaScriptChannel(
      'CampusApp',
      onMessageReceived: handleAction,
    );
    await browser.setNavigationDelegate(
      NavigationDelegate(
        onNavigationRequest: (request) {
          final uri = Uri.tryParse(request.url);
          if (uri != null &&
              uri.scheme == 'file' &&
              uri.host.isEmpty &&
              uri.path == '/android_asset/flutter_assets/docs/index.html') {
            return NavigationDecision.navigate;
          }
          return NavigationDecision.prevent;
        },
        onPageFinished: (_) {
          if (mounted) setState(() => loading = false);
        },
        onWebResourceError: (error) {
          if (mounted && error.isForMainFrame == true) {
            setState(() => failed = true);
          }
        },
      ),
    );
    await load();
  }

  Future<void> load() async {
    setState(() {
      failed = false;
      loading = true;
    });
    await browser.loadFlutterAsset('docs/index.html');
  }

  Future<void> handleAction(JavaScriptMessage message) async {
    final data = jsonDecode(message.message) as Map<String, dynamic>;
    final action = data['action'];
    if (action != 'email' && action != 'share') return;
    try {
      await platform.invokeMethod<void>(
        action as String,
        data['text'] as String,
      );
    } on PlatformException {
      await Clipboard.setData(ClipboardData(text: data['text'] as String));
      await browser.runJavaScript('window.campusCopied?.()');
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused ||
        state == AppLifecycleState.resumed) {
      browser.runJavaScript(
        'window.campusPause?.(${state == AppLifecycleState.paused})',
      );
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final handled = await browser.runJavaScriptReturningResult(
          'window.campusBack ? window.campusBack() : false',
        );
        if (handled.toString() != 'true') await SystemNavigator.pop();
      },
      child: Scaffold(
        backgroundColor: background,
        body: SafeArea(
          child: Stack(
            fit: StackFit.expand,
            children: [
              WebViewWidget(controller: browser),
              if (loading || failed)
                ColoredBox(
                  color: background,
                  child: Center(
                    child: failed
                        ? FilledButton(
                            onPressed: load,
                            child: const Text('Retry / మళ్లీ ప్రయత్నించు'),
                          )
                        : const CircularProgressIndicator(
                            color: Color(0xffffd338),
                          ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
