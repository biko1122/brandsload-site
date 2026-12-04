"""Privacy policy, Terms and Cookie policy in English, French and Arabic.
DRAFTS written from what the site actually does today. They are not legal advice: the founders and a lawyer
must fill the [bracketed] facts (legal entity, address, law, providers) and review before launch."""

UPDATED = "2026-12-04"

PH = {
    "en": dict(entity="[legal entity name]", addr="[registered address]", mail="[privacy email address]", law="[governing law and courts: to be confirmed]",
               host="[hosting provider]", book="[booking tool, for example Calendly]", analytics="[analytics tool]", form="[email or form provider]", keep="[retention period]"),
    "fr": dict(entity="[raison sociale]", addr="[adresse du siège]", mail="[adresse e-mail confidentialité]", law="[droit applicable et tribunaux : à confirmer]",
               host="[hébergeur]", book="[outil de réservation, par exemple Calendly]", analytics="[outil d'analyse]", form="[fournisseur d'e-mail ou de formulaire]", keep="[durée de conservation]"),
    "ar": dict(entity="[اسم الكيان القانوني]", addr="[العنوان المسجّل]", mail="[البريد الإلكتروني للخصوصية]", law="[القانون الواجب التطبيق والمحاكم: يُؤكَّد لاحقاً]",
               host="[مزوّد الاستضافة]", book="[أداة الحجز، مثل Calendly]", analytics="[أداة التحليلات]", form="[مزوّد البريد أو النماذج]", keep="[مدة الاحتفاظ]"),
}

