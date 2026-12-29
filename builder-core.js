/* مولّد مواقع المحلات — منطق التوليد (شغال في المتصفح وفي Node) */
(function(root, factory){
  var api = factory();
  if(typeof module === "object" && module.exports) module.exports = api;
  else root.ShopBuilder = api;
})(typeof self !== "undefined" ? self : this, function(){
  "use strict";

  function escHtml(s){
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  /* قيمة نصية آمنة جوه كود JS */
  function js(s){
    return JSON.stringify(String(s == null ? "" : s))
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
      .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  /* محتوى سلسلة JS (من غير علامات تنصيص) — للقيم اللي بتتحط جوه "" في القالب */
  function jsStr(s){
    return String(s == null ? "" : s)
      .replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n")
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
      .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  function hashName(s){
    var h = 0x811c9dc5, str = String(s || "");
    for(var i = 0; i < str.length; i++){
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  /* 01012345678 / +20 101 234 5678 / 0020… → 201012345678 */
  function normalizeWa(raw){
    var d = String(raw || "").replace(/[^\d]/g, "");
    if(!d) return "";
    if(d.indexOf("00") === 0) d = d.slice(2);
    else if(d.charAt(0) === "0") d = "20" + d.slice(1);
    else if(d.length === 10 && d.charAt(0) === "1") d = "20" + d;
    return d;
  }
  function displayPhone(wa){
    var d = String(wa || "");
    if(d.length > 10 && d.indexOf("20") === 0) return "0" + d.slice(2);
    return d;
  }
  function hex2rgb(h){
    var m = /^#?([0-9a-f]{6})$/i.exec(String(h || "").trim());
    if(!m) return null;
    var n = parseInt(m[1], 16);
    return {r:(n>>16)&255, g:(n>>8)&255, b:n&255};
  }
  function rgb2hex(c){
    function p(x){ var s = Math.max(0, Math.min(255, Math.round(x))).toString(16); return s.length < 2 ? "0" + s : s; }
    return "#" + p(c.r) + p(c.g) + p(c.b);
  }
  function mix(c, target, t){ return {r:c.r+(target-c.r)*t, g:c.g+(target-c.g)*t, b:c.b+(target-c.b)*t}; }
  function shade(c, t){ return mix(c, 0, t); }


  /* ---------- أكواد التفعيل (نفس نظام الموقع: v3 = العدّ من لحظة التفعيل) ---------- */
  var KEY_PARTS = ["qRtJ2VfgrRc","5RC4s9vhvb4","P9SLiblq6BY","CYtXywWsl_Q"];
  var SIG_LEN = 20;
  function b64uFromBytes(bytes){
    var bin = "";
    for(var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function ymdLocal(d){
    function two(n){ return ("0" + n).slice(-2); }
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }
  function makeCode(shop, days){
    var issue = ymdLocal(new Date());
    var payload = b64uFromBytes(new TextEncoder().encode("v3|" + issue + "|" + days + "|" + String(shop)));
    var enc = new TextEncoder();
    var keyBytes = enc.encode(KEY_PARTS.join(""));
    var sign;
    if(typeof crypto !== "undefined" && crypto.subtle){
      sign = crypto.subtle.importKey("raw", keyBytes, {name:"HMAC", hash:"SHA-256"}, false, ["sign"])
        .then(function(k){ return crypto.subtle.sign("HMAC", k, enc.encode(payload)); })
        .then(function(mac){ return b64uFromBytes(new Uint8Array(mac)).slice(0, SIG_LEN); });
    } else {
      var nc = require("crypto");
      sign = Promise.resolve(nc.createHmac("sha256", Buffer.from(KEY_PARTS.join(""))).update(payload).digest("base64url").slice(0, SIG_LEN));
    }
    return Promise.resolve(sign).then(function(sig){ return "ADHAM." + payload + "." + sig; });
  }

  /* ---------- توليد الكود ---------- */
  function shopBlock(cfg){
    var lines = [
      '/* @@SHOP-START@@ */',
      '/* ====== بيانات المحل — كل اللي بيتغيّر من هنا ====== */',
      'var SHOP_NAME = ' + js(cfg.name) + ';',
      'var SHOP_SUB  = ' + js(cfg.sub) + ';',
      'var SHOP_KIND = ' + js(cfg.kind) + ';',
      'var SHOP_LEAD = ' + js(cfg.lead) + ';',
      'var SHOP_EMOJI = ' + js(cfg.emoji) + ';',
      'var SHOP_WA   = ' + js(cfg.wa) + ';',
      'var SHOP_ADDR = ' + js(cfg.addr) + ';',
      'var OPEN_TIME  = ' + cfg.open + ';',
      'var CLOSE_TIME = ' + cfg.close + ';',
      'var DELIVERY_FEE = ' + cfg.fee + ';',
      'var BRAND_COLOR = ' + js(cfg.color) + ';',
      'var CURRENCY = ' + js(cfg.currency) + ';',
      'var ITEM_WORD  = ' + js(cfg.itemWord) + ';',
      'var ITEM_DEF   = ' + js(cfg.itemDef) + ';',
      'var ITEMS_WORD = ' + js(cfg.itemsWord) + ';',
      'var LOYAL_EVERY = ' + cfg.loyalEvery + ';',
      'var GIFT_MAX = ' + cfg.giftMax + ';',
      '/* @@SHOP-END@@ */'
    ];
    return lines.join('\n');
  }
  function servicesBlock(services){
    var rows = services.map(function(s){
      return '  {id:' + js(s.id) + ', name:' + js(s.name) + ', hours:' + s.hours + '}';
    });
    return 'var SERVICES = [\n' + rows.join(',\n') + '\n];';
  }
  function typesBlock(cfg){
    var rows = cfg.items.map(function(it){
      return '  {id:' + js(it.id) + ', name:' + js(it.name) + ', p:[' + it.p.join(',') + ']' + (it.big ? ', big:true' : '') + '}';
    });
    return 'var TYPES = [\n' + rows.join(',\n') + '\n];';
  }
  function pricesBlock(cfg){
    var rows = cfg.items.map(function(it){
      var inner = cfg.services.map(function(s, i){ return s.id + ':' + (it.p[i] || 0); });
      return '  ' + it.id + ':{' + inner.join(', ') + '}';
    });
    return 'var PRICES = {\n' + rows.join(',\n') + '\n};';
  }

  /* ---------- البناء ---------- */
  function build(cfg, template){
    if(typeof template !== "string" || template.indexOf("@@SHOP-START@@") < 0)
      throw new Error("القالب مش محمّل صح");
    if(!String(cfg.name || "").trim()) throw new Error("اسم المحل فاضي");
    if(!cfg.items.length) throw new Error("مفيش بنود في القائمة");
    if(!cfg.services.length) throw new Error("مفيش خدمات");

    var h = template, used = [];
    function repRe(re, out, label){
      var m = h.match(re);
      if(!m) throw new Error("القالب ناقص: " + label);
      if(m.length > 1) throw new Error("تكرار في القالب: " + label);
      h = h.replace(re, function(){ return out; });
      used.push(label);
    }
    function rep(a, b, label){
      var i = h.indexOf(a);
      if(i < 0) throw new Error("القالب ناقص: " + label);
      if(h.indexOf(a, i + 1) >= 0) throw new Error("تكرار في القالب: " + label);
      h = h.slice(0, i) + b + h.slice(i + a.length);
      used.push(label);
    }

    var name = escHtml(cfg.name);
    repRe(/\/\* @@SHOP-START@@ \*\/[\s\S]*?\/\* @@SHOP-END@@ \*\//, shopBlock(cfg), "بيانات المحل");
    repRe(/var SERVICES = \[[\s\S]*?\n\];/, servicesBlock(cfg.services), "الخدمات");
    repRe(/var TYPES = \[[\s\S]*?\n\];/, typesBlock(cfg), "البنود");
    repRe(/var PRICES = \{[\s\S]*?\n\};/, pricesBlock(cfg), "الأسعار");
    rep("<title>اسم المحل — اطلب</title>", "<title>" + name + " — اطلب</title>", "عنوان الصفحة");

    /* تخزين منفصل لكل محل على نفس الجهاز */
    var tag = hashName(cfg.name + "|" + cfg.wa);
    rep('"makwagi_settings_v1"', '"shop_' + tag + '_settings"', "مفتاح الإعدادات");
    rep('"makwagi_customer_v1"', '"shop_' + tag + '_customer"', "مفتاح العميل");
    rep('"makwagi_customer_history_v1"', '"shop_' + tag + '_history"', "مفتاح الطلبات");

    /* قفل الاشتراك: كل نسخة بتطلع مقفولة ومفتاحها واسمها ليها */
    var isLocked = h.indexOf("licenceLocked") >= 0 || h.indexOf("@@SHOPNAME@@") >= 0;
    var licKey = "lic_v1_" + tag;
    var tokens = {
      "@@LICKEY@@": licKey,
      "@@SHOPNAME@@": jsStr(cfg.name),
      "@@SHOPNAME_HTML@@": escHtml(cfg.name),
      "@@WA@@": cfg.wa,
      "@@PHONE@@": displayPhone(cfg.wa)
    };
    Object.keys(tokens).forEach(function(t){ h = h.split(t).join(tokens[t]); });
    var left = h.match(/@@(LICKEY|SHOPNAME|SHOPNAME_HTML|WA|PHONE)@@/g);
    if(left) throw new Error("القالب فيه علامة مش متستبدلة: " + left.join(", "));
    if(!isLocked) throw new Error("القالب لازم يكون نسخة مقفولة");

    /* اللون */
    var base = hex2rgb(cfg.color);
    if(base){
      rep('<meta name="theme-color" content="#0d7490">', '<meta name="theme-color" content="' + cfg.color + '">', "لون المتصفح");
      rep("--brand:#0d7490;", "--brand:" + cfg.color + ";", "اللون الأساسي");
      rep("--brand-600:#0a5c73;", "--brand-600:" + rgb2hex(shade(base, .20)) + ";", "تدرّج ١");
      rep("--brand-700:#084a5c;", "--brand-700:" + rgb2hex(shade(base, .35)) + ";", "تدرّج ٢");
      rep("--brand-50:#ecfeff;", "--brand-50:" + rgb2hex(mix(base, {r:255,g:255,b:255}, .94)) + ";", "خلفية اللون");
      rep("--brand-line:#b8e6f0;", "--brand-line:" + rgb2hex(mix(base, {r:255,g:255,b:255}, .72)) + ";", "حدود اللون");
    }

    return {html: h, used: used, tag: tag};
  }

  /* ---------- فحص النسخة ---------- */
  function verify(cfg, html){
    var out = [];
    function ok(label, cond){ out.push({label: label, ok: !!cond}); }
    ok("اسم المحل موجود", html.indexOf(escHtml(cfg.name)) >= 0 || html.indexOf(cfg.name) >= 0);
    ok("رقم الواتساب موجود", !cfg.wa || html.indexOf(cfg.wa) >= 0);
    ok("الأسعار اتكتبت", cfg.items.every(function(it){
      return html.indexOf(it.id + ":{") >= 0 || html.indexOf(it.id + ": {") >= 0;
    }));
    ok("الخدمات اتكتبت", cfg.services.every(function(s){ return html.indexOf("id:" + js(s.id)) >= 0; }));
    ok("الحاسبة وجدول الأسعار موجودين", html.indexOf("function priceOf(") >= 0 && html.indexOf("function renderPriceTable(") >= 0);
    ok("مفيش أثر لاسم المحل القديم", html.indexOf("أدهم كلين") < 0);
    ok("شاشة القفل موجودة", html.indexOf('id="lockScreen"') >= 0 && html.indexOf("licenceLocked") >= 0);
    ok("الكود بيخص المحل ده", html.indexOf('var LIC_SHOP = "' + jsStr(cfg.name) + '";') >= 0);
    ok("مفيش علامات قالب فاضلة", !/@@(LICKEY|SHOPNAME|SHOPNAME_HTML|WA|PHONE)@@/.test(html));
    return out;
  }

  return {build: build, verify: verify, makeCode: makeCode, jsStr: jsStr, ymdLocal: ymdLocal, normalizeWa: normalizeWa, displayPhone: displayPhone, hashName: hashName, escHtml: escHtml};
});
