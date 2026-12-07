/* Brandsload demos: AI chat, shoppable video store, lead workflow. Load only when the visitor presses "Try the demo".
   Copy lives in I18N (en, fr, ar). Draft translations: have a native speaker review before launch. */
(function () {
  var d = document;
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var LANG = (d.documentElement.lang || "en").slice(0, 2);

  var I18N = {
    en: {
      hi: "Hi, I am the store assistant for this sample shop. Ask me anything, in English or Arabic.",
      assistant: "Store assistant", online: "Online", channel: "Channel", web: "Website", wa: "WhatsApp", send: "Send",
      qlabel: "Type a question", qph: "Type a question, or tap one above", typing: "Assistant is typing",
      chips: ["Where is my order?", "Do you ship to Riyadh?", "Can I return this?", "ما هي مدة التوصيل؟"],
      fallback: "I can help with orders, shipping, returns and stock. Try one of the questions below.",
      ctaChat: "Want this on your store?", ctaVideo: "Want video that sells on your store?", ctaFlow: "Want this running for your business?",
      book: "Book a call",
      mug: "Ceramic mug", bag: "Canvas tote", video: "Sample shoppable video", sample: "Sample video", shop: "Shop", cart: "Cart", checkout: "Checkout",
      product: "Product", add: "Add to cart", close: "Close", pause: "Pause video", play: "Play video",
      done: "Order placed (sample)", donep: "In your store, payment and shipping run here, and the order lands in your dashboard.",
      pick: "1. Pick a sample enquiry", watch: "2. Watch it run", run: "Run workflow", again: "Run again", enqs: "Sample enquiries",
      s1: "New enquiry arrives", s1d: "From the website form or WhatsApp", s2: "AI checks the fit", need: "Need", budget: "Budget", timing: "Timing",
      s3: "Lead is scored", s4: "Next step happens on its own",
      hot: "Hot", warm: "Warm", cold: "Cold"
    },
    fr: {
      hi: "Bonjour, je suis l'assistant de cette boutique d'exemple. Posez-moi vos questions, en français, en anglais ou en arabe.",
      assistant: "Assistant boutique", online: "En ligne", channel: "Canal", web: "Site web", wa: "WhatsApp", send: "Envoyer",
      qlabel: "Saisissez une question", qph: "Saisissez une question, ou touchez-en une ci-dessus", typing: "L'assistant écrit",
      chips: ["Où est ma commande ?", "Livrez-vous à Riyad ?", "Puis-je retourner un article ?", "ما هي مدة التوصيل؟"],
      fallback: "Je peux vous aider sur les commandes, la livraison, les retours et le stock. Essayez l'une des questions ci-dessous.",
      ctaChat: "Vous voulez ça sur votre boutique ?", ctaVideo: "Vous voulez de la vidéo qui vend sur votre boutique ?", ctaFlow: "Vous voulez ça pour votre entreprise ?",
      book: "Réserver un appel",
      mug: "Mug en céramique", bag: "Tote bag en toile", video: "Exemple de vidéo cliquable", sample: "Vidéo d'exemple", shop: "Acheter", cart: "Panier", checkout: "Payer",
      product: "Produit", add: "Ajouter au panier", close: "Fermer", pause: "Mettre la vidéo en pause", play: "Lire la vidéo",
      done: "Commande passée (exemple)", donep: "Dans votre boutique, le paiement et la livraison se font ici, et la commande arrive dans votre tableau de bord.",
      pick: "1. Choisissez une demande d'exemple", watch: "2. Regardez le flux", run: "Lancer le flux", again: "Relancer", enqs: "Demandes d'exemple",
      s1: "Une nouvelle demande arrive", s1d: "Depuis le formulaire du site ou WhatsApp", s2: "L'IA évalue l'adéquation", need: "Besoin", budget: "Budget", timing: "Délai",
      s3: "Le prospect est noté", s4: "L'étape suivante se fait toute seule",
      hot: "Chaud", warm: "Tiède", cold: "Froid"
    },
    ar: {
      hi: "أهلاً، أنا مساعد هذا المتجر التجريبي. اسألني أي شيء بالعربية أو الإنجليزية أو الفرنسية.",
      assistant: "مساعد المتجر", online: "متصل", channel: "القناة", web: "الموقع", wa: "واتساب", send: "إرسال",
      qlabel: "اكتب سؤالاً", qph: "اكتب سؤالاً، أو اختر واحداً من الأعلى", typing: "المساعد يكتب",
      chips: ["أين طلبي؟", "هل تشحنون إلى الرياض؟", "هل يمكنني إرجاع المنتج؟", "Do you ship to Dubai?"],
      fallback: "أستطيع مساعدتك في الطلبات والشحن والإرجاع والمخزون. جرّب أحد الأسئلة بالأسفل.",
      ctaChat: "تريد هذا على متجرك؟", ctaVideo: "تريد فيديو يبيع على متجرك؟", ctaFlow: "تريد هذا لعملك؟",
      book: "احجز مكالمة",
      mug: "كوب سيراميك", bag: "حقيبة قماشية", video: "فيديو تجريبي قابل للشراء", sample: "فيديو تجريبي", shop: "تسوّق", cart: "السلة", checkout: "إتمام الشراء",
      product: "المنتج", add: "أضف إلى السلة", close: "إغلاق", pause: "إيقاف الفيديو مؤقتاً", play: "تشغيل الفيديو",
      done: "تم الطلب (تجريبي)", donep: "في متجرك يتم الدفع والشحن هنا، ويصل الطلب إلى لوحة التحكم الخاصة بك.",
      pick: "1. اختر استفساراً تجريبياً", watch: "2. شاهد المسار يعمل", run: "شغّل المسار", again: "شغّل مجدداً", enqs: "استفسارات تجريبية",
      s1: "وصول استفسار جديد", s1d: "من نموذج الموقع أو واتساب", s2: "الذكاء الاصطناعي يفحص الملاءمة", need: "الحاجة", budget: "الميزانية", timing: "الموعد",
      s3: "تقييم العميل المحتمل", s4: "الخطوة التالية تتم تلقائياً",
      hot: "ساخن", warm: "فاتر", cold: "بارد"
    }
  };
  var L = I18N[LANG] || I18N.en;

  function consented() { try { return localStorage.getItem("bl-cookie") === "all"; } catch (e) { return false; } }
  function track(n, x) { if (consented()) (window.dataLayer = window.dataLayer || []).push({ event: n, detail: x || "", page: location.pathname }); }
  /* Escape text for HTML text AND attribute contexts */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function el(html) { var t = d.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  /* 3D layer: each demo mounts a small Three.js scene (loaded only now, on request) and feeds it events */
  var QV = (d.currentScript && d.currentScript.src.indexOf("?") > -1) ? d.currentScript.src.slice(d.currentScript.src.indexOf("?")) : "";
  function emit(stage, detail) { try { stage.dispatchEvent(new CustomEvent("bl3d", { detail: detail })); } catch (e) {} }
  function mount3d(kind, stage, opts) {
    var host = stage.querySelector(".d3");
    var c = navigator.connection;
    if (!host || (c && c.saveData)) { if (host) host.remove(); return Promise.resolve(false); }
    return import("./demo3d/demo3d.js" + QV).then(function (m) { return m.mount(kind, host, opts || {}); }).then(function (h) { stage._h3d = h; stage._k3d = [kind, opts || {}]; return true; }, function () { host.remove(); return false; });
  }
  var bk = d.querySelector('a[href$="book"]');
  var BOOK = bk && /^(\.\.\/)*book$/.test(bk.getAttribute("href")) ? bk.getAttribute("href") : "book";

  var ART = {
    mug: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="20" y="30" width="46" height="46" rx="9" fill="#0B63D6"/><path d="M66 40h8a10 10 0 010 22h-8" fill="none" stroke="#0B63D6" stroke-width="7"/><rect x="20" y="30" width="46" height="9" rx="4" fill="#8CC8FF"/></svg>',
    bag: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 38c0-14 8-22 20-22s20 8 20 22" fill="none" stroke="#0B1F3A" stroke-width="6" stroke-linecap="round"/><path d="M22 38h56l5 44a4 4 0 01-4 4H21a4 4 0 01-4-4z" fill="#8CC8FF"/><rect x="36" y="52" width="28" height="8" rx="4" fill="#0B1F3A"/></svg>'
  };

  function ctaBar(stage, text) {
    if (stage.querySelector(".dbar")) return;
    stage.appendChild(el('<div class="dbar"><span>' + esc(text) + '</span><a class="btn btn-primary btn-sm" href="' + BOOK + '" data-track="book_call" data-detail="demo-bar">' + esc(L.book) + '</a></div>'));
  }

  /* ============ 1. AI chat ============ */
  var KB = [
    { re: /order|track|where is|status|commande|suivi|où est|colis|طلب|شحنة|تتبع|وين|أين/i,
      en: "Order #SS-1042 left the warehouse today and arrives Thursday. Want the tracking link on WhatsApp?",
      fr: "La commande n° SS-1042 a quitté l'entrepôt aujourd'hui et arrive jeudi. Voulez-vous le lien de suivi sur WhatsApp ?",
      ar: "طلبك #SS-1042 خرج من المستودع اليوم وسيصلك يوم الخميس. هل تريد رابط التتبع على واتساب؟" },
    { re: /ship|deliver|dubai|riyadh|saudi|uae|cost|livr|expédi|riyad|délai|شحن|توصيل|الرياض|دبي|مدة/i,
      en: "Yes, we ship across the Gulf and Europe. Delivery takes 3 to 5 days, and shipping is free over $[amount].",
      fr: "Oui, nous livrons dans le Golfe et en Europe. La livraison prend 3 à 5 jours, et elle est gratuite au-delà de $[montant].",
      ar: "نعم، نشحن إلى دول الخليج وأوروبا. يستغرق التوصيل من 3 إلى 5 أيام، والشحن مجاني فوق $[المبلغ]." },
    { re: /return|refund|exchange|retour|rembours|échange|renvoy|استرجاع|ارجاع|إرجاع|استبدال/i,
      en: "You can return any item within 14 days. Share your order number and I will start the return now.",
      fr: "Vous pouvez retourner tout article sous 14 jours. Donnez-moi votre numéro de commande et je lance le retour maintenant.",
      ar: "يمكنك إرجاع أي منتج خلال 14 يوماً. أرسل لي رقم الطلب وسأبدأ الإرجاع الآن." },
    { re: /stock|size|colou?r|available|taille|couleur|disponible|مقاس|لون|متوفر/i,
      en: "Yes, the ceramic mug is in stock in three colours. Want me to add one to your cart?",
      fr: "Oui, le mug en céramique est en stock en trois coloris. Voulez-vous que j'en ajoute un à votre panier ?",
      ar: "نعم، كوب السيراميك متوفر بثلاثة ألوان. هل تريد أن أضيف واحداً إلى سلتك؟" },
    { re: /human|agent|person|talk|call|support|humain|conseiller|parler|appel|موظف|بشر|اكلم|أكلم|تحدث/i,
      en: "Of course. I will pass this to the team with the full conversation, so you do not repeat yourself.",
      fr: "Bien sûr. Je transmets la conversation complète à l'équipe, pour que vous n'ayez pas à vous répéter.",
      ar: "بالطبع. سأحوّل المحادثة كاملة إلى الفريق حتى لا تضطر لتكرار كلامك.", handoff: true }
  ];
  var FALLBACK = {
    en: "I can help with orders, shipping, returns and stock. Try one of the questions below.",
    fr: "Je peux vous aider sur les commandes, la livraison, les retours et le stock. Essayez l'une des questions ci-dessous.",
    ar: "أستطيع مساعدتك في الطلبات والشحن والإرجاع والمخزون. جرّب أحد الأسئلة بالأسفل."
  };

  function chatDemo(stage) {
    stage.innerHTML = '<div class="chat-ui"><div class="d3" aria-hidden="true"></div>' +
      '<div class="chat-top"><span class="av" aria-hidden="true"></span><div><b>' + esc(L.assistant) + '</b><small>' + esc(L.online) + '</small></div>' +
      '<div class="seg" role="group" aria-label="' + esc(L.channel) + '"><button type="button" aria-pressed="true" data-ch="web">' + esc(L.web) + '</button><button type="button" aria-pressed="false" data-ch="wa">' + esc(L.wa) + '</button></div></div>' +
      '<div class="demo-log" aria-live="polite"><div class="msg a" dir="auto" style="animation:none;opacity:1;transform:none">' + esc(L.hi) + '</div></div>' +
      '<div class="chips-row"></div>' +
      '<form class="chat-form"><label class="sr" for="chatq">' + esc(L.qlabel) + '</label><input id="chatq" autocomplete="off" placeholder="' + esc(L.qph) + '"><button class="btn btn-primary btn-sm" type="submit">' + esc(L.send) + '</button></form></div>';
    var ui = stage.querySelector(".chat-ui"), log = stage.querySelector(".demo-log"), chips = stage.querySelector(".chips-row"),
        form = stage.querySelector("form"), input = stage.querySelector("input"), busy = false;
    L.chips.forEach(function (c) {
      var b = el('<button type="button" class="qbtn" dir="auto"></button>'); b.textContent = c; chips.appendChild(b);
      b.addEventListener("click", function () { ask(c); });
    });
    stage.querySelectorAll(".seg button").forEach(function (b) {
      b.addEventListener("click", function () {
        stage.querySelectorAll(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        ui.classList.toggle("wa", b.dataset.ch === "wa"); track("demo_chat_channel", b.dataset.ch); emit(stage, { type: "channel", ch: b.dataset.ch });
      });
    });
    function say(cls, text, extra) {
      var m = el('<div class="msg ' + cls + '" dir="auto" style="animation:none;opacity:1;transform:none"></div>'); m.textContent = text;
      if (extra) m.appendChild(extra); log.appendChild(m); log.scrollTop = log.scrollHeight;
    }
    function ask(q) {
      if (busy || !q.trim()) return; busy = true; say("u", q); input.value = ""; emit(stage, { type: "user", text: q }); emit(stage, { type: "typing" });
      var rl = /[؀-ۿ]/.test(q) ? "ar" : (LANG === "ar" ? "en" : LANG), hit = null;
      KB.forEach(function (k) { if (!hit && k.re.test(q)) hit = k; });
      var typing = el('<div class="typing" aria-label="' + esc(L.typing) + '"><i></i><i></i><i></i></div>'); log.appendChild(typing); log.scrollTop = log.scrollHeight;
      setTimeout(function () {
        typing.remove();
        var text = hit ? hit[rl] : FALLBACK[rl], extra = null;
        if (hit && hit.handoff) extra = el('<div style="margin-top:8px"><a class="btn btn-primary btn-sm" href="' + BOOK + '" data-track="book_call" data-detail="demo-chat-handoff">' + esc(L.book) + '</a></div>');
        say("a", text, extra); emit(stage, { type: "bot", text: text }); busy = false; track("demo_chat_ask", hit ? "answered" : "fallback"); ctaBar(stage, L.ctaChat);
      }, reduce ? 50 : 900);
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    if (!stage.dataset.auto) input.focus({ preventScroll: true });
    mount3d("chat", stage, { greeting: L.hi });
  }

  /* ============ 2. Shoppable video store ============ */
  var ITEMS = [
    { id: "mug", price: 24, from: 1.5, to: 5.5 },
    { id: "bag", price: 32, from: 6.5, to: 10.5 }
  ];
  var LEN = 12;
  function videoDemo(stage) {
    var PAUSE = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>';
    stage.innerHTML = '<div class="vd"><div class="d3" aria-hidden="true"></div><div class="ph-frame" dir="ltr" role="group" aria-label="' + esc(L.video) + '">' +
      '<div class="scene"></div><div class="vprod" id="vprod"></div>' +
      '<div class="vtop"><div class="vprog"><i></i></div><button class="vpp" type="button" aria-label="' + esc(L.pause) + '">' + PAUSE + '</button></div>' +
      '<div class="vcap">' + esc(L.sample) + '</div>' +
      '<button class="vtag" type="button"><span dir="auto"><b></b><small class="num"></small></span><em>' + esc(L.shop) + '</em></button>' +
      '<button class="vcartbar" type="button"><span>' + esc(L.cart) + ' <b class="n">0</b></span><span>' + esc(L.checkout) + ' <span class="t num"></span></span></button>' +
      '<div class="sheet" role="dialog" aria-label="' + esc(L.product) + '"><button class="x" type="button" aria-label="' + esc(L.close) + '">×</button><div class="row"><span class="art"></span><div dir="auto"><b></b><small class="num"></small></div></div><button class="btn btn-primary" type="button">' + esc(L.add) + '</button></div>' +
      '<div class="vdone" role="status"><b dir="auto">' + esc(L.done) + '</b><p dir="auto">' + esc(L.donep) + '</p><a class="btn btn-sm" href="' + BOOK + '" data-track="book_call" data-detail="demo-video-done">' + esc(L.book) + '</a></div>' +
      '</div></div>';
    var fr = stage.querySelector(".ph-frame"), bar = fr.querySelector(".vprog i"), pp = fr.querySelector(".vpp"),
        tag = fr.querySelector(".vtag"), sheet = fr.querySelector(".sheet"), cartbar = fr.querySelector(".vcartbar"),
        done = fr.querySelector(".vdone"), prod = fr.querySelector("#vprod");
    var t = 0, playing = !reduce, cart = [], cur = null, timer;
    function render() {
      bar.style.width = (t / LEN * 100) + "%";
      var it = ITEMS.filter(function (i) { return t >= i.from && t < i.to; })[0] || null;
      if (it !== cur && !sheet.classList.contains("on")) {
        cur = it; prod.innerHTML = it ? ART[it.id] : ""; emit(stage, { type: "item", id: it ? it.id : null });
        tag.classList.toggle("on", !!it);
        if (it) { tag.querySelector("b").textContent = L[it.id]; tag.querySelector("small").textContent = "$" + it.price; }
      }
    }
    function tick() { if (playing && !sheet.classList.contains("on") && !done.classList.contains("on")) { t += 0.1; if (t >= LEN) t = 0; render(); } }
    function setPlay(v) {
      playing = v; fr.classList.toggle("paused", !v); emit(stage, { type: v ? "play" : "pause" });
      pp.setAttribute("aria-label", v ? L.pause : L.play); pp.innerHTML = v ? PAUSE : PLAY;
    }
    pp.addEventListener("click", function () { setPlay(!playing); });
    tag.addEventListener("click", function () {
      if (!cur) return; track("demo_video_tag", cur.id);
      var it = cur; sheet.querySelector(".art").innerHTML = ART[it.id]; sheet.querySelector("b").textContent = L[it.id]; sheet.querySelector("small").textContent = "$" + it.price;
      sheet.dataset.id = it.id; sheet.classList.add("on"); sheet.querySelector(".btn").focus();
    });
    sheet.querySelector(".x").addEventListener("click", function () { sheet.classList.remove("on"); });
    sheet.querySelector(".btn").addEventListener("click", function () {
      var it = ITEMS.filter(function (i) { return i.id === sheet.dataset.id; })[0]; cart.push(it);
      sheet.classList.remove("on"); cartbar.classList.add("on");
      cartbar.querySelector(".n").textContent = cart.length;
      cartbar.querySelector(".t").textContent = "$" + cart.reduce(function (a, b) { return a + b.price; }, 0);
      track("demo_video_add", it.id); emit(stage, { type: "add", id: it.id, count: cart.length }); ctaBar(stage, L.ctaVideo);
    });
    cartbar.addEventListener("click", function () { done.classList.add("on"); track("demo_video_checkout", String(cart.length)); emit(stage, { type: "checkout" }); });
    t = 2; setPlay(playing); render();
    mount3d("video", stage, { prices: { mug: "$24", bag: "$32" } }).then(function (ok) { if (ok) { emit(stage, { type: "item", id: cur ? cur.id : null }); if (!playing) emit(stage, { type: "pause" }); } });
    timer = setInterval(function () { if (!d.body.contains(fr)) clearInterval(timer); else tick(); }, 100);
  }

  /* ============ 3. Lead workflow ============ */
  var LEADS = {
    en: [
      { label: "Restaurant owner wants online ordering, budget about $3,000, needs it this month.", need: "Online ordering", budget: "About $3,000", timing: "This month", score: "hot", why: "Clear need, budget and deadline.", action: "Booking link sent on WhatsApp. Owner notified." },
      { label: "Agency owner asks about white-label website modernization for five clients.", need: "White-label websites", budget: "Several projects", timing: "Next month", score: "warm", why: "Good fit, timing not fixed.", action: "Partner details sent. Call suggested this week." },
      { label: "Student asks for a free website for a class project.", need: "Free website", budget: "None", timing: "Unknown", score: "cold", why: "No budget for a paid service.", action: "Polite reply with the price list. Added to the newsletter." }],
    fr: [
      { label: "Un restaurateur veut la commande en ligne, budget d'environ 3 000 $, pour ce mois-ci.", need: "Commande en ligne", budget: "Environ 3 000 $", timing: "Ce mois-ci", score: "hot", why: "Besoin, budget et échéance clairs.", action: "Lien de réservation envoyé sur WhatsApp. Le propriétaire est prévenu." },
      { label: "Le dirigeant d'une agence demande la modernisation de sites en marque blanche pour cinq clients.", need: "Sites en marque blanche", budget: "Plusieurs projets", timing: "Le mois prochain", score: "warm", why: "Bonne adéquation, échéance non fixée.", action: "Détails partenaires envoyés. Appel proposé cette semaine." },
      { label: "Un étudiant demande un site gratuit pour un projet de cours.", need: "Site gratuit", budget: "Aucun", timing: "Inconnu", score: "cold", why: "Pas de budget pour un service payant.", action: "Réponse courtoise avec la grille tarifaire. Ajouté à la newsletter." }],
    ar: [
      { label: "صاحب مطعم يريد الطلب عبر الإنترنت، ميزانيته نحو ⁦$3,000⁩، ويحتاجه هذا الشهر.", need: "الطلب عبر الإنترنت", budget: "نحو ⁦$3,000⁩", timing: "هذا الشهر", score: "hot", why: "حاجة وميزانية وموعد واضح.", action: "أُرسل رابط الحجز عبر واتساب. تم إشعار المالك." },
      { label: "صاحب وكالة يسأل عن تحديث مواقع بعلامة بيضاء لخمسة عملاء.", need: "مواقع بعلامة بيضاء", budget: "عدة مشاريع", timing: "الشهر القادم", score: "warm", why: "ملاءمة جيدة، والموعد غير محدد.", action: "أُرسلت تفاصيل الشراكة. اقتراح مكالمة هذا الأسبوع." },
      { label: "طالب يطلب موقعاً مجانياً لمشروع دراسي.", need: "موقع مجاني", budget: "لا شيء", timing: "غير معروف", score: "cold", why: "لا توجد ميزانية لخدمة مدفوعة.", action: "رد مهذب مع قائمة الأسعار. أُضيف إلى النشرة البريدية." }]
  };
  function flowDemo(stage) {
    var leads = LEADS[LANG] || LEADS.en;
    stage.innerHTML = '<div class="d3" aria-hidden="true"></div><div class="fl"><div><h4>' + esc(L.pick) + '</h4><div class="enq" role="group" aria-label="' + esc(L.enqs) + '"></div><button class="btn btn-primary btn-sm" type="button" data-run>' + esc(L.run) + '</button></div>' +
      '<div><h4>' + esc(L.watch) + '</h4><div class="steps2" aria-live="polite"></div></div></div>';
    var enq = stage.querySelector(".enq"), steps = stage.querySelector(".steps2"), run = stage.querySelector("[data-run]"), sel = 0, tmr = [];
    mount3d("flow", stage, {});
    leads.forEach(function (l, i) {
      var b = el('<button type="button" class="opt" aria-pressed="' + (i === 0) + '"></button>'); b.textContent = l.label; enq.appendChild(b);
      b.addEventListener("click", function () { sel = i; enq.querySelectorAll(".opt").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); reset(); emit(stage, { type: "select", score: l.score }); });
    });
    function reset() { tmr.forEach(clearTimeout); tmr = []; steps.innerHTML = ""; run.disabled = false; run.textContent = L.run; emit(stage, { type: "reset" }); }
    run.addEventListener("click", function () {
      reset(); run.disabled = true; track("demo_flow_run", leads[sel].score);
      emit(stage, { type: "start", score: leads[sel].score, steps: [L.s1, L.s2, L.s3, L.s4] });
      var l = leads[sel], rows = [
        [L.s1, esc(L.s1d)],
        [L.s2, "<b>" + esc(L.need) + ":</b> " + esc(l.need) + " · <b>" + esc(L.budget) + ":</b> " + esc(l.budget) + " · <b>" + esc(L.timing) + ":</b> " + esc(l.timing)],
        [L.s3, '<span class="score ' + l.score + '">' + esc(L[l.score]) + "</span>" + esc(l.why)],
        [L.s4, esc(l.action)]
      ];
      rows.forEach(function (r, i) {
        var s = el('<div class="step"><i>' + (i + 1) + "</i><div>" + esc(r[0]) + "<small>" + r[1] + "</small></div></div>"); steps.appendChild(s);
        tmr.push(setTimeout(function () { s.classList.add("on"); emit(stage, { type: "step", i: i }); if (i === rows.length - 1) { emit(stage, { type: "done", score: l.score }); run.disabled = false; run.textContent = L.again; ctaBar(stage, L.ctaFlow); } }, reduce ? 0 : 700 + i * 900));
      });
    });
  }

  /* Wire the buttons: demos load only when requested */
  var MAP = { chat: chatDemo, video: videoDemo, flow: flowDemo };
  /* Switching tabs frees the hidden demo's WebGL scene; opening it again rebuilds the scene and replays what already happened */
  function replay(st) {
    var kind = st.dataset.kind, log, ui;
    if (kind === "chat") {
      ui = st.querySelector(".chat-ui"); if (!ui) return;
      emit(st, { type: "channel", ch: ui.classList.contains("wa") ? "wa" : "web" });
      st.querySelectorAll(".demo-log .msg").forEach(function (m, i) {
        if (i === 0) return; var t = m.childNodes[0] ? m.childNodes[0].textContent : "";
        if (t) emit(st, { type: m.classList.contains("u") ? "user" : "bot", text: t });
      });
    } else if (kind === "video") {
      var tag = st.querySelector(".vtag"), n = parseInt((st.querySelector(".vcartbar .n") || {}).textContent, 10) || 0;
      if (n) emit(st, { type: "add", id: "mug", count: n });
      else if (tag && tag.classList.contains("on")) emit(st, { type: "item", id: tag.querySelector("b") && tag.querySelector("b").textContent === L.bag ? "bag" : "mug" });
      if (st.querySelector(".ph-frame.paused")) emit(st, { type: "pause" });
    } else if (kind === "flow") {
      var on = st.querySelectorAll(".steps2 .step.on").length, opts = st.querySelectorAll(".enq .opt"), sel = 0, lead;
      opts.forEach(function (o, i) { if (o.getAttribute("aria-pressed") === "true") sel = i; });
      lead = (LEADS[LANG] || LEADS.en)[sel];
      if (lead) emit(st, { type: "select", score: lead.score });
      if (on && lead) {
        emit(st, { type: "start", score: lead.score, steps: [L.s1, L.s2, L.s3, L.s4] });
        for (var i = 0; i < on; i++) emit(st, { type: "step", i: i });
        if (on === 4) emit(st, { type: "done", score: lead.score });
      }
    }
  }
  function sync3d() {
    d.querySelectorAll(".demo-stage").forEach(function (st) {
      var panel = st.closest(".demo"), hidden = !!(panel && panel.hidden);
      if (hidden && st._h3d) { try { st._h3d.dispose(); } catch (e) {} st._h3d = null; st._off = true; }
      else if (!hidden && st._off && st._k3d) { st._off = false; mount3d(st._k3d[0], st, st._k3d[1]).then(function (ok) { if (ok) replay(st); }); }
    });
  }
  /* Demos start by themselves: the open one when the section is reached, each other one when its tab opens */
  function autoStart() {
    var b = d.querySelector(".demo:not([hidden]) [data-demo]");
    if (!b || b.dataset.started) return;
    b.dataset.started = "1"; var st = b.closest(".demo-stage"); if (st) st.dataset.auto = "1"; b.click();
  }
  var demoSec = d.getElementById("demos");
  if (demoSec) {
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) autoStart(); }, { rootMargin: "300px 0px" }).observe(demoSec);
    else setTimeout(autoStart, 0);
    demoSec.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('[role="tab"]')) setTimeout(function () { autoStart(); sync3d(); }, 60); });
    /* on phones, the fixed Book bar steps aside while the demos are on screen so it never covers a demo control */
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { d.body.classList.toggle("demo-view", en.some(function (e) { return e.isIntersecting; })); }, { rootMargin: "-10% 0px -10% 0px" }).observe(demoSec);
  }
  d.querySelectorAll("[data-demo]").forEach(function (b) {
    b.addEventListener("click", function () {
      var kind = b.dataset.demo, stage = b.closest(".demo-stage");
      b.classList.add("loading"); track("demo_start", kind);
      setTimeout(function () { MAP[kind](stage); }, reduce ? 0 : 500);
    });
  });
})();
