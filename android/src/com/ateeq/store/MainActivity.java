package com.ateeq.store;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import android.content.Context;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private static final int PICK_FILE = 1;
    private WebView web;
    private ValueCallback<Uri[]> pending;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF59141C);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        web.setWebViewClient(new WebViewClient() {
            /* الاتصال وواتساب والبريد والخريطة تُفتح في تطبيقاتها */
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String link) {
                Uri url = Uri.parse(link);
                if ("file".equals(url.getScheme()) || url.getHost() != null && url.getHost().equals(Uri.parse(BuildConfig.START_URL).getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (ActivityNotFoundException e) {
                    /* لا يوجد تطبيق يفتح الرابط */
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pending != null) pending.onReceiveValue(null);
                pending = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_FILE);
                } catch (ActivityNotFoundException e) {
                    pending = null;
                    return false;
                }
                return true;
            }
        });
        /* تصدير الفاتورة PDF بعرض رول 80مم عبر نافذة الطباعة (اختر «حفظ بصيغة PDF») */
        web.addJavascriptInterface(new Object() {
            /* حفظ الفاتورة (PDF أو صورة) ومشاركتها: واتساب، الملفات، Drive... */
            @JavascriptInterface
            public void shareFile(String base64, String name, final String mime) {
                try {
                    File dir = new File(getCacheDir(), "shared");
                    dir.mkdirs();
                    final String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
                    FileOutputStream out = new FileOutputStream(new File(dir, safe));
                    out.write(Base64.decode(base64, Base64.DEFAULT));
                    out.close();
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            Intent send = new Intent(Intent.ACTION_SEND);
                            send.setType(mime);
                            send.putExtra(Intent.EXTRA_STREAM, Uri.parse("content://com.ateeq.store.files/" + safe));
                            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(send, "حفظ أو مشاركة الفاتورة"));
                        }
                    });
                } catch (Exception e) {
                    runOnUiThread(new Runnable() {
                        @Override
                        public void run() { Toast.makeText(MainActivity.this, "تعذّر حفظ الفاتورة", Toast.LENGTH_SHORT).show(); }
                    });
                }
            }

            @JavascriptInterface
            public void printInvoice(final int heightPx) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        PrintDocumentAdapter adapter = web.createPrintDocumentAdapter("invoice");
                        int mils = Math.max(4000, Math.min(60000, heightPx * 1000 / 96));
                        PrintAttributes attrs = new PrintAttributes.Builder()
                            .setMediaSize(new PrintAttributes.MediaSize("roll80", "Roll 80mm", 3150, mils))
                            .setMinMargins(PrintAttributes.Margins.NO_MARGINS).build();
                        pm.print("invoice", adapter, attrs);
                    }
                });
            }
        }, "AndroidBridge");
        setContentView(web);
        if (state == null || web.restoreState(state) == null) web.loadUrl(BuildConfig.START_URL);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == PICK_FILE && pending != null) {
            pending.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            pending = null;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    private long armedUntil = 0;

    /* الرجوع: من أي صفحة إلى الرئيسية، ثم ضغطة ثانية للخروج */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var h=location.hash;return (h===''||h==='#'||h==='#/')?'home':'deep'})()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String where) {
                long now = System.currentTimeMillis();
                if (where != null && where.contains("deep")) {
                    web.evaluateJavascript("location.replace('#/')", null);
                    armedUntil = now + 4000;
                } else if (now < armedUntil) {
                    finish();
                } else {
                    armedUntil = now + 2500;
                    Toast.makeText(MainActivity.this, "اضغط مرة أخرى للخروج", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }
}