def _doc(kind, lang):
    p = PH[lang]
    D = {}
    # ------------------------------------------------------------------ PRIVACY
    D["privacy", "en"] = dict(
        title="Privacy policy | Brandsload", desc="How Brandsload collects, uses and protects your personal data, and the rights you have over it.",
        h1="Privacy policy", lead="We collect as little as we can. This page explains what, why, and what you can do about it.",
        sections=[
        ("Who we are", [f"Brandsload (“we”) is operated by {p['entity']}, {p['addr']}. You can reach us about privacy at {p['mail']}.",
                        "This policy covers this website only. Companies run by our founders and linked from the Work page have their own policies."]),
        ("What we collect", [("ul", [
            f"What you send us: your name, email address and message if you use the contact form, details you give when booking a call through {p['book']}, and messages you send us on WhatsApp (handled by WhatsApp under its own terms).",
            f"Technical data: your IP address, browser and the pages requested, kept in server logs by our hosting provider {p['host']} for security and reliability.",
            f"Usage statistics, only if you accept: clicks on Book a call, WhatsApp, price labels and demos, and completed bookings, measured with {p['analytics']}.",
            "On your device: your light or dark theme choice and your cookie choice. These are needed for the site to work as you asked."]),
            "The demos on our homepage run in your browser. What you type into them is not sent to us."]),
        ("How we use it, and why we may", [("ul", [
            "To answer your question, book your call and prepare a quote. Basis: taking steps at your request before a contract, and our legitimate interest in running our business.",
            "To keep the site secure and working. Basis: legitimate interest.",
            "To understand which pages help visitors and improve the site. Basis: your consent, which you can withdraw at any time.",
            "To meet legal duties, such as tax and accounting records. Basis: legal obligation."]),
            "We do not sell your personal data. We do not make decisions about you by automated means that have legal or similarly significant effects."]),
        ("Who we share it with", [f"Only with service providers that help us run the site and our business, such as hosting ({p['host']}), email or forms ({p['form']}), booking ({p['book']}) and analytics ({p['analytics']}), under agreements that limit their use of your data. We may also share data where the law requires it, or with a successor if our business is sold."]),
        ("Third-party services on this site", [("ul", [
            f"{p['book']}: when you open the booking calendar, that provider handles your booking details under its own policy.",
            "WhatsApp: links open WhatsApp, run by Meta. Your use of it is subject to its terms and policy.",
            "Links to other websites: we are not responsible for their content or privacy practices."])]),
        ("Transfers outside your country", ["Some providers may process data in other countries. Where the law requires it, we use safeguards such as standard contractual clauses."]),
        ("How long we keep it", [f"Enquiries and booking details: as long as needed to respond and, if we work together, for the length of the contract and the period the law requires, then no more than {p['keep']}. Server logs and statistics: {p['keep']}. We delete or anonymise data we no longer need."]),
        ("Your rights", ["Depending on where you live, you may have the right to access your data, correct it, delete it, restrict or object to its use, receive it in a portable format, and withdraw consent at any time. You may also complain to your local data protection authority.",
                         f"To use any right, write to {p['mail']}. We reply within the time the law sets, normally one month."]),
        ("Cookies and similar storage", ["You can change your choice at any time by clearing this site’s data in your browser, which shows the cookie notice again. Without your consent, only the two items listed above are kept on your device."]),
        ("Security", ["We use reasonable technical and organisational measures to protect your data, such as encrypted connections. No method of transmission or storage is completely secure."]),
        ("Children", ["This site is for businesses and is not directed at children under 16. We do not knowingly collect their data."]),
        ("Changes to this policy", [f"We will post changes here and update the date at the top. Last updated: {UPDATED}."]),
        ("Contact", [f"{p['entity']}, {p['addr']}. Email: {p['mail']}."]),
        ])
    D["privacy", "fr"] = dict(
        title="Politique de confidentialité | Brandsload", desc="Comment Brandsload collecte, utilise et protège vos données personnelles, et les droits dont vous disposez.",
        h1="Politique de confidentialité", lead="Nous collectons le strict minimum. Cette page explique quoi, pourquoi, et ce que vous pouvez faire.",
        sections=[
        ("Qui sommes-nous", [f"Brandsload (« nous ») est exploité par {p['entity']}, {p['addr']}. Pour toute question de confidentialité : {p['mail']}.",
                             "Cette politique ne concerne que ce site. Les entreprises dirigées par nos fondateurs et citées sur la page Réalisations ont leurs propres politiques."]),
        ("Ce que nous collectons", [("ul", [
            f"Ce que vous nous envoyez : votre nom, votre adresse e-mail et votre message si vous utilisez le formulaire de contact, les informations données lors de la réservation d'un appel via {p['book']}, et les messages envoyés sur WhatsApp (traités par WhatsApp selon ses propres conditions).",
            f"Données techniques : votre adresse IP, votre navigateur et les pages demandées, conservées dans les journaux du serveur par notre hébergeur {p['host']} pour la sécurité et la fiabilité.",
            f"Statistiques d'usage, uniquement si vous acceptez : clics sur Réserver un appel, WhatsApp, les étiquettes de prix et les démos, et réservations effectuées, mesurés avec {p['analytics']}.",
            "Sur votre appareil : votre choix de thème clair ou sombre et votre choix en matière de cookies. Ils sont nécessaires pour que le site fonctionne comme vous l'avez demandé."]),
            "Les démos de notre page d'accueil s'exécutent dans votre navigateur. Ce que vous y saisissez ne nous est pas envoyé."]),
        ("Pourquoi nous les utilisons, et sur quelle base", [("ul", [
            "Pour répondre à votre question, réserver votre appel et préparer un devis. Base : mesures précontractuelles prises à votre demande et notre intérêt légitime à gérer notre activité.",
            "Pour assurer la sécurité et le bon fonctionnement du site. Base : intérêt légitime.",
            "Pour comprendre quelles pages aident les visiteurs et améliorer le site. Base : votre consentement, que vous pouvez retirer à tout moment.",
            "Pour respecter nos obligations légales, comme les écritures fiscales et comptables. Base : obligation légale."]),
            "Nous ne vendons pas vos données personnelles. Nous ne prenons aucune décision automatisée vous concernant produisant des effets juridiques ou significatifs similaires."]),
        ("Avec qui nous les partageons", [f"Uniquement avec des prestataires qui nous aident à faire fonctionner le site et notre activité, comme l'hébergement ({p['host']}), l'e-mail ou les formulaires ({p['form']}), la réservation ({p['book']}) et l'analyse ({p['analytics']}), dans le cadre d'accords limitant l'usage de vos données. Nous pouvons aussi les communiquer si la loi l'exige, ou à un successeur en cas de cession de notre activité."]),
        ("Services tiers sur ce site", [("ul", [
            f"{p['book']} : lorsque vous ouvrez le calendrier de réservation, ce prestataire traite vos informations de réservation selon sa propre politique.",
            "WhatsApp : les liens ouvrent WhatsApp, exploité par Meta. Son usage est soumis à ses conditions et à sa politique.",
            "Liens vers d'autres sites : nous ne sommes pas responsables de leur contenu ni de leurs pratiques de confidentialité."])]),
        ("Transferts hors de votre pays", ["Certains prestataires peuvent traiter des données dans d'autres pays. Lorsque la loi l'exige, nous appliquons des garanties comme les clauses contractuelles types."]),
        ("Durée de conservation", [f"Demandes et réservations : le temps nécessaire pour répondre et, si nous travaillons ensemble, pendant la durée du contrat et la période exigée par la loi, puis au plus {p['keep']}. Journaux serveur et statistiques : {p['keep']}. Nous supprimons ou anonymisons les données devenues inutiles."]),
        ("Vos droits", ["Selon votre lieu de résidence, vous pouvez avoir le droit d'accéder à vos données, de les rectifier, de les supprimer, d'en limiter l'usage ou de vous y opposer, de les recevoir dans un format portable et de retirer votre consentement à tout moment. Vous pouvez aussi saisir votre autorité locale de protection des données.",
                        f"Pour exercer un droit, écrivez à {p['mail']}. Nous répondons dans le délai légal, en général un mois."]),
        ("Cookies et stockage similaire", ["Vous pouvez modifier votre choix à tout moment en effaçant les données de ce site dans votre navigateur, ce qui affiche à nouveau l’avis sur les cookies. Sans votre consentement, seuls les deux éléments ci-dessus sont conservés sur votre appareil."]),
        ("Sécurité", ["Nous appliquons des mesures techniques et organisationnelles raisonnables pour protéger vos données, comme des connexions chiffrées. Aucune méthode de transmission ou de stockage n'est totalement sûre."]),
        ("Enfants", ["Ce site s'adresse aux entreprises et non aux enfants de moins de 16 ans. Nous ne collectons pas sciemment leurs données."]),
        ("Modifications de cette politique", [f"Nous publierons les modifications ici et mettrons à jour la date en haut de page. Dernière mise à jour : {UPDATED}."]),
        ("Contact", [f"{p['entity']}, {p['addr']}. E-mail : {p['mail']}."]),
        ])
    D["privacy", "ar"] = dict(
        title="سياسة الخصوصية | براندزلود", desc="كيف تجمع براندزلود بياناتك الشخصية وتستخدمها وتحميها، وما هي حقوقك بشأنها.",
        h1="سياسة الخصوصية", lead="نجمع أقل قدر ممكن من البيانات. توضّح هذه الصفحة ماذا نجمع ولماذا وما الذي يمكنك فعله.",
        sections=[
        ("من نحن", [f"يُدار موقع براندزلود («نحن») بواسطة {p['entity']}، {p['addr']}. للتواصل بشأن الخصوصية: {p['mail']}.",
                    "تسري هذه السياسة على هذا الموقع فقط. الشركات التي يديرها مؤسسونا والمرتبطة في صفحة أعمالنا لها سياساتها الخاصة."]),
        ("ما الذي نجمعه", [("ul", [
            f"ما ترسله إلينا: اسمك وبريدك الإلكتروني ورسالتك إذا استخدمت نموذج التواصل، وما تقدّمه عند حجز مكالمة عبر {p['book']}، والرسائل التي ترسلها عبر واتساب (يعالجها واتساب وفق شروطه).",
            f"بيانات تقنية: عنوان IP والمتصفح والصفحات المطلوبة، تُحفظ في سجلات الخادم لدى مزوّد الاستضافة {p['host']} لأغراض الأمان والموثوقية.",
            f"إحصاءات الاستخدام، فقط إذا وافقت: النقرات على احجز مكالمة وواتساب وأسعار الخدمات والعروض التجريبية، والحجوزات المكتملة، وتُقاس عبر {p['analytics']}.",
            "على جهازك: اختيارك للوضع الفاتح أو الداكن واختيارك بشأن ملفات تعريف الارتباط. وهي لازمة ليعمل الموقع كما طلبت."]),
            "تعمل العروض التجريبية في صفحتنا الرئيسية داخل متصفحك. ما تكتبه فيها لا يُرسل إلينا."]),
        ("كيف نستخدمها ولماذا يحق لنا ذلك", [("ul", [
            "للرد على سؤالك وحجز مكالمتك وإعداد عرض سعر. الأساس: اتخاذ خطوات بناءً على طلبك قبل التعاقد، ومصلحتنا المشروعة في إدارة عملنا.",
            "للحفاظ على أمان الموقع وسلامة عمله. الأساس: المصلحة المشروعة.",
            "لمعرفة الصفحات المفيدة للزوار وتحسين الموقع. الأساس: موافقتك، ويمكنك سحبها في أي وقت.",
            "للوفاء بالتزاماتنا القانونية مثل السجلات الضريبية والمحاسبية. الأساس: الالتزام القانوني."]),
            "لا نبيع بياناتك الشخصية. ولا نتخذ بشأنك قرارات آلية لها أثر قانوني أو أثر مماثل."]),
        ("مع من نشاركها", [f"فقط مع مزوّدي الخدمات الذين يساعدوننا في تشغيل الموقع وأعمالنا، مثل الاستضافة ({p['host']}) والبريد أو النماذج ({p['form']}) والحجز ({p['book']}) والتحليلات ({p['analytics']})، بموجب اتفاقيات تقيّد استخدامهم لبياناتك. وقد نشاركها إذا ألزمنا القانون، أو مع خلف قانوني عند بيع نشاطنا."]),
        ("خدمات الأطراف الثالثة في هذا الموقع", [("ul", [
            f"{p['book']}: عند فتح تقويم الحجز يعالج هذا المزوّد بيانات حجزك وفق سياسته الخاصة.",
            "واتساب: تفتح الروابط واتساب الذي تديره Meta، ويخضع استخدامك له لشروطه وسياسته.",
            "روابط لمواقع أخرى: لسنا مسؤولين عن محتواها أو ممارساتها في الخصوصية."])]),
        ("النقل خارج بلدك", ["قد يعالج بعض المزوّدين البيانات في دول أخرى. وحيث يقتضي القانون نطبّق ضمانات مثل البنود التعاقدية النموذجية."]),
        ("مدة الاحتفاظ بالبيانات", [f"الاستفسارات وبيانات الحجز: للمدة اللازمة للرد، وإذا عملنا معاً فطوال مدة العقد والفترة التي يفرضها القانون، ثم لا تزيد على {p['keep']}. سجلات الخادم والإحصاءات: {p['keep']}. نحذف البيانات التي لم نعد بحاجة إليها أو نجعلها مجهولة الهوية."]),
        ("حقوقك", ["بحسب مكان إقامتك، قد يحق لك الاطلاع على بياناتك وتصحيحها وحذفها وتقييد استخدامها أو الاعتراض عليه، والحصول عليها بصيغة قابلة للنقل، وسحب موافقتك في أي وقت. ويحق لك أيضاً تقديم شكوى إلى جهة حماية البيانات المحلية.",
                  f"لممارسة أي حق راسلنا على {p['mail']}. نرد خلال المدة التي يحددها القانون، وعادةً شهر واحد."]),
        ("ملفات تعريف الارتباط والتخزين المشابه", ["يمكنك تغيير اختيارك في أي وقت بمسح بيانات هذا الموقع من متصفحك، فيظهر إشعار ملفات تعريف الارتباط من جديد. وبدون موافقتك لا يُحفظ على جهازك سوى العنصرين المذكورين أعلاه."]),
        ("الأمان", ["نطبّق تدابير تقنية وتنظيمية معقولة لحماية بياناتك، مثل الاتصالات المشفّرة. لا توجد طريقة نقل أو تخزين آمنة تماماً."]),
        ("الأطفال", ["هذا الموقع موجّه للشركات وليس للأطفال دون 16 عاماً، ولا نجمع بياناتهم عن علم."]),
        ("تعديلات هذه السياسة", [f"سننشر أي تعديل هنا ونحدّث التاريخ في أعلى الصفحة. آخر تحديث: {UPDATED}."]),
        ("التواصل", [f"{p['entity']}، {p['addr']}. البريد الإلكتروني: {p['mail']}."]),
        ])
    return D[kind, lang]


