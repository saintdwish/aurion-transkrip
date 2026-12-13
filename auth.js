/* Pembantu login bersama: dipakai login.html, signup.html, pricing.html, index.html, dashboard.html */
(function () {
  var CFG = window.AURION_CONFIG || {};
  var API = (CFG.API_BASE || '').replace(/\/+$/, '');
  var KEY = 'aurion_token';

  function getToken() {
    try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(t, remember) {
    try {
      localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
      (remember === false ? sessionStorage : localStorage).setItem(KEY, t);
    } catch (e) {}
  }
  function clear() {
    try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  }

  function fail(message, code, status, extra) {
    var err = new Error(message);
    err.code = code || ''; err.status = status || 0; err.extra = extra || {};
    return err;
  }

  async function call(method, path, body) {
    var headers = {};
    var token = getToken();
    if (token) headers['X-Token'] = token;
    var opt = { method: method, headers: headers };
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    var res;
    try {
      res = await fetch(API + path, opt);
    } catch (e) {
      throw fail('Tidak bisa terhubung ke server. Periksa koneksi, atau server sedang mati.', 'NET', 0);
    }
    var data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      var msg = typeof data.detail === 'string' ? data.detail : 'Terjadi kesalahan (' + res.status + ').';
      throw fail(msg, data.code, res.status, data);
    }
    return data;
  }

  /* Tujuan setelah login: hanya alamat relatif di situs ini yang diterima. */
  function safeNext(value, fallback) {
    if (value && /^[A-Za-z0-9_\-]+\.html(\?[A-Za-z0-9_=&%.\-]*)?(#[A-Za-z0-9_\-]*)?$/.test(value)) return value;
    return fallback;
  }

  window.AurionAuth = {
    API: API,
    getToken: getToken,
    setToken: setToken,
    clear: clear,
    get: function (path) { return call('GET', path); },
    post: function (path, body) { return call('POST', path, body || {}); },
    safeNext: safeNext,
    contact: function () { return CFG.CONTACT_URL || ''; }
  };
})();
