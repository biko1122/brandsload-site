"""French and Arabic copy for the Brandsload site, plus rules for composed strings (prices, titles, cards).
DRAFT translations: the founders should have a native speaker review them before launch.
Keys are the exact English strings in the generated HTML. translate_html() reports anything missing."""
import re, html, json

# English -> (French, Arabic)
T = {
# ---- editorial home (Figma design) ----
"brandsload": ("brandsload", "brandsload"),
"Choose what to build next.": ("Choisissez ce que vous voulez construire.", "اختر ما تريد بناءه."),
"Six services with upfront pricing and clear delivery timelines.": ("Six services, avec des prix affichés et des délais de livraison clairs.", "ست خدمات بأسعار معلنة ومواعيد تسليم واضحة."),
"Not sure which service fits your project?": ("Vous hésitez sur le service adapté à votre projet ?", "لست متأكداً أي خدمة تناسب مشروعك؟"),
"From Idea to Startup": ("De l'idée à la startup", "من الفكرة إلى شركة ناشئة"),
"in 30 Days.": ("en 30 jours.", "في 30 يوماً."),
"Only need the build?": ("Seulement besoin du développement ?", "تحتاج إلى التنفيذ فقط؟"),
"See it in action.": ("Voyez-le en action.", "شاهده وهو يعمل."),
"Want to see how this would work for your business?": ("Envie de voir ce que cela donnerait pour votre entreprise ?", "تريد أن ترى كيف يعمل هذا في شركتك؟"),
"Selected work.": ("Réalisations choisies.", "أعمال مختارة."),
"Process": ("Méthode", "طريقة العمل"),
"How we work.": ("Comment nous travaillons.", "كيف نعمل."),
"Start with a short conversation. Know the cost before we build.": ("Commencez par un court échange. Vous connaissez le prix avant le début du travail.", "ابدأ بمحادثة قصيرة. اعرف التكلفة قبل أن نبدأ البناء."),
"Start with a 15-minute conversation.": ("Commencez par un échange de 15 minutes.", "ابدأ بمحادثة مدتها 15 دقيقة."),
"Meet the founders of Komrz.": ("Rencontrez les fondateurs de Komrz.", "تعرّف على مؤسسي Komrz."),
"Talk directly with the team that will build your project.": ("Parlez directement à l'équipe qui réalisera votre projet.", "تحدث مباشرة مع الفريق الذي سيبني مشروعك."),
"Let’s talk about": ("Parlons de", "لنتحدث عن"),
"your project.": ("votre projet.", "مشروعك."),
# ---- navigation, chrome ----
"Skip to content": ("Aller au contenu", "انتقل إلى المحتوى"),
"Brandsload home": ("Accueil Brandsload", "الصفحة الرئيسية لبراندزلود"),
"Main": ("Principale", "الرئيسية"),
"Language": ("Langue", "اللغة"),
"Menu": ("Menu", "القائمة"),
"Services": ("Services", "الخدمات"),
"Venture Studio": ("Venture Studio", "فنتشر ستوديو"),
"Work": ("Réalisations", "أعمالنا"),
"Pricing": ("Tarifs", "الأسعار"),
"About": ("À propos", "من نحن"),
"Book a call": ("Réserver un appel", "احجز مكالمة"),
"Book a 15-minute call": ("Réserver un appel de 15 minutes", "احجز مكالمة لمدة 15 دقيقة"),
"WhatsApp us": ("Écrivez-nous sur WhatsApp", "راسلنا على واتساب"),
"Message us on WhatsApp": ("Écrivez-nous sur WhatsApp", "راسلنا على واتساب"),
"Switch to dark theme": ("Passer au thème sombre", "التبديل إلى الوضع الداكن"),
"Switch to light theme": ("Passer au thème clair", "التبديل إلى الوضع الفاتح"),
"French: after launch": ("Français", "الفرنسية"),
"Preview right-to-left layout": ("Arabe", "العربية"),
"EN": ("EN", "EN"), "FR": ("FR", "FR"), "AR": ("AR", "AR"),
"Home": ("Accueil", "الرئيسية"),
"Company": ("Entreprise", "الشركة"),
"Legal": ("Mentions légales", "قانوني"),
"About and founders": ("À propos et fondateurs", "من نحن والمؤسسون"),
"Privacy policy": ("Politique de confidentialité", "سياسة الخصوصية"),
"Terms": ("Conditions", "الشروط"),
"[page pending]": ("[page à venir]", "[الصفحة قيد الإعداد]"),
"WhatsApp:": ("WhatsApp :", "واتساب:"),
"Email:": ("E-mail :", "البريد الإلكتروني:"),
"Offices:": ("Bureaux :", "المكاتب:"),
"[WhatsApp number]": ("[numéro WhatsApp]", "[رقم واتساب]"),
"[email address]": ("[adresse e-mail]", "[البريد الإلكتروني]"),
"[real offices only, founders to confirm]": ("[uniquement les bureaux réels, à confirmer par les fondateurs]", "[المكاتب الفعلية فقط، يؤكدها المؤسسون]"),
"[show only offices that are real: founders to confirm]": ("[afficher uniquement les bureaux réels : à confirmer par les fondateurs]", "[عرض المكاتب الفعلية فقط: يؤكدها المؤسسون]"),
"Build smarter. Grow faster. AI-powered digital solutions for ambitious businesses.": ("Construisez plus intelligent. Grandissez plus vite. Des solutions numériques propulsées par l'IA pour les entreprises ambitieuses.", "ابنِ بذكاء. انمُ أسرع. حلول رقمية مدعومة بالذكاء الاصطناعي للشركات الطموحة."),
"Also from our founders:": ("Aussi par nos fondateurs :", "ومن مؤسسينا أيضاً:"),
"© 2026 Brandsload. All rights reserved.": ("© 2026 Brandsload. Tous droits réservés.", "© 2026 براندزلود. جميع الحقوق محفوظة."),
"Cookie notice": ("Avis sur les cookies", "إشعار ملفات تعريف الارتباط"),
"We use cookies to measure which pages help visitors and to improve the site. You choose.": ("Nous utilisons des cookies pour savoir quelles pages aident les visiteurs et améliorer le site. Vous choisissez.", "نستخدم ملفات تعريف الارتباط لقياس الصفحات المفيدة للزوار وتحسين الموقع. القرار لك."),
"Accept": ("Accepter", "قبول"),
"Essential only": ("Essentiels uniquement", "الضرورية فقط"),
# ---- home ----
"AI-native technology agency": ("Agence technologique native de l'IA", "وكالة تقنية قائمة على الذكاء الاصطناعي"),
"Build smarter.": ("Construisez plus intelligent.", "ابنِ بذكاء."),
"Grow faster.": ("Grandissez plus vite.", "انمُ أسرع."),
"Build smarter. Grow faster.": ("Construisez plus intelligent. Grandissez plus vite.", "ابنِ بذكاء. انمُ أسرع."),
"AI-powered digital solutions for ambitious businesses. Six fixed-price services, shipped in 5 to 30 days.": ("Des solutions numériques propulsées par l'IA pour les entreprises ambitieuses. Six services à prix fixe, livrés en 5 à 30 jours.", "حلول رقمية مدعومة بالذكاء الاصطناعي للشركات الطموحة. ست خدمات بسعر ثابت، تُسلَّم خلال 5 إلى 30 يوماً."),
"See prices": ("Voir les tarifs", "اطّلع على الأسعار"),
"Agency since 2012": ("Agence depuis 2012", "وكالة منذ 2012"),
"Founders of Komrz": ("Fondateurs de Komrz", "مؤسسو كومرز"),
"Prices published": ("Tarifs publiés", "أسعار معلنة"),
"A sample store with a shoppable video and an AI assistant answering a customer question": ("Une boutique d'exemple avec une vidéo cliquable et un assistant IA qui répond à un client", "متجر تجريبي مع فيديو قابل للشراء ومساعد ذكي يجيب عن سؤال عميل"),
"Sample Store": ("Boutique d'exemple", "متجر تجريبي"),
"Ceramic mug": ("Mug en céramique", "كوب سيراميك"),
"Canvas tote": ("Tote bag en toile", "حقيبة قماشية"),
"Steel bottle": ("Gourde en acier", "زجاجة ستانلس"),
"Add": ("Ajouter", "أضف"),
"Do you ship to Riyadh?": ("Livrez-vous à Riyad ?", "هل تشحنون إلى الرياض؟"),
"Yes. 3 to 5 days, free over $[amount].": ("Oui. 3 à 5 jours, gratuit au-delà de $[montant].", "نعم. من 3 إلى 5 أيام، والشحن مجاني فوق $[المبلغ]."),
"Sample store: video, checkout and AI assistant": ("Boutique d'exemple : vidéo, paiement et assistant IA", "متجر تجريبي: فيديو ودفع ومساعد ذكي"),
"sample-store.com": ("sample-store.com", "sample-store.com"),
"Six services. One price each.": ("Six services. Un prix pour chacun.", "ست خدمات. سعر واحد لكل خدمة."),
"Prices and timelines are on the page, not behind a quote.": ("Les prix et les délais sont sur la page, pas derrière un devis.", "الأسعار والمواعيد معروضة في الصفحة، لا خلف عرض سعر."),
"AI and Automation": ("IA et automatisation", "الذكاء الاصطناعي والأتمتة"),
"Build": ("Création", "البناء"),
"Growth": ("Croissance", "النمو"),
"See details": ("Voir les détails", "التفاصيل"),
"Compare all prices": ("Comparer tous les tarifs", "قارن جميع الأسعار"),
"Venture Studio, for entrepreneurs": ("Venture Studio, pour les entrepreneurs", "فنتشر ستوديو، لرواد الأعمال"),
"From Idea to Startup in 30 Days.": ("De l'idée à la startup en 30 jours.", "من الفكرة إلى شركة ناشئة في 30 يوماً."),
"You bring the idea. We bring the technology, product experience and execution.": ("Vous apportez l'idée. Nous apportons la technologie, l'expérience produit et l'exécution.", "أنت تقدّم الفكرة. ونحن نقدّم التقنية وخبرة المنتج والتنفيذ."),
"Product strategy": ("Stratégie produit", "استراتيجية المنتج"),
"UI/UX design": ("Design UI/UX", "تصميم واجهة وتجربة المستخدم"),
"Functional MVP": ("MVP fonctionnel", "نموذج أولي وظيفي (MVP)"),
"AI integration": ("Intégration de l'IA", "دمج الذكاء الاصطناعي"),
"Perks and credits": ("Avantages et crédits", "المزايا والأرصدة"),
"Cloud deployment": ("Déploiement cloud", "النشر على السحابة"),
"Launch-ready website": ("Site web prêt au lancement", "موقع جاهز للإطلاق"),
"Start your idea": ("Lancez votre idée", "ابدأ فكرتك"),
"Starting from": ("À partir de", "ابتداءً من"),
"Delivered in 30 days": ("Livré en 30 jours", "يُسلَّم خلال 30 يوماً"),
"Try it before you book.": ("Essayez avant de réserver.", "جرّب قبل أن تحجز."),
"Three small demos of what we build. Each one starts by itself as you reach it.": ("Trois petites démos de ce que nous construisons. Chacune démarre toute seule quand vous y arrivez.", "ثلاثة عروض صغيرة لما نبنيه. يبدأ كل عرض تلقائياً عند وصولك إليه."),
"Three small demos of what we build. Each loads only when you press the button.": ("Trois petites démos de ce que nous construisons. Chacune ne se charge que lorsque vous appuyez sur le bouton.", "ثلاثة عروض صغيرة لما نبنيه. كل عرض يُحمَّل فقط عندما تضغط الزر."),
"Live demos": ("Démos en direct", "عروض مباشرة"),
"AI assistant": ("Assistant IA", "المساعد الذكي"),
"Shoppable store": ("Boutique vidéo cliquable", "متجر الفيديو القابل للشراء"),
"Lead workflow": ("Flux de prospects", "مسار العملاء المحتملين"),
"An assistant that answers customers": ("Un assistant qui répond à vos clients", "مساعد يجيب عملاءك"),
"Ask about orders, shipping or returns. It replies in English or Arabic, on your site or WhatsApp.": ("Posez une question sur une commande, la livraison ou un retour. Il répond en français, en anglais ou en arabe, sur votre site ou WhatsApp.", "اسأل عن الطلبات أو الشحن أو الاسترجاع. يرد بالعربية أو الإنجليزية أو الفرنسية، على موقعك أو واتساب."),
"A store where video sells": ("Une boutique où la vidéo vend", "متجر يبيع بالفيديو"),
"Tap the product in the video, add it to the cart and check out without leaving the page. Built on Komrz.": ("Touchez le produit dans la vidéo, ajoutez-le au panier et payez sans quitter la page. Conçu sur Komrz.", "المس المنتج في الفيديو وأضفه إلى السلة وأتمم الشراء دون مغادرة الصفحة. مبني على كومرز."),
"A workflow that qualifies leads": ("Un flux qui qualifie vos prospects", "مسار يصنّف العملاء المحتملين"),
"Pick an enquiry and watch it checked, scored and routed to the right next step.": ("Choisissez une demande et regardez-la vérifiée, notée et orientée vers la bonne étape.", "اختر استفساراً وشاهده يُفحص ويُقيَّم ويُوجَّه إلى الخطوة التالية المناسبة."),
"Starting the demo...": ("Démarrage de la démo...", "جارٍ تشغيل العرض..."),
"Loads only when you ask for it.": ("Ne se charge que si vous le demandez.", "يُحمَّل فقط عند طلبك."),
"Try the demo": ("Essayer la démo", "جرّب العرض"),
"Demo not loading?": ("La démo ne se charge pas ?", "العرض لا يعمل؟"),
"[Watch the screen recording]": ("[Voir l'enregistrement d'écran]", "[شاهد تسجيل الشاشة]"),
"Sample store and scripted answers, so you can feel how it works. Your version uses your products, prices and policies.": ("Boutique d'exemple et réponses scriptées, pour comprendre le fonctionnement. Votre version utilise vos produits, vos prix et vos règles.", "متجر تجريبي وإجابات مكتوبة مسبقاً لتتعرّف على طريقة العمل. نسختك تستخدم منتجاتك وأسعارك وسياساتك."),
"An AI-native agency that ships in days, not months.": ("Une agence native de l'IA qui livre en jours, pas en mois.", "وكالة أصلية في الذكاء الاصطناعي تُنجز في أيام لا في أشهر."),
"Not sure which one? Choose Venture Studio if you are starting from an idea and need strategy, design, the build and the launch. Choose Rapid MVP if you already know what to build and only need it built.": ("Un doute ? Choisissez Venture Studio si vous partez d'une idée et avez besoin de stratégie, de design, de la réalisation et du lancement. Choisissez Rapid MVP si vous savez déjà quoi construire et avez seulement besoin de le faire construire.", "لست متأكداً؟ اختر Venture Studio إذا بدأت من فكرة وتحتاج إلى الاستراتيجية والتصميم والبناء والإطلاق. واختر Rapid MVP إذا كنت تعرف ما تريد بناءه وتحتاج فقط إلى تنفيذه."),
"Opens in a new tab": ("S'ouvre dans un nouvel onglet", "يفتح في تبويب جديد"),
"No.": ("N°", "رقم"),
"Service": ("Service", "الخدمة"),
"From $7,500 · 30 days": ("À partir de 7 500 $ · 30 jours", "ابتداءً من 7,500$ · 30 يوماً"),
"A Sky-blue shipping parcel with a Brandsload label": ("Un colis bleu ciel avec une étiquette Brandsload", "طرد شحن بلون السماء الزرقاء عليه ملصق براندزلود"),
"A laptop showing the Brandsload website": ("Un ordinateur portable affichant le site Brandsload", "حاسوب محمول يعرض موقع براندزلود"),
"Open a service to see its price and delivery time.": ("Ouvrez un service pour voir son prix et son délai de livraison.", "افتح أي خدمة لترى سعرها ومدة التسليم."),
"You own the project we deliver to you.": ("Vous êtes propriétaire du projet que nous vous livrons.", "أنت مالك المشروع الذي نسلّمه لك."),
"We make sure the project keeps working after launch. Any change you ask for after launch is quoted at an extra cost.": ("Nous veillons à ce que le projet continue de fonctionner après le lancement. Toute modification demandée après le lancement fait l'objet d'un devis payant.", "نحرص على استمرار عمل المشروع بعد الإطلاق. أي تعديل تطلبه بعد الإطلاق يُسعَّر بتكلفة إضافية."),
"Yes. Agencies can white-label our work.": ("Oui. Les agences peuvent proposer notre travail en marque blanche.", "نعم. يمكن للوكالات تقديم عملنا بعلامتها البيضاء."),
"Built by people who build.": ("Conçu par des gens qui construisent.", "من بناة يبنون."),
"Our founders run these companies. Each card opens the live site.": ("Nos fondateurs dirigent ces entreprises. Chaque carte ouvre le site en ligne.", "مؤسسونا يديرون هذه الشركات. كل بطاقة تفتح الموقع المباشر."),
"View all work": ("Voir toutes les réalisations", "عرض كل الأعمال"),
"[Short note from the two co-founders on building Komrz and what it means for clients.]": ("[Court mot des deux cofondateurs sur la création de Komrz et ce que cela change pour les clients.]", "[كلمة قصيرة من المؤسسَين عن بناء كومرز وما يعنيه ذلك للعملاء.]"),
"[Short note from the two co-founders.]": ("[Court mot des deux cofondateurs.]", "[كلمة قصيرة من المؤسسَين.]"),
"[Co-founder name]": ("[Nom du cofondateur]", "[اسم المؤسس]"),
"[Founder photo]": ("[Photo du fondateur]", "[صورة المؤسس]"),
"[Short bio: founders to supply]": ("[Courte biographie : à fournir par les fondateurs]", "[نبذة قصيرة: يقدّمها المؤسسون]"),
"Starting is easy.": ("Démarrer est simple.", "البدء سهل."),
"Three steps. The first one takes 15 minutes.": ("Trois étapes. La première prend 15 minutes.", "ثلاث خطوات. الأولى تستغرق 15 دقيقة."),
"15-minute call": ("Appel de 15 minutes", "مكالمة 15 دقيقة"),
"Tell us what you need. We tell you honestly if we can do it.": ("Dites-nous ce qu'il vous faut. Nous vous disons honnêtement si nous pouvons le faire.", "أخبرنا بما تحتاجه. ونخبرك بصراحة إن كنا نستطيع تنفيذه."),
"Fixed quote in 48 hours": ("Devis ferme sous 48 heures", "عرض سعر ثابت خلال 48 ساعة"),
"One price, one timeline, in writing. No surprises later.": ("Un prix, un délai, par écrit. Pas de mauvaise surprise.", "سعر واحد وموعد واحد مكتوبان. بلا مفاجآت لاحقاً."),
"Build with weekly demos": ("Création avec démos hebdomadaires", "بناء مع عروض أسبوعية"),
"You see working progress every week, not at the end.": ("Vous voyez l'avancement concret chaque semaine, pas seulement à la fin.", "ترى التقدّم الفعلي كل أسبوع، لا في النهاية فقط."),
"Pick a time. We will show you the price.": ("Choisissez un créneau. Nous vous montrons le prix.", "اختر موعداً. وسنعرض لك السعر."),
"15 minutes, no pitch deck. You leave knowing what it costs and how fast it ships.": ("15 minutes, sans présentation commerciale. Vous repartez en sachant le coût et le délai.", "15 دقيقة بلا عروض تسويقية. تغادر وأنت تعرف التكلفة وسرعة التسليم."),
"Book a 15-minute call": ("Réserver un appel de 15 minutes", "احجز مكالمة لمدة 15 دقيقة"),
"Times shown in your time zone.": ("Horaires affichés dans votre fuseau horaire.", "الأوقات معروضة بتوقيتك المحلي."),
"Pick a time": ("Choisir un créneau", "اختر موعداً"),
"[Slot 1]": ("[Créneau 1]", "[موعد 1]"), "[Slot 2]": ("[Créneau 2]", "[موعد 2]"), "[Slot 3]": ("[Créneau 3]", "[موعد 3]"), "[Slot 4]": ("[Créneau 4]", "[موعد 4]"),
"Placeholder: the booking calendar embed (Calendly or similar) goes here.": ("Espace réservé : le calendrier de réservation (Calendly ou équivalent) s'affichera ici.", "مكان مؤقت: يوضع هنا تقويم الحجز (Calendly أو ما يماثله)."),
"Placeholder: Calendly (or chosen booking tool) embed goes here.": ("Espace réservé : le calendrier de réservation (Calendly ou outil choisi) s'affichera ici.", "مكان مؤقت: يوضع هنا تقويم الحجز (Calendly أو الأداة المختارة)."),
"[booking link]": ("[lien de réservation]", "[رابط الحجز]"),
"Prefer chat?": ("Vous préférez discuter ?", "تفضّل المحادثة؟"),
"Message us on WhatsApp. We reply with the price range for your case.": ("Écrivez-nous sur WhatsApp. Nous répondons avec la fourchette de prix pour votre cas.", "راسلنا على واتساب. نرد عليك بنطاق السعر لحالتك."),
"Or message us on WhatsApp": ("Ou écrivez-nous sur WhatsApp", "أو راسلنا على واتساب"),
# ---- services data ----
"Website Modernization": ("Modernisation de site web", "تحديث المواقع الإلكترونية"),
"Next-Generation E-commerce": ("E-commerce nouvelle génération", "التجارة الإلكترونية من الجيل الجديد"),
"Clients Acquisition & Management": ("Acquisition et gestion de clients", "اكتساب العملاء وإدارتهم"),
"Rapid MVP Development": ("Développement MVP rapide", "تطوير سريع للنموذج الأولي (MVP)"),
"AI Content Studio": ("Studio de contenu IA", "استوديو المحتوى بالذكاء الاصطناعي"),
"AI Employees": ("Employés IA", "موظفو الذكاء الاصطناعي"),
"Your old site rebuilt fast, clean and current.": ("Votre ancien site reconstruit vite, proprement et au goût du jour.", "موقعك القديم يُعاد بناؤه بسرعة ونظافة وبشكل عصري."),
"Stores and shoppable video, powered by Komrz.": ("Boutiques et vidéos cliquables, propulsées par Komrz.", "متاجر وفيديو قابل للشراء، بتقنية كومرز."),
"Leads, outreach and CRM run as one system.": ("Prospects, prospection et CRM réunis dans un seul système.", "العملاء المحتملون والتواصل وCRM في نظام واحد."),
"From idea to a working product.": ("D'une idée à un produit fonctionnel.", "من الفكرة إلى منتج يعمل."),
"Visuals, video and copy produced with AI.": ("Visuels, vidéos et textes produits avec l'IA.", "صور وفيديو ونصوص بالذكاء الاصطناعي."),
"AI agents that take over repeat work.": ("Des agents IA qui prennent en charge les tâches répétitives.", "وكلاء ذكاء اصطناعي يتولون العمل المتكرر."),
"Transform outdated corporate websites into modern, multilingual, AI-enabled digital experiences.": ("Transformez les sites d'entreprise obsolètes en expériences numériques modernes, multilingues et dotées d'IA.", "حوّل مواقع الشركات القديمة إلى تجارب رقمية حديثة ومتعددة اللغات ومدعومة بالذكاء الاصطناعي."),
"Launch a store with shoppable videos, an AI shopping assistant and automated operations on the Komrz commerce platform.": ("Lancez une boutique avec des vidéos cliquables, un assistant d'achat IA et des opérations automatisées sur la plateforme de commerce Komrz.", "أطلق متجراً بفيديوهات قابلة للشراء ومساعد تسوّق ذكي وعمليات مؤتمتة على منصة كومرز للتجارة."),
"Automate repetitive operations, CRM, lead qualification, reporting and customer follow-ups.": ("Automatisez les opérations répétitives, le CRM, la qualification des prospects, les rapports et le suivi client.", "أتمتة العمليات المتكررة وCRM وتصنيف العملاء المحتملين والتقارير ومتابعة العملاء."),
"Turn your idea into a working, narrowly scoped web application using AI-assisted development.": ("Transformez votre idée en application web fonctionnelle, au périmètre ciblé, grâce au développement assisté par l'IA.", "حوّل فكرتك إلى تطبيق ويب يعمل بنطاق محدد باستخدام التطوير المدعوم بالذكاء الاصطناعي."),
"Product photography, advertising videos, UGC-style commercials and social media creatives, every month.": ("Photographie produit, vidéos publicitaires, publicités de type UGC et visuels pour les réseaux sociaux, chaque mois.", "تصوير المنتجات وفيديوهات إعلانية وإعلانات بأسلوب UGC ومواد للسوشيال ميديا، كل شهر."),
"AI customer service agents, sales assistants, WhatsApp agents and appointment booking assistants for your business.": ("Agents IA de service client, assistants commerciaux, agents WhatsApp et assistants de prise de rendez-vous pour votre entreprise.", "وكلاء ذكاء اصطناعي لخدمة العملاء ومساعدو مبيعات ووكلاء واتساب ومساعدو حجز المواعيد لعملك."),
"Monthly maintenance available.": ("Maintenance mensuelle disponible.", "الصيانة الشهرية متاحة."),
"Recurring": ("Récurrent", "متجدد"),
"per month": ("par mois", "شهرياً"),
"Price": ("Prix", "السعر"),
"Delivery": ("Délai", "مدة التسليم"),
"Details": ("Détails", "التفاصيل"),
"Redesigned site on a modern, fast stack": ("Site repensé sur une pile technique moderne et rapide", "موقع معاد تصميمه على بنية حديثة وسريعة"),
"Multilingual setup, ready for more languages": ("Configuration multilingue, prête pour d'autres langues", "إعداد متعدد اللغات جاهز للمزيد من اللغات"),
"AI features such as chat or smart search": ("Fonctions IA comme le chat ou la recherche intelligente", "ميزات ذكاء اصطناعي مثل المحادثة أو البحث الذكي"),
"SEO-safe migration from the old site": ("Migration depuis l'ancien site sans perte de référencement", "ترحيل من الموقع القديم دون خسارة في SEO"),
"A live store on the Komrz commerce platform": ("Une boutique en ligne sur la plateforme de commerce Komrz", "متجر مباشر على منصة كومرز للتجارة"),
"Shoppable videos on product pages": ("Vidéos cliquables sur les pages produit", "فيديوهات قابلة للشراء في صفحات المنتجات"),
"An AI shopping assistant that answers customers": ("Un assistant d'achat IA qui répond aux clients", "مساعد تسوّق ذكي يجيب العملاء"),
"Automated orders, stock and follow-ups": ("Commandes, stocks et relances automatisés", "طلبات ومخزون ومتابعات مؤتمتة"),
"Payments and shipping set up for your market": ("Paiements et livraison configurés pour votre marché", "مدفوعات وشحن مهيأة لسوقك"),
"[founders to confirm scope]": ("[périmètre à confirmer par les fondateurs]", "[يؤكد المؤسسون النطاق]"),
"[founders to confirm]": ("[à confirmer par les fondateurs]", "[يؤكدها المؤسسون]"),
"CRM set up around your sales process": ("CRM configuré autour de votre processus de vente", "CRM مهيأ حول عملية المبيعات لديك"),
"Automated lead capture and qualification": ("Capture et qualification automatiques des prospects", "التقاط العملاء المحتملين وتصنيفهم تلقائياً"),
"Follow-up sequences that run on their own": ("Séquences de relance qui tournent seules", "تسلسلات متابعة تعمل تلقائياً"),
"A simple weekly report": ("Un rapport hebdomadaire simple", "تقرير أسبوعي بسيط"),
"A working, narrowly scoped web application": ("Une application web fonctionnelle au périmètre ciblé", "تطبيق ويب يعمل بنطاق محدد"),
"Clean code and a cloud deployment you own": ("Un code propre et un déploiement cloud dont vous êtes propriétaire", "كود نظيف ونشر سحابي تملكه"),
"Weekly demos so you see it grow": ("Des démos hebdomadaires pour voir le produit avancer", "عروض أسبوعية لترى المنتج ينمو"),
"Handover notes for your next developer": ("Notes de passation pour votre prochain développeur", "ملاحظات تسليم لمطوّرك القادم"),
"Product photography": ("Photographie produit", "تصوير المنتجات"),
"Advertising videos": ("Vidéos publicitaires", "فيديوهات إعلانية"),
"UGC-style commercials": ("Publicités de type UGC", "إعلانات بأسلوب UGC"),
"Social media creatives, every month": ("Visuels pour réseaux sociaux, chaque mois", "مواد للسوشيال ميديا، كل شهر"),
"AI customer service agent": ("Agent IA de service client", "وكيل ذكاء اصطناعي لخدمة العملاء"),
"AI sales assistant": ("Assistant commercial IA", "مساعد مبيعات ذكي"),
"WhatsApp agent": ("Agent WhatsApp", "وكيل واتساب"),
"Appointment booking assistant": ("Assistant de prise de rendez-vous", "مساعد حجز المواعيد"),
"Need strategy and launch support too?": ("Besoin aussi de stratégie et d'aide au lancement ?", "هل تحتاج أيضاً إلى استراتيجية ودعم للإطلاق؟"),
"See Venture Studio": ("Voir Venture Studio", "اطّلع على فنتشر ستوديو"),
"Only need the build? Rapid MVP Development:": ("Vous n'avez besoin que de la réalisation ? Développement MVP rapide :", "تحتاج البناء فقط؟ تطوير سريع للنموذج الأولي (MVP):"),
"See Rapid MVP": ("Voir MVP rapide", "اطّلع على تطوير MVP السريع"),
", 14 to 30 days.": (", 14 à 30 jours.", "، من 14 إلى 30 يوماً."),
"Starting from $7,500.": ("À partir de 7 500 $.", "ابتداءً من ⁦$7,500⁩."),
"30 days from kickoff.": ("30 jours à compter du lancement.", "30 يوماً من بدء المشروع."),
# ---- service page ----
"What you get": ("Ce que vous obtenez", "ما تحصل عليه"),
"Deliverables.": ("Livrables.", "المخرجات."),
"What is included.": ("Ce qui est inclus.", "ما يتضمنه."),
"Draft list. Founders confirm before launch.": ("Liste provisoire. Les fondateurs valident avant le lancement.", "قائمة مبدئية. يعتمدها المؤسسون قبل الإطلاق."),
"How it works.": ("Comment ça marche.", "كيف نعمل."),
"Same three steps for every service. Your timeline:": ("Les mêmes trois étapes pour chaque service. Votre délai :", "الخطوات الثلاث نفسها لكل خدمة. مدتك:"),
"Same three steps. Your timeline:": ("Les mêmes trois étapes. Votre délai :", "الخطوات الثلاث نفسها. مدتك:"),
"See it in action.": ("Voyez-le en action.", "شاهده أثناء العمل."),
"A store that sells with video and answers customers by itself.": ("Une boutique qui vend par la vidéo et répond seule aux clients.", "متجر يبيع بالفيديو ويجيب العملاء بنفسه."),
"[Demo, screen recording or project from the work list]": ("[Démo, enregistrement d'écran ou projet de la liste des réalisations]", "[عرض أو تسجيل شاشة أو مشروع من قائمة الأعمال]"),
"Poster image, loads on request.": ("Image d'aperçu, chargée à la demande.", "صورة غلاف، تُحمَّل عند الطلب."),
"Questions": ("Questions", "الأسئلة"),
"Straight answers.": ("Des réponses directes.", "إجابات مباشرة."),
"How much does it cost?": ("Combien ça coûte ?", "كم التكلفة؟"),
"How long does it take?": ("Combien de temps ça prend ?", "كم تستغرق المدة؟"),
"Who owns the work when it is done?": ("À qui appartient le travail une fois terminé ?", "لمن تعود ملكية العمل عند الانتهاء؟"),
"What happens after launch?": ("Que se passe-t-il après le lancement ?", "ماذا يحدث بعد الإطلاق؟"),
"Can my agency white-label this?": ("Mon agence peut-elle l'utiliser en marque blanche ?", "هل يمكن لوكالتي استخدامه بعلامتها البيضاء؟"),
"Who owns the product?": ("À qui appartient le produit ?", "لمن تعود ملكية المنتج؟"),
"The price is published, and you get a fixed quote within 48 hours of the call.": ("Le prix est publié, et vous recevez un devis ferme sous 48 heures après l'appel.", "السعر معلن، وستحصل على عرض سعر ثابت خلال 48 ساعة من المكالمة."),
"You see a working demo every week.": ("Vous voyez une démo fonctionnelle chaque semaine.", "ترى عرضاً عملياً كل أسبوع."),
"Related services.": ("Services associés.", "خدمات ذات صلة."),
"Powered by Komrz, the commerce platform built for modern brands.": ("Propulsé par Komrz, la plateforme de commerce conçue pour les marques modernes.", "بتقنية كومرز، منصة التجارة المصممة للعلامات التجارية الحديثة."),
# ---- venture studio ----
"Seven things, one package.": ("Sept éléments, une seule offre.", "سبعة أشياء في باقة واحدة."),
"[How a visitor chooses between Venture Studio and Rapid MVP: founders to confirm]": ("[Comment choisir entre Venture Studio et MVP rapide : à confirmer par les fondateurs]", "[كيف يختار الزائر بين فنتشر ستوديو وMVP السريع: يؤكدها المؤسسون]"),
"Starting from $7,500.": ("À partir de 7 500 $.", "ابتداءً من ⁦$7,500⁩."),
"From idea to launch, one package for entrepreneurs.": ("De l'idée au lancement, une offre unique pour les entrepreneurs.", "من الفكرة إلى الإطلاق، باقة واحدة لرواد الأعمال."),
# ---- pricing ----
"Prices are published.": ("Les prix sont publiés.", "الأسعار معلنة."),
"Tell us your goal. We show the matching services with price and delivery time.": ("Dites-nous votre objectif. Nous affichons les services adaptés avec prix et délai.", "أخبرنا بهدفك. نعرض الخدمات المناسبة مع السعر ومدة التسليم."),
"Filter by goal": ("Filtrer par objectif", "تصفية حسب الهدف"),
"All": ("Tout", "الكل"), "Website": ("Site web", "موقع"), "Store": ("Boutique", "متجر"), "AI": ("IA", "ذكاء اصطناعي"), "Content": ("Contenu", "محتوى"), "Product": ("Produit", "منتج"),
"Prices are ranges. Your fixed quote arrives within 48 hours of the call.": ("Les prix sont des fourchettes. Votre devis ferme arrive sous 48 heures après l'appel.", "الأسعار نطاقات. يصلك عرض السعر الثابت خلال 48 ساعة من المكالمة."),
# ---- work / about ----
"Work: built by people who build | Brandsload": ("Réalisations : conçu par des gens qui construisent | Brandsload", "أعمالنا: من بناة يبنون | براندزلود"),
"Nine companies and platforms from our founders. Each card opens the live site in a new tab.": ("Neuf entreprises et plateformes de nos fondateurs. Chaque carte ouvre le site en ligne dans un nouvel onglet.", "تسع شركات ومنصات من مؤسسينا. كل بطاقة تفتح الموقع المباشر في تبويب جديد."),
"Previews are screenshots of each live homepage. No client results or testimonials are shown until real ones are supplied.": ("Les aperçus sont des captures de la page d'accueil de chaque site. Aucun résultat client ni témoignage n'est affiché tant que de vrais éléments ne sont pas fournis.", "المعاينات لقطات من الصفحة الرئيسية لكل موقع. لا تُعرض نتائج عملاء أو شهادات حتى تتوفر شهادات حقيقية."),
"Komrz, Orders Jet, EdfaPay, We-Pay, Fluxrise, Foodji, AJLA, Travidias and Entertainment Grow: companies built by the Brandsload founders.": ("Komrz, Orders Jet, EdfaPay, We-Pay, Fluxrise, Foodji, AJLA, Travidias et Entertainment Grow : des entreprises créées par les fondateurs de Brandsload.", "كومرز وأوردرز جت وإدفاباي وWe-Pay وفلكسرايز وفودجي وأجلا وترافيدياس وإنترتينمنت جرو: شركات بناها مؤسسو براندزلود."),
"Commerce platform": ("Plateforme de commerce", "منصة تجارة"),
"The commerce platform built for modern brands": ("La plateforme de commerce conçue pour les marques modernes", "منصة التجارة المصممة للعلامات التجارية الحديثة"),
"F&B ordering and management": ("Commande et gestion pour la restauration", "الطلب والإدارة للمطاعم والمقاهي"),
"Entertainment incubator and accelerator": ("Incubateur et accélérateur de divertissement", "حاضنة ومسرّعة للترفيه"),
"Payments platform": ("Plateforme de paiement", "منصة مدفوعات"),
"Payment infrastructure": ("Infrastructure de paiement", "بنية تحتية للمدفوعات"),
"Affiliate marketing": ("Marketing d'affiliation", "التسويق بالعمولة"),
"eCommerce, food and beverage": ("E-commerce, alimentation et boissons", "تجارة إلكترونية، أغذية ومشروبات"),
"Saudi holding group": ("Groupe holding saoudien", "مجموعة قابضة سعودية"),
"Travel booking": ("Réservation de voyages", "حجز السفر"),
"About Brandsload and its founders": ("À propos de Brandsload et de ses fondateurs", "عن براندزلود ومؤسسيها"),
"An AI-native technology agency run by the founders of Komrz. Published prices, delivery in 5 to 30 days.": ("Une agence technologique native de l'IA dirigée par les fondateurs de Komrz. Prix publiés, livraison en 5 à 30 jours.", "وكالة تقنية قائمة على الذكاء الاصطناعي يديرها مؤسسو كومرز. أسعار معلنة وتسليم خلال 5 إلى 30 يوماً."),
"Brandsload is an AI-native technology agency. Our founders also run Komrz, the commerce platform built for modern brands.": ("Brandsload est une agence technologique native de l'IA. Nos fondateurs dirigent aussi Komrz, la plateforme de commerce conçue pour les marques modernes.", "براندزلود وكالة تقنية قائمة على الذكاء الاصطناعي. ويدير مؤسسونا أيضاً كومرز، منصة التجارة المصممة للعلامات التجارية الحديثة."),
"Why Brandsload": ("Pourquoi Brandsload", "لماذا براندزلود"),
"Four things you can check.": ("Quatre choses que vous pouvez vérifier.", "أربعة أمور يمكنك التحقق منها."),
"Prices and timelines are published, not hidden behind a quote.": ("Les prix et les délais sont publiés, pas cachés derrière un devis.", "الأسعار والمواعيد معلنة، لا مخفية خلف عرض سعر."),
"Projects ship in 5 to 30 days.": ("Les projets sont livrés en 5 à 30 jours.", "تُسلَّم المشاريع خلال 5 إلى 30 يوماً."),
"The founders also run Komrz.": ("Les fondateurs dirigent aussi Komrz.", "المؤسسون يديرون أيضاً كومرز."),
"Operating since 2012": ("En activité depuis 2012", "نعمل منذ 2012"),
"[to be verified]": ("[à vérifier]", "[قيد التحقق]"),
"The founders.": ("Les fondateurs.", "المؤسسون."),
"See what we have built": ("Voir ce que nous avons construit", "شاهد ما بنيناه"),
# ---- book ----
"Book a 15-minute call | Brandsload": ("Réserver un appel de 15 minutes | Brandsload", "احجز مكالمة 15 دقيقة | براندزلود"),
"Pick a time for a 15-minute call, or message Brandsload on WhatsApp.": ("Choisissez un créneau pour un appel de 15 minutes, ou écrivez à Brandsload sur WhatsApp.", "اختر موعداً لمكالمة 15 دقيقة، أو راسل براندزلود على واتساب."),
"15 minutes. One clear next step.": ("15 minutes. Une prochaine étape claire.", "15 دقيقة. خطوة تالية واضحة."),
"Pick a time, or message us on WhatsApp.": ("Choisissez un créneau, ou écrivez-nous sur WhatsApp.", "اختر موعداً، أو راسلنا على واتساب."),
"Or ask one question.": ("Ou posez une question.", "أو اطرح سؤالاً واحداً."),
"Name": ("Nom", "الاسم"), "Email": ("E-mail", "البريد الإلكتروني"), "Your question": ("Votre question", "سؤالك"), "Send": ("Envoyer", "إرسال"),
"Enter your name so we know who to reply to.": ("Saisissez votre nom pour que nous sachions à qui répondre.", "اكتب اسمك لنعرف لمن نرد."),
"Enter an email like name@company.com so we can reply.": ("Saisissez une adresse comme nom@entreprise.com pour que nous puissions répondre.", "اكتب بريداً إلكترونياً مثل name@company.com لنتمكن من الرد."),
"Write one line about what you need.": ("Écrivez une ligne sur votre besoin.", "اكتب سطراً واحداً عمّا تحتاجه."),
"Thanks. We reply within 1 to 3 working days.": ("Merci. Nous répondons sous 1 à 3 jours ouvrés.", "شكراً. نرد خلال يوم إلى ثلاثة أيام عمل."),
"Thanks. We reply within one working day.": ("Merci. Nous répondons sous un jour ouvré.", "شكراً. نرد خلال يوم عمل واحد."),
# ---- titles / metas ----
"Brandsload: Build smarter. Grow faster. Fixed-price AI-powered services": ("Brandsload : Construisez plus intelligent. Grandissez plus vite. Services IA à prix fixe", "براندزلود: ابنِ بذكاء. انمُ أسرع. خدمات ذكاء اصطناعي بسعر ثابت"),
"Six fixed-price services and a Venture Studio. Published prices, delivery in 5 to 30 days. Book a 15-minute call.": ("Six services à prix fixe et un Venture Studio. Prix publiés, livraison en 5 à 30 jours. Réservez un appel de 15 minutes.", "ست خدمات بسعر ثابت وفنتشر ستوديو. أسعار معلنة وتسليم خلال 5 إلى 30 يوماً. احجز مكالمة 15 دقيقة."),
"Venture Studio: From Idea to Startup in 30 Days, from $7,500 | Brandsload": ("Venture Studio : de l'idée à la startup en 30 jours, dès 7 500 $ | Brandsload", "فنتشر ستوديو: من الفكرة إلى شركة ناشئة في 30 يوماً، ابتداءً من ⁦$7,500⁩ | براندزلود"),
"Product strategy, UI/UX, a functional MVP, AI integration, cloud deployment and a launch-ready website. From $7,500, in 30 days.": ("Stratégie produit, UI/UX, MVP fonctionnel, intégration de l'IA, déploiement cloud et site prêt au lancement. À partir de 7 500 $, en 30 jours.", "استراتيجية المنتج وتصميم UI/UX ونموذج أولي وظيفي ودمج الذكاء الاصطناعي ونشر سحابي وموقع جاهز للإطلاق. ابتداءً من ⁦$7,500⁩ خلال 30 يوماً."),
"Pricing: six fixed-price services from $500 | Brandsload": ("Tarifs : six services à prix fixe dès 500 $ | Brandsload", "الأسعار: ست خدمات بسعر ثابت ابتداءً من ⁦$500⁩ | براندزلود"),
"See the price and delivery time of every Brandsload service. Filter by goal: website, store, AI, content or product.": ("Consultez le prix et le délai de chaque service Brandsload. Filtrez par objectif : site, boutique, IA, contenu ou produit.", "اطّلع على سعر ومدة تسليم كل خدمة من براندزلود. صفِّ حسب الهدف: موقع أو متجر أو ذكاء اصطناعي أو محتوى أو منتج."),
# ---- chrome strings in HTML that were skipped ----
"Page not found.": ("Page introuvable.", "الصفحة غير موجودة."),
"That page does not exist. Go to the homepage, or book a call and we will point you the right way.": ("Cette page n'existe pas. Retournez à l'accueil, ou réservez un appel et nous vous orienterons.", "هذه الصفحة غير موجودة. عُد إلى الرئيسية، أو احجز مكالمة وسنرشدك."),
"Page not found | Brandsload": ("Page introuvable | Brandsload", "الصفحة غير موجودة | براندزلود"),
"This page does not exist.": ("Cette page n'existe pas.", "هذه الصفحة غير موجودة."),
"Services": ("Services", "الخدمات"),
"Placeholder: the booking calendar embed (Calendly or similar) goes here. [booking link]": ("Espace réservé : le calendrier de réservation (Calendly ou équivalent) s'affichera ici. [lien de réservation]", "مكان مؤقت: يوضع هنا تقويم الحجز (Calendly أو ما يماثله). [رابط الحجز]"),
"Terms of use": ("Conditions d'utilisation", "شروط الاستخدام"),
"Cookie policy": ("Politique de cookies", "سياسة ملفات تعريف الارتباط"),
"Cookie settings": ("Paramètres des cookies", "إعدادات ملفات تعريف الارتباط"),
"Leave this field empty": ("Laissez ce champ vide", "اترك هذا الحقل فارغاً"),
"Hot": ("Chaud", "ساخن"), "Warm": ("Tiède", "فاتر"), "Cold": ("Froid", "بارد"),
}

