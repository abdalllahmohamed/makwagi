(function(){
"use strict";

var $ = function(id){ return document.getElementById(id); };
/* المفتاح العام للتحقق من الأكواد — جاي من licence-config.js */
if(window.ShopBuilder && window.ShopBuilder.setPubkey) window.ShopBuilder.setPubkey(window.LICENCE_PUBKEY || "");
var LS_KEY = "shopgen_draft_v2";
var TEMPLATE = null, TPL_ERR = "", seq = 1;

/* ---------- الحالة ---------- */
var S = {
  preset: "", name: "", sub: "", kind: "", lead: "", emoji: "🧾",
  wa: "", addr: "", open: 9, close: 23, fee: 15, color: "#0d7490", currency: "ج.م",
  itemWord: "قطعة", itemDef: "القطعة", itemsWord: "قطعة", loyalEvery: 11, giftMax: 50,
  services: [], items: []
};

function newId(prefix){ return prefix + (seq++); }

/* ---------- القوالب الجاهزة ---------- */
var PRESETS = {
  laundry: { label: "مغسلة", d: {
    kind: "مغسلة ومكوجي", sub: "اطلب هدومك وسيبها علينا", emoji: "🧺",
    lead: "غسيل، كي، غسيل وكي، وتنظيف جاف لكل أنواع الهدوم والمفارش. اختار قطعتك، اعرف السعر قبل ما تطلب، وابعت الطلب على واتساب في ثانية.",
    itemWord: "قطعة", itemDef: "القطعة", itemsWord: "قطعة", fee: 15, color: "#0d7490",
    services: [{name:"غسيل",hours:12},{name:"كي",hours:8},{name:"غسيل وكي",hours:36},{name:"تنظيف جاف",hours:60}],
    items: [
      {name:"قميص", p:[15,15,25,45]}, {name:"تيشيرت", p:[15,12,22,40]}, {name:"بنطلون", p:[18,15,28,45]},
      {name:"جاكيت", p:[35,25,50,80]}, {name:"بدلة كاملة", p:[70,50,100,150]}, {name:"فستان", p:[40,25,55,90]},
      {name:"ملاية", p:[25,15,35,55]}, {name:"لحاف / بطانية", p:[60,30,80,100], big:true}, {name:"فوطة", p:[10,8,15,25]}
    ]
  }},
  restaurant: { label: "مطعم / كافيه", d: {
    kind: "مطعم ومشويات", sub: "أكل طازة على الفحم", emoji: "🍽️",
    lead: "مشويات على الفحم وأكل بيتي طازة. اختار أطباقك، اعرف الحساب قبل ما تطلب، وابعت الطلب على واتساب.",
    itemWord: "طبق", itemDef: "الطبق", itemsWord: "أطباق", fee: 20, color: "#b45309",
    services: [{name:"الطلب",hours:1}],
    items: [{name:"كباب", p:[140]},{name:"شيش طاووق", p:[130]},{name:"فراخ مشوية", p:[120]},{name:"كفتة", p:[120]},{name:"سلطة", p:[25]},{name:"عيش", p:[5]}]
  }},
  sweets: { label: "حلويات", d: {
    kind: "حلويات شرقية", sub: "طازة من الفرن كل يوم", emoji: "🍰",
    lead: "كنافة وبسبوسة وبقلاوة طازة كل يوم. اختار اللي تحبه، اعرف السعر قبل ما تطلب، وابعت الطلب على واتساب.",
    itemWord: "طلب", itemDef: "الطلب", itemsWord: "طلبات", fee: 15, color: "#be123c",
    services: [{name:"الطلب",hours:2}],
    items: [{name:"كنافة كيلو", p:[180]},{name:"بسبوسة كيلو", p:[140]},{name:"بقلاوة كيلو", p:[260]},{name:"بسكويت كيلو", p:[120]}]
  }},
  grocery: { label: "بقالة / سوبر ماركت", d: {
    kind: "بقالة وسوبر ماركت", sub: "كل حاجة البيت محتاجها", emoji: "🛒",
    lead: "بقالة وجملة وكل مستلزمات البيت. اختار اللي محتاجه، اعرف الحساب قبل ما تطلب، وابعت الطلب على واتساب.",
    itemWord: "منتج", itemDef: "المنتج", itemsWord: "منتجات", fee: 10, color: "#15803d",
    services: [{name:"الطلب",hours:1}],
    items: [{name:"لبن", p:[38]},{name:"عيش", p:[10]},{name:"بيض", p:[95]},{name:"زيت", p:[120]},{name:"سكر", p:[45]}]
  }},
  pharmacy: { label: "صيدلية", d: {
    kind: "صيدلية", sub: "كل اللي محتاجه بيتك", emoji: "💊",
    lead: "أدوية ومستلزمات عناية. اختار اللي محتاجه، اعرف السعر قبل ما تطلب، وابعت الطلب على واتساب.",
    itemWord: "صنف", itemDef: "الصنف", itemsWord: "أصناف", fee: 15, color: "#0e7490",
    services: [{name:"الطلب",hours:1}],
    items: [{name:"مسكن", p:[30]},{name:"فيتامين سي", p:[60]},{name:"كمامات", p:[25]},{name:"كحول", p:[20]}]
  }},
  services: { label: "ورشة / خدمات", d: {
    kind: "ورشة وصيانة", sub: "بنصلّح ونظبط كل حاجة", emoji: "🔧",
    lead: "صيانة وتركيب. اختار الخدمة، اعرف السعر قبل ما تحجز، وابعت طلبك على واتساب.",
    itemWord: "خدمة", itemDef: "الخدمة", itemsWord: "خدمات", fee: 0, color: "#475569",
    services: [{name:"زيارة",hours:24},{name:"في الورشة",hours:48}],
    items: [{name:"تركيب مروحة", p:[120,80]},{name:"صيانة غسالة", p:[250,180]},{name:"تركيب ستارة", p:[150,100]}]
  }},
  blank: { label: "من الصفر", d: {
    kind: "محل", sub: "اطلب وسيبها علينا", emoji: "🧾",
    lead: "اختار من القائمة، اعرف السعر قبل ما تطلب، وابعت طلبك على واتساب في ثانية.",
    itemWord: "منتج", itemDef: "المنتج", itemsWord: "منتجات", fee: 15, color: "#0d7490",
    services: [{name:"الطلب",hours:6}],
    items: [{name:"", p:[0]}]
  }}
};

/* ---------- أدوات ---------- */
function applyPreset(key){
  var p = PRESETS[key];
  if(!p) return;
  S.preset = key;
  var d = p.d;
  ["kind","sub","lead","emoji","itemWord","itemDef","itemsWord","fee","color"].forEach(function(k){
    if(d[k] !== undefined) S[k] = d[k];
  });
  S.services = d.services.map(function(s){ return {id:newId("s"), name:s.name, hours:s.hours}; });
  S.items = d.items.map(function(it){
    var p2 = it.p.slice();
    while(p2.length < S.services.length) p2.push(p2[p2.length-1] || 0);
    return {id:newId("i"), name:it.name, big:!!it.big, p:p2.slice(0, S.services.length)};
  });
  fillForm();
  renderPresets();
  renderServices();
  renderItems();
  save();
}

function fillForm(){
  $("fName").value = S.name; $("fKind").value = S.kind; $("fSub").value = S.sub;
  $("fLead").value = S.lead; $("fPhone").value = S.wa ? ShopBuilder.displayPhone(S.wa) : "";
  $("fAddr").value = S.addr; $("fOpen").value = S.open; $("fClose").value = S.close;
  $("fFee").value = S.fee; $("fCurrency").value = S.currency; $("fColor").value = S.color;
  $("fEmoji").value = S.emoji; $("fItemWord").value = S.itemWord; $("fItemDef").value = S.itemDef;
  $("fItemsWord").value = S.itemsWord; $("fLoyal").value = S.loyalEvery; $("fGift").value = S.giftMax;
}

function renderPresets(){
  var box = $("presetChips");
  box.innerHTML = "";
  Object.keys(PRESETS).forEach(function(k){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (S.preset === k ? " on" : "");
    b.textContent = PRESETS[k].label;
    b.onclick = function(){ applyPreset(k); };
    box.appendChild(b);
  });
}

function renderServices(){
  var tb = $("serviceRows");
  tb.innerHTML = "";
  S.services.forEach(function(s, idx){
    var tr = document.createElement("tr");
    var td1 = document.createElement("td");
    var i1 = document.createElement("input");
    i1.type = "text"; i1.value = s.name; i1.maxLength = 20;
    i1.oninput = function(){ s.name = this.value; saveSoon(); };
    td1.appendChild(i1);
    var td2 = document.createElement("td");
    td2.className = "num";
    var i2 = document.createElement("input");
    i2.type = "number"; i2.min = 0; i2.max = 720; i2.value = s.hours;
    i2.oninput = function(){ s.hours = Math.max(0, Math.min(720, parseInt(this.value,10) || 0)); saveSoon(); };
    td2.appendChild(i2);
    var td3 = document.createElement("td");
    var del = document.createElement("button");
    del.type = "button"; del.className = "del"; del.textContent = "✕";
    del.title = "حذف الخدمة";
    del.onclick = function(){
      if(S.services.length <= 1){ flash("لازم خدمة واحدة على الأقل", "err"); return; }
      S.services.splice(idx, 1);
      S.items.forEach(function(it){ it.p.splice(idx, 1); });
      renderServices(); renderItems(); save();
    };
    td3.appendChild(del);
    tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
    tb.appendChild(tr);
  });
}

function renderItems(){
  var head = $("itemHead");
  head.innerHTML = "";
  var th0 = document.createElement("th");
  th0.textContent = "الصنف";
  th0.style.width = "34%";
  head.appendChild(th0);
  S.services.forEach(function(s){
    var th = document.createElement("th");
    th.textContent = "سعر " + (s.name || "—");
    head.appendChild(th);
  });
  var thBig = document.createElement("th");
  thBig.textContent = "وقت أطول";
  thBig.title = "بنود كبيرة بتاخد ٢٤ ساعة زيادة (زي اللحاف)";
  head.appendChild(thBig);
  var thDel = document.createElement("th");
  head.appendChild(thDel);

  var tb = $("itemRows");
  tb.innerHTML = "";
  S.items.forEach(function(it, idx){
    var tr = document.createElement("tr");
    var tdName = document.createElement("td");
    var inName = document.createElement("input");
    inName.type = "text"; inName.value = it.name; inName.maxLength = 30;
    inName.placeholder = "اسم الصنف";
    inName.oninput = function(){ it.name = this.value; saveSoon(); };
    tdName.appendChild(inName);
    tr.appendChild(tdName);

    S.services.forEach(function(s, si){
      var td = document.createElement("td");
      td.className = "num";
      var inp = document.createElement("input");
      inp.type = "number"; inp.min = 0; inp.max = 99999; inp.step = 1;
      inp.value = (it.p[si] === undefined ? 0 : it.p[si]);
      inp.oninput = function(){
        var v = parseInt(this.value, 10);
        it.p[si] = isNaN(v) ? 0 : Math.max(0, Math.min(99999, v));
        saveSoon();
      };
      td.appendChild(inp);
      tr.appendChild(td);
    });

    var tdBig = document.createElement("td");
    tdBig.style.textAlign = "center";
    var cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = !!it.big;
    cb.onchange = function(){ it.big = this.checked; saveSoon(); };
    tdBig.appendChild(cb);
    tr.appendChild(tdBig);

    var tdDel = document.createElement("td");
    var del = document.createElement("button");
    del.type = "button"; del.className = "del"; del.textContent = "✕";
    del.title = "حذف الصنف";
    del.onclick = function(){
      S.items.splice(idx, 1);
      if(!S.items.length) addItem("", []);
      renderItems(); save();
    };
    tdDel.appendChild(del);
    tr.appendChild(tdDel);
    tb.appendChild(tr);
  });
}

function addItem(name, prices){
  var p = [];
  S.services.forEach(function(s, i){ p.push(prices && prices[i] !== undefined ? prices[i] : (prices && prices[0] !== undefined ? prices[0] : 0)); });
  S.items.push({id:newId("i"), name:name || "", big:false, p:p});
}

/* ---------- رسائل ---------- */
function flash(text, kind){
  var box = $("outMsg");
  box.className = "msg show " + (kind || "info");
  box.textContent = text;
}
function clearFlash(){ $("outMsg").className = "msg"; $("outMsg").textContent = ""; }
function setState(t){ $("barState").textContent = t; }

/* ---------- حفظ مؤقت ---------- */
var saveT = null;
function saveSoon(){ clearTimeout(saveT); saveT = setTimeout(save, 400); }
function save(){
  try { localStorage.setItem(LS_KEY, JSON.stringify({s:S, seq:seq})); } catch(e){}
  setState("اتحفظ");
  setTimeout(function(){ setState("جاهز"); }, 1200);
}
function loadDraft(){
  try {
    var raw = localStorage.getItem(LS_KEY);
    if(!raw) return false;
    var o = JSON.parse(raw);
    if(!o || !o.s || !o.s.services || !o.s.services.length) return false;
    S = o.s;
    seq = o.seq || 100;
    return true;
  } catch(e){ return false; }
}

/* ---------- تجهيز الإعدادات للبناء ---------- */
function collect(){
  var name = String(S.name || "").trim();
  if(!name) throw new Error("اكتب اسم المحل الأول");
  var wa = ShopBuilder.normalizeWa(S.wa);
  if(wa.length < 8) throw new Error("اكتب رقم واتساب صح (زي 01012345678)");
  var services = S.services
    .map(function(s){ return {id:s.id, name:String(s.name||"").trim(), hours:Math.max(0, parseInt(s.hours,10)||0)}; })
    .filter(function(s){ return s.name; });
  if(!services.length) throw new Error("اكتب اسم خدمة واحدة على الأقل");
  var items = [];
  S.items.forEach(function(it){
    var nm = String(it.name || "").trim();
    if(!nm) return;
    var p = [];
    for(var i = 0; i < services.length; i++){
      var v = parseInt(it.p[i], 10);
      p.push(isNaN(v) || v < 0 ? 0 : v);
    }
    items.push({id:it.id, name:nm, big:!!it.big, p:p});
  });
  if(!items.length) throw new Error("ضيف صنف واحد على الأقل بسعره");
  if(!items.some(function(it){ return it.p.some(function(v){ return v > 0; }); }))
    throw new Error("مفيش صنف ليه سعر — اكتب أسعار الأصناف");

  return {
    name: name,
    sub: String(S.sub || "").trim(),
    kind: String(S.kind || "").trim(),
    lead: String(S.lead || "").trim(),
    emoji: String(S.emoji || "🧾").trim() || "🧾",
    wa: wa,
    addr: String(S.addr || "").trim(),
    open: Math.max(0, Math.min(23, parseInt(S.open, 10) || 0)),
    close: Math.max(1, Math.min(24, parseInt(S.close, 10) || 24)),
    fee: Math.max(0, Math.min(500, parseInt(S.fee, 10) || 0)),
    color: /^#[0-9a-f]{6}$/i.test(S.color) ? S.color : "#0d7490",
    currency: String(S.currency || "ج.م").trim() || "ج.م",
    itemWord: String(S.itemWord || "منتج").trim() || "منتج",
    itemDef: String(S.itemDef || "المنتج").trim() || "المنتج",
    itemsWord: String(S.itemsWord || "منتجات").trim() || "منتجات",
    loyalEvery: Math.max(0, Math.min(50, parseInt(S.loyalEvery, 10) || 0)),
    giftMax: Math.max(0, Math.min(9999, parseInt(S.giftMax, 10) || 0)),
    services: services,
    items: items
  };
}

/* ---------- التوليد ---------- */
function generate(){
  if(!TEMPLATE) throw new Error(TPL_ERR || "قالب الموقع لسه بيتحمّل — استنى ثانية وجرب تاني");
  var cfg = collect();
  var r = ShopBuilder.build(cfg, TEMPLATE);
  var checks = ShopBuilder.verify(cfg, r.html);
  var bad = checks.filter(function(c){ return !c.ok; });
  if(bad.length) throw new Error("النسخة فيها مشكلة: " + bad.map(function(c){ return c.label; }).join(" · "));
  return {cfg: cfg, html: r.html, checks: checks};
}

function waLink(cfg, kind){
  var txt = kind === "code" ? "عايز كود تفعيل لموقع: " + cfg.name : "عايز اشتراك أطول لموقع: " + cfg.name;
  return "https://wa.me/201010514811?text=" + encodeURIComponent(txt);
}
/* كود جاهز (من السيرفر أو من أدهم) */
function showCode(cfg, code){
  var box = $("codePanel");
  if(!box) return;
  var c = $("codeText");
  c.textContent = code;
  c.style.display = "block";
  var in30 = new Date(Date.now() + 30 * 86400000);
  $("codeNote").textContent = "كود التفعيل لمحل «" + cfg.name + "» — صالح للاستخدام لحد " + ShopBuilder.ymdLocal(in30) +
    "، والمدة بتبدأ من لحظة ما تحطه في الموقع (مش من النهاردة). الكود ده بيفتح نسخة المحل دي بس.";
  $("longerWa").href = waLink(cfg, "longer");
  $("longerWa").textContent = "مدة أطول / اشتراك";
  box.style.display = "block";
}
/* مفيش كود أوتوماتيك: الموقع بيتفتح بتجربة ٧ أيام، والاشتراك بكود من أدهم */
function showRequest(cfg){
  var box = $("codePanel");
  if(!box) return;
  var c = $("codeText");
  c.style.display = "none";
  $("codeNote").textContent = "موقعك جاهز ومقفول. أول ما تفتحه هتلاقي زرار «جرّب ٧ أيام مجانًا» — التجربة بتبدأ من ساعتها. " +
    "ولو عايز اشتراك أو مدة أطول، ابعتلنا اسم المحل على واتساب ونجهزلك كود التفعيل.";
  $("longerWa").href = waLink(cfg, "code");
  $("longerWa").textContent = "اطلب كود تفعيل على واتساب";
  box.style.display = "block";
}
function issueCode(cfg){
  var ep = window.LICENCE_SIGN_ENDPOINT || "";
  if(!ep){ showRequest(cfg); return Promise.resolve(); }
  return fetch(ep, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({shop: cfg.name, days: 7})
  }).then(function(r){
    if(!r.ok) throw new Error("sign " + r.status);
    return r.json();
  }).then(function(j){
    if(!j || !j.code) throw new Error("sign");
    showCode(cfg, j.code);
  }).catch(function(){ showRequest(cfg); });
}

function copyCode(){
  var t = $("codeText").textContent;
  if(!t) return;
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){ flash("الكود اتنسخ ✅", "ok"); })
      .catch(function(){ flash("النسخ مش شغال — علّم على الكود وانسخه بإيدك", "err"); });
  } else {
    flash("علّم على الكود وانسخه بإيدك", "info");
  }
}

