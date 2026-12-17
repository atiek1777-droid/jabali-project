/* اتصال التطبيق بالخادم، وحفظ السلة وأرقام الطلبات على الجهاز */
window.ASSET = n => 'brand/' + n;
window.Store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين ممتلئ أو معطل */ } }
};
window.Api = {
  token: '',
  customer: Store.get('v5:ct', ''),
  async call(action, args = {}) {
    let res, body;
    try {
      res = await fetch('api/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + this.token, 'X-Customer': this.customer }, body: JSON.stringify(args) });
      body = await res.json();
    } catch { throw new Error('تعذّر الاتصال. تأكد من الإنترنت ثم أعد المحاولة'); }
    if (!res.ok) throw new Error(body.error);
    return body.result;
  }
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