PRICE = re.compile(r"^\$([\d,]+) to \$([\d,]+)( per month)?$")
DAYS = re.compile(r"^(\d+) to (\d+) days$")
SERVICE_NAMES = ["Website Modernization", "Next-Generation E-commerce", "Clients Acquisition & Management", "Rapid MVP Development", "AI Content Studio", "AI Employees", "Venture Studio"]
WORK_NAMES = ["Komrz", "Orders Jet", "Entertainment Grow", "We-Pay", "EdfaPay", "Fluxrise", "Foodji", "AJLA", "Travidias"]
WORK_LABELS = ["The commerce platform built for modern brands", "F&B ordering and management", "Entertainment incubator and accelerator", "Payments platform", "Payment infrastructure", "Affiliate marketing", "eCommerce, food and beverage", "Saudi holding group", "Travel booking"]

for _n_ in WORK_NAMES: T[_n_] = (_n_, _n_)

def _n(x, lang):  # number with thousands separator
    return x if lang == "ar" else x.replace(",", " ")

def money(m, lang):
    a, b, month = m.group(1), m.group(2), m.group(3)
    if lang == "fr":
        return f"{_n(a, lang)} $ à {_n(b, lang)} $" + (" par mois" if month else "")
    return f"⁦${a}⁩ إلى ⁦${b}⁩" + (" شهرياً" if month else "")