def render(kind, lang):
    """Return the HTML body for one legal document in one language (wrapped so the page translator leaves it alone)."""
    import html as H
    d = _doc(kind, lang)
    upd = {"en": "Last updated", "fr": "Dernière mise à jour", "ar": "آخر تحديث"}[lang]
    out = [f'<!--nt--><section class="hero"><div class="wrap"><h1 style="font-size:clamp(2.2rem,5.5vw,3.8rem)">{H.escape(d["h1"])}</h1><p class="lead">{H.escape(d["lead"])}</p><p class="num" style="color:var(--muted);font-weight:600">{upd}: {UPDATED}</p></div></section>',
           '<section class="section" style="padding-top:8px"><div class="wrap"><div class="legal">']
    for n, (h2, items) in enumerate(d["sections"], 1):
        out.append(f'<h2>{n}. {H.escape(h2)}</h2>')
        for it in items:
            if isinstance(it, tuple): out.append("<ul>" + "".join(f"<li>{H.escape(x)}</li>" for x in it[1]) + "</ul>")
            else: out.append(f"<p>{H.escape(it)}</p>")
    out.append('</div></div></section><!--/nt-->')
    return "".join(out)

META = {k: {l: (_doc(k, l)["title"], _doc(k, l)["desc"]) for l in ("en", "fr", "ar")} for k in ("privacy",)}