function showChecks(checks){
  var ul = $("checks");
  ul.innerHTML = "";
  checks.forEach(function(c){
    var li = document.createElement("li");
    li.textContent = (c.ok ? "✓ " : "✕ ") + c.label;
    if(!c.ok) li.className = "bad";
    ul.appendChild(li);
  });
}

function doPreview(){
  clearFlash();
  try {
    var out = generate();
    showChecks(out.checks);
    $("frameBox").style.display = "block";
    $("preview").srcdoc = out.html;
    flash("دي معاينة موقعك — هتلاقي شاشة القفل فيها تجربة ٧ أيام وكود التفعيل. اسحب جوه الموبايل عشان تشوف باقي الصفحة.", "ok");
    $("frameBox").scrollIntoView({behavior:"smooth", block:"center"});
    return issueCode(out.cfg);
  } catch(e){
    flash(e.message, "err");
  }
}

function doDownload(){
  clearFlash();
  try {
    var out = generate();
    showChecks(out.checks);
    var blob = new Blob([out.html], {type:"text/html;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "index.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    flash("نزل ملف index.html (" + Math.round(out.html.length/1024) + " كيلوبايت) — ارفعه على GitHub Pages، وبعدها افتح اللينك واضغط «جرّب ٧ أيام».", "ok");
    issueCode(out.cfg);
  } catch(e){
    flash(e.message, "err");
  }
}

/* ---------- الربط ---------- */
function bindText(id, key, isNum){
  var el = $(id);
  el.addEventListener("input", function(){
    S[key] = isNum ? (parseInt(this.value, 10) || 0) : this.value;
    if(key === "name" || key === "wa") updatePublish();
    saveSoon();
  });
}

function initHours(){
  var o = $("fOpen"), c = $("fClose");
  for(var h = 0; h < 24; h++){
    var a = document.createElement("option");
    a.value = h; a.textContent = label24(h);
    o.appendChild(a);
  }
  for(var h2 = 1; h2 <= 24; h2++){
    var b = document.createElement("option");
    b.value = h2; b.textContent = label24(h2);
    c.appendChild(b);
  }
}
function label24(h){
  var m = ((h % 24) + 24) % 24;
  var suf = m < 12 ? "ص" : "م";
  var hh = m % 12; if(hh === 0) hh = 12;
  return hh + " " + suf;
}

function updatePublish(){
  var nm = String(S.name || "").trim() || "محل";
  var txt = "عايز موقع جاهز لمحل: " + nm + " — بياناته اتملت في المولّد.";
  $("publishWa").href = "https://wa.me/201010514811?text=" + encodeURIComponent(txt);
}

function bulkParse(text){
  var rows = [];
  String(text || "").split(/\r?\n/).forEach(function(line){
    var t = line.trim();
    if(!t) return;
    var m = t.match(/^(.*?)\s*(?:=|:|–|-)\s*(\d+)\s*$/);
    if(m && m[1].trim()) rows.push({name:m[1].trim(), price:parseInt(m[2],10)});
    else rows.push({name:t, price:0});
  });
  return rows;
}

/* ---------- التشغيل ---------- */
function init(){
  initHours();
  bindText("fName","name"); bindText("fKind","kind"); bindText("fSub","sub");
  bindText("fLead","lead"); bindText("fAddr","addr"); bindText("fCurrency","currency");
  bindText("fEmoji","emoji"); bindText("fItemWord","itemWord"); bindText("fItemDef","itemDef");
  bindText("fItemsWord","itemsWord");
  bindText("fFee","fee",true); bindText("fLoyal","loyalEvery",true); bindText("fGift","giftMax",true);
  bindText("fOpen","open",true); bindText("fClose","close",true);
  $("fPhone").addEventListener("input", function(){ S.wa = this.value; updatePublish(); saveSoon(); });
  $("fColor").addEventListener("input", function(){ S.color = this.value; saveSoon(); });

  $("addService").onclick = function(){
    if(S.services.length >= 6){ flash("٦ خدمات كتير — خليها ٦ بالكتير", "err"); return; }
    S.services.push({id:newId("s"), name:"خدمة " + (S.services.length+1), hours:12});
    S.items.forEach(function(it){ it.p.push(0); });
    renderServices(); renderItems(); save();
  };
  $("addItem").onclick = function(){ addItem("", []); renderItems(); save(); };
  $("bulkBtn").onclick = function(){ $("bulkBox").style.display = "block"; $("bulkText").focus(); };
  $("bulkClose").onclick = function(){ $("bulkBox").style.display = "none"; };
  $("bulkAdd").onclick = function(){
    var rows = bulkParse($("bulkText").value);
    if(!rows.length){ flash("مفيش أصناف في النص", "err"); return; }
    S.items = S.items.filter(function(it){ return String(it.name||"").trim(); });
    rows.forEach(function(r){ addItem(r.name, [r.price]); });
    $("bulkText").value = ""; $("bulkBox").style.display = "none";
    renderItems(); save();
    flash("اتضافت " + rows.length + " صنف", "ok");
  };
  $("copyCode").onclick = copyCode;
  $("previewBtn").onclick = doPreview;
  $("barPreview").onclick = doPreview;
  $("downloadBtn").onclick = doDownload;
  $("barDownload").onclick = doDownload;

  if(!loadDraft()) applyPreset("laundry");
  else { fillForm(); renderPresets(); renderServices(); renderItems(); }
  updatePublish();

  setState("بيحمّل القالب…");
  fetch("shop-template-locked.html", {cache:"no-store"})
    .then(function(r){
      if(!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    })
    .then(function(txt){
      if(txt.indexOf("@@SHOP-START@@") < 0 || txt.indexOf("@@SHOPNAME@@") < 0) throw new Error("الملف اللي رجع مش قالب الموقع المقفول");
      TEMPLATE = txt;
      setState("جاهز");
      flash("القالب محمّل — املا بياناتك واضغط «معاينة» أو «نزّل موقعك».", "info");
    })
    .catch(function(e){
      TPL_ERR = "مش قادر أحمّل قالب الموقع (shop-template-locked.html): " + e.message +
        " — لازم الصفحة تتفتح من لينك الموقع، مش ملف على الجهاز.";
      setState("القالب مش محمّل");
      flash(TPL_ERR, "err");
    });
}
init();
})();