def days(m, lang):
    return f"{m.group(1)} à {m.group(2)} jours" if lang == "fr" else f"من {m.group(1)} إلى {m.group(2)} يوماً"

def tr_atom(s, lang):
    """Translate a price/time/label atom; returns None if unknown."""
    i = 0 if lang == "fr" else 1
    m = PRICE.match(s)
    if m: return money(m, lang)
    m = DAYS.match(s)
    if m: return days(m, lang)
    if s == "30 days": return "30 jours" if lang == "fr" else "30 يوماً"
    if s in T: return T[s][i]
    return None

def tr(s, lang):
    """Translate one string (a text node, attribute or JSON value). Returns None if no rule matches."""
    if lang == "en": return s
    i = 0 if lang == "fr" else 1
    s = re.sub(r"\s+", " ", s.strip())
    a = tr_atom(s, lang)
    if a is not None: return a
    if len(s) > 2 and s[0] == '"' and s[-1] == '"':
        inner = tr(s[1:-1], lang)
        if inner is not None: return ("« " + inner + " »") if lang == "fr" else ("«" + inner + "»")
    # "<price|time>. <sentence>"
    m = re.match(r"^(.+?)\. (The price is published.*|You see a working demo every week\.)$", s)
    if m:
        head = tr_atom(m.group(1), lang)
        rest = T.get(m.group(2))
        if head and rest: return f"{head}. {rest[i]}"
    # Service page title: "Name: price[, time] | Brandsload"
    m = re.match(r"^(.+?): (.+?)(?:, (.+?))? \| Brandsload$", s)
    if m and m.group(1) in SERVICE_NAMES:
        p, t = tr_atom(m.group(2), lang), (tr_atom(m.group(3), lang) if m.group(3) else None)
        if p and (t or not m.group(3)):
            return f"{T[m.group(1)][i]} : {p}" + (f", {t}" if t else "") + " | Brandsload" if lang == "fr" else f"{T[m.group(1)][i]}: {p}" + (f"، {t}" if t else "") + " | براندزلود"
    # breadcrumb "/ Name"
    if s.startswith("/ ") and s[2:] in T: return "/ " + T[s[2:]][i]
    # "Placeholder for a real X example. No invented results."
    m = re.match(r"^Placeholder for a real (.+?) example\. No invented results\.$", s)
    if m and m.group(1) in T:
        n = T[m.group(1)][i]
        return (f"Espace réservé pour un vrai exemple de {n}. Aucun résultat inventé." if lang == "fr" else f"مكان مؤقت لمثال حقيقي عن {n}. لا نتائج مختلقة.")
    # work card labels
    for n in WORK_NAMES:
        for lab in WORK_LABELS:
            if s == f"{n} homepage: {lab}":
                l = T[lab][i]
                return f"{n}, page d'accueil : {l}" if lang == "fr" else f"الصفحة الرئيسية لـ {n}: {l}"
            m = re.match(rf"^{re.escape(n)}, {re.escape(lab)}\. Opens (\S+) in a new tab$", s)
            if m:
                l = T[lab][i]
                return f"{n}, {l}. Ouvre {m.group(1)} dans un nouvel onglet" if lang == "fr" else f"{n}، {l}. يفتح {m.group(1)} في تبويب جديد"
    return None

def _esc(t): return html.escape(t, quote=False)
def _esca(t): return html.escape(t, quote=True)

SKIP = re.compile(r"^(?:[\W\d_]+|#[0-9A-Fa-f]{3,8}|https?://\S+|[\w.-]+\.(?:com|net|io|sa|co\.uk)|width=device-width.*|website|summary_large_image|index,follow.*|noindex,follow|[a-z]{2}_[A-Z]{2}|Brandsload|404|strict-origin-when-cross-origin|@@(?:TITLE|DESC)@@|image/[\w+]+)$")

def translate_html(doc, lang, missing):
    if lang == "en": return doc
    parts = re.split(r"(<script.*?</script>|<style.*?</style>|<!--.*?-->)", doc, flags=re.S)
    def node(m):
        raw = m.group(1); key = re.sub(r"\s+", " ", html.unescape(raw).strip())
        if not key: return m.group(0)
        t = tr(key, lang)
        if t is None:
            if not SKIP.match(key): missing.add(key)
            return m.group(0)
        lead = raw[: len(raw) - len(raw.lstrip())]; trail = raw[len(raw.rstrip()):]
        return ">" + lead + _esc(t) + trail + "<"
    def attr(m):
        key = re.sub(r"\s+", " ", html.unescape(m.group(2)).strip())
        if not key: return m.group(0)
        t = tr(key, lang)
        if t is None:
            if not SKIP.match(key): missing.add(key)
            return m.group(0)
        return f'{m.group(1)}="{_esca(t)}"'
    out = []
    skip = False
    for p in parts:
        if p == "<!--nt-->": skip = True; out.append(p); continue
        if p == "<!--/nt-->": skip = False; out.append(p); continue
        if skip or p.startswith(("<script", "<style", "<!--")): out.append(p); continue
        p = re.sub(r">([^<>]+)<", node, p)
        p = re.sub(r'\b((?:aria-label|alt|placeholder|title|content|data-kicker|data-title|data-sub))="([^"]+)"', attr, p)
        out.append(p)
    return "".join(out)

def translate_json(obj, lang):
    if lang == "en": return obj
    if isinstance(obj, str):
        t = tr(obj, lang); return t if t is not None else obj
    if isinstance(obj, list): return [translate_json(x, lang) for x in obj]
    if isinstance(obj, dict): return {k: (v if k in ("@context", "@type", "url", "priceCurrency", "lowPrice", "highPrice", "price", "logo", "@id", "item") else translate_json(v, lang)) for k, v in obj.items()}
    return obj
