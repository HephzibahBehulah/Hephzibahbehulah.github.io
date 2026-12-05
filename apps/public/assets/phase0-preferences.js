(() => {
  const languages = ['en', 'de', 'yo', 'pcm'];
  const translations = {
    'About': ['Über uns', 'Nípa wa', 'About us'],
    'Films & Stories': ['Filme & Geschichten', 'Fídíò àti ìtàn', 'Films and tori'],
    'Menu': ['Menü', 'Àkójọ', 'Menu'],
    'Skip to content': ['Zum Inhalt springen', 'Lọ sí àkóónú', 'Go to the content'],
    'Your name': ['Ihr Name', 'Orúkọ rẹ', 'Your name'],
    'Your email': ['Ihre E-Mail-Adresse', 'Àdírẹ́sì í-meèlì rẹ', 'Your email'],
    'Your message': ['Ihre Nachricht', 'Ọ̀rọ̀ rẹ', 'Your message'],
    'Which brand?': ['Welche Marke?', 'Àmì ọjà wo?', 'Which brand?'],
    'Product question': ['Produktfrage', 'Ìbéèrè nípa ọjà', 'Product question'],
    'Collaboration': ['Zusammenarbeit', 'Ìfọwọ́sowọ́pọ̀', 'Work together'],
    'Feedback': ['Feedback', 'Èrò rẹ', 'Feedback'],
    'Something else': ['Etwas anderes', 'Nǹkan mìíràn', 'Something else'],
    'Not sure / General enquiry': ['Allgemeine Anfrage', 'Ìbéèrè gbogbogbò', 'General question'],
    'Prepare email': ['E-Mail vorbereiten', 'Pèsè í-meèlì', 'Prepare email'],
    'Copy message': ['Nachricht kopieren', 'Ṣẹ̀dà ọ̀rọ̀', 'Copy message'],
    'Follow your curiosity.': ['Folgen Sie Ihrer Neugier.', 'Tẹ̀ lé ohun tí o fẹ́ mọ̀.', 'Follow wetin you wan learn.'],
    'Find your world': ['Finden Sie Ihren Bereich', 'Wá ẹ̀ka rẹ', 'Find your own area'],
    'Start a conversation': ['Gespräch beginnen', 'Bẹ̀rẹ̀ ìjíròrò', 'Start a conversation'],
    'Bring your perspective.': ['Bringen Sie Ihre Perspektive ein.', 'Mú èrò rẹ wá.', 'Bring your own view.'],
    'Before you say hello.': ['Bevor Sie Hallo sagen.', 'Kí o tó kí wa.', 'Before you say hello.'],
    'Message copied. Choose a contact channel in the footer to send it.': ['Nachricht kopiert. Wählen Sie zum Senden einen Kontaktkanal in der Fußzeile.', 'A ti ṣẹ̀dà ọ̀rọ̀. Yan ọ̀nà ìbánisọ̀rọ̀ ní ìsàlẹ̀ ojú ìwé láti fi ránṣẹ́.', 'Message don copy. Choose contact channel for footer to send am.'],
    'Please enter your name and a message.': ['Bitte geben Sie Ihren Namen und eine Nachricht ein.', 'Jọ̀wọ́ kọ orúkọ rẹ àti ọ̀rọ̀ kan.', 'Abeg enter your name and message.'],
    'Open your account': ['Ihr Konto öffnen', 'Ṣí àkáǹtì rẹ', 'Open your account'],
    'Sign in or create an account': ['Anmelden oder Konto erstellen', 'Wọlé tàbí dá àkáǹtì sílẹ̀', 'Sign in or make account'],
    'Account status unavailable': ['Kontostatus nicht verfügbar', 'A kò rí ipò àkáǹtì', 'Account status no dey available'],
    'Overview': ['Übersicht', 'Àkótán', 'Overview'],
    'Brands': ['Marken', 'Àwọn àmì ọjà', 'Brands'],
    'Logs': ['Protokolle', 'Àkọsílẹ̀ ìṣẹ̀lẹ̀', 'Logs'],
    'Portfolio overview': ['Portfolioübersicht', 'Àkótán gbogbo iṣẹ́', 'Portfolio overview'],
    'Brand dashboards': ['Markenübersicht', 'Àwọn pánẹ́ẹ̀lì àmì ọjà', 'Brand dashboards'],
    'Product dashboards': ['Produktübersicht', 'Àwọn pánẹ́ẹ̀lì ọjà', 'Product dashboards'],
    'Public content control': ['Öffentliche Inhalte verwalten', 'Ìṣàkóso àkóónú gbangba', 'Manage public content'],
    'Security & event analysis': ['Sicherheits- und Ereignisanalyse', 'Àyẹ̀wò ààbò àti ìṣẹ̀lẹ̀', 'Check security events'],
    'Releases & integrations': ['Releases und Integrationen', 'Ìtẹ̀jáde àti ìsopọ̀', 'Releases and connections'],
    'Repository ownership': ['Repository-Zuständigkeit', 'Olúwa ibi ìpamọ́ kóòdù', 'Who owns each repository'],
    'Approvals & audit': ['Freigaben und Prüfprotokoll', 'Ìfọwọ́sí àti àyẹ̀wò', 'Approvals and audit'],
    'Technical Terminal': ['Technisches Terminal', 'Terminal iṣẹ́ ẹ̀rọ', 'Technical Terminal'],
    'Settings': ['Einstellungen', 'Ètò', 'Settings'],
    'Public site': ['Öffentliche Website', 'Ojúlé gbangba', 'Public site'],
    'Local preview · read only': ['Lokale Vorschau · schreibgeschützt', 'Àwòkọ́ṣe agbègbè · kíkà nìkan', 'Local preview · read only'],
    'Sound muted': ['Ton aus', 'Ohùn ti pa', 'Sound muted'],
    'Replay film': ['Film neu starten', 'Tun fídíò ṣiṣẹ́', 'Play film again'],
    'Product in action': ['Produkt im Einsatz', 'Ọjà nígbà iṣẹ́', 'See product as e dey work'],
    'Manage this product': ['Dieses Produkt verwalten', 'Ṣàkóso ọjà yìí', 'Manage this product'],
    'View film': ['Film ansehen', 'Wo fídíò', 'Watch film'],
    'Sound on': ['Ton einschalten', 'Tan ohùn', 'Sound on'],
    'Sound off': ['Ton ausschalten', 'Pa ohùn', 'Sound off'],
    'Showroom sound': ['Showroom-Ton', 'Ohùn fídíò', 'Showroom sound'],
    'Watch walkthrough': ['Anleitung ansehen', 'Wo ìfihàn ìlò', 'Watch how e dey work'],
    'Back to trailer': ['Zurück zum Trailer', 'Padà sí àwòkọ́ṣe', 'Go back to trailer'],
    'Watch in 4K': ['In 4K ansehen', 'Wò ní 4K', 'Watch in 4K'],
    'Use HD': ['HD verwenden', 'Lo HD', 'Use HD'],
    'Change walkthrough quality': ['Videoauflösung ändern', 'Yí ìmú fídíò padà', 'Change video quality'],
    'Full screen': ['Vollbild', 'Gbogbo ojú iboju', 'Full screen'],
    'Exit full screen': ['Vollbild beenden', 'Jáde kúrò ní gbogbo ojú iboju', 'Comot from full screen'],
    'Showroom full screen': ['Showroom im Vollbild', 'Fídíò ní gbogbo ojú iboju', 'Showroom full screen'],
    'Explore this product': ['Dieses Produkt entdecken', 'Ṣàwárí ọjà yìí', 'Check this product'],
    'Pause product previews': ['Produktvorschauen pausieren', 'Dá àwòkọ́ṣe àwọn ọjà dúró', 'Pause product previews'],
    'Play product previews': ['Produktvorschauen abspielen', 'Mú àwòkọ́ṣe àwọn ọjà ṣiṣẹ́', 'Play product previews'],
    'Open interactive map': ['Interaktive Karte öffnen', 'Ṣí maapu ìbáṣepọ̀', 'Open interactive map'],
    'Pause brand videos': ['Markenvideos pausieren', 'Dá àwọn fídíò àmì ọjà dúró', 'Pause brand videos'],
    'Play brand videos': ['Markenvideos abspielen', 'Mú àwọn fídíò àmì ọjà ṣiṣẹ́', 'Play brand videos'],
    'Language': ['Sprache', 'Èdè', 'Language'],
    'Switch to light theme': ['Helles Design einschalten', 'Tan àwọ̀ ìmọ́lẹ̀', 'Switch to light theme'],
    'Switch to dark theme': ['Dunkles Design einschalten', 'Tan àwọ̀ òkùnkùn', 'Switch to dark theme'],
    'Products': ['Produkte', 'Àwọn ọjà', 'Products'],
    'Stories': ['Geschichten', 'Àwọn ìtàn', 'Tori dem'],
    'Ecosystem': ['Ökosystem', 'Àgbájọ iṣẹ́', 'Ecosystem'],
    'Profile & tools': ['Profil & Tools', 'Àkọsílẹ̀ àti irinṣẹ́', 'Profile and tools'],
    'Contact': ['Kontakt', 'Kàn sí wa', 'Contact us'],
    'Find a product': ['Produkt finden', 'Wá ọjà kan', 'Find product'],
    'Main navigation': ['Hauptnavigation', 'Àkójọ ìtọ́sọ́nà', 'Main menu'],
    'Faith. Innovation.': ['Glaube. Innovation.', 'Ìgbàgbọ́. Ìmúdàgbàsókè.', 'Faith. New ideas.'],
    'Intelligence. Leadership.': ['Intelligenz. Führung.', 'Ọgbọ́n. Aṣáájú.', 'Wisdom. Leadership.'],
    'Hephzibah Behulah brings together distinct work in engineering, trading, artificial intelligence, evangelism and civic leadership. Explore the products and the real interfaces built by their teams.': [
      'Hephzibah Behulah vereint Projekte in den Bereichen Ingenieurwesen, Handel, künstliche Intelligenz, Evangelisation und gesellschaftliches Engagement. Entdecken Sie die Produkte und die Anwendungen, die unsere Teams entwickelt haben.',
      'Hephzibah Behulah kó iṣẹ́ ẹ̀rọ, òwò, òye atọwọ́dá, ìhìnrere àti aṣáájú àwùjọ jọ. Ṣàwárí àwọn ọjà àti àwọn ètò tí àwọn ẹgbẹ́ wa kọ́.',
      'Hephzibah Behulah bring engineering, trading, artificial intelligence, evangelism and community leadership together. See the products and the real apps wey our teams build.',
    ],
    'Explore our brands': ['Unsere Marken entdecken', 'Ṣàwárí àwọn àmì ọjà wa', 'Check out our brands'],
    'Discover the products': ['Produkte entdecken', 'Ṣàwárí àwọn ọjà', 'See our products'],
    'Explore the connected company.': ['Entdecken Sie unser Unternehmensnetzwerk.', 'Ṣàwárí bí àwọn ẹ̀ka wa ṣe so pọ̀.', 'See how our company connect.'],
    'Choose a field, then follow its branches to the products built for that work.': [
      'Wählen Sie einen Bereich und folgen Sie den Verzweigungen zu den passenden Produkten.',
      'Yan ẹ̀ka kan, kí o sì tẹ̀ lé àwọn ẹ̀ka rẹ̀ sí àwọn ọjà tí a ṣe fún iṣẹ́ náà.',
      'Choose one field, then follow the branches to see the products wey we build for that work.',
    ],
    'Explore the products at work': ['Produkte im Einsatz erleben', 'Wo bí àwọn ọjà ṣe ń ṣiṣẹ́', 'See the products as dem dey work'],
    'Explore products from across the company and continue into each product’s own workspace.': [
      'Entdecken Sie Produkte aus allen Geschäftsbereichen und öffnen Sie den jeweiligen Arbeitsbereich.',
      'Ṣàwárí àwọn ọjà láti gbogbo ẹ̀ka ilé-iṣẹ́, kí o sì ṣí ibi iṣẹ́ ọjà kọ̀ọ̀kan.',
      'See products from all parts of the company and open each product workspace.',
    ],
    'Find the right place to begin.': ['Finden Sie den passenden Einstieg.', 'Wá ibi tó dára láti bẹ̀rẹ̀.', 'Find where to start.'],
    'Search by product, subject or task to find the experience that fits what you want to do.': [
      'Suchen Sie nach Produkt, Thema oder Aufgabe, um die passende Anwendung zu finden.',
      'Wá nípa ọjà, kókó tàbí iṣẹ́ láti rí ètò tó bá ohun tí o fẹ́ ṣe mu.',
      'Search by product, topic or task to find wetin fit the work wey you wan do.',
    ],
    'Search products, topics, or workflows…': ['Produkte, Themen oder Abläufe suchen…', 'Wá ọjà, kókó tàbí ọ̀nà iṣẹ́…', 'Search for product, topic or how the work dey go…'],
    'Search products': ['Produkte suchen', 'Wá àwọn ọjà', 'Search products'],
    'No products match this search. Try another word or division.': [
      'Keine passenden Produkte. Versuchen Sie einen anderen Begriff oder Bereich.',
      'Kò sí ọjà tó bá ìwádìí yìí mu. Gbìyànjú ọ̀rọ̀ tàbí ẹ̀ka mìíràn.',
      'No product match this search. Try another word or division.',
    ],
    'Explore product': ['Produkt entdecken', 'Ṣàwárí ọjà', 'Check this product'],
    'Open product': ['Produkt öffnen', 'Ṣí ọjà', 'Open product'],
    'People, ideas and learning tools.': ['Menschen, Ideen und Lernwerkzeuge.', 'Àwọn ènìyàn, èrò àti irinṣẹ́ ìkẹ́kọ̀ọ́.', 'People, ideas and tools to learn.'],
    'Company overview': ['Unternehmensübersicht', 'Àkótán ilé-iṣẹ́', 'About the company'],
    'Home': ['Startseite', 'Ojú ìwé àkọ́kọ́', 'Home'],
    'Learn': ['Lernen', 'Kẹ́kọ̀ọ́', 'Learn'],
    'How it works': ['So funktioniert es', 'Bí ó ṣe ń ṣiṣẹ́', 'How e dey work'],
    'Inside the workspace': ['Im Arbeitsbereich', 'Nínú ibi iṣẹ́', 'Inside the workspace'],
    'Explore more products': ['Weitere Produkte entdecken', 'Ṣàwárí àwọn ọjà mìíràn', 'See more products'],
    'Browse all products': ['Alle Produkte ansehen', 'Wo gbogbo ọjà', 'See all products'],
    'Help & docs': ['Hilfe & Dokumentation', 'Ìrànlọ́wọ́ àti ìwé ìtọ́sọ́nà', 'Help and docs'],
    'Previous spot': ['Vorheriger Clip', 'Fídíò tó ṣáájú', 'Previous clip'],
    'Next spot': ['Nächster Clip', 'Fídíò tó tẹ̀ lé', 'Next clip'],
    'Play': ['Abspielen', 'Mú ṣiṣẹ́', 'Play'],
    'Pause': ['Pausieren', 'Dá dúró', 'Pause'],
    'Play showroom': ['Showroom abspielen', 'Mú àwọn fídíò ṣiṣẹ́', 'Play showroom'],
    'Pause showroom': ['Showroom pausieren', 'Dá àwọn fídíò dúró', 'Pause showroom'],
  };
  const aliases = new Map(Object.entries(translations).flatMap(([source, variants]) =>
    [source, ...variants].map(value => [value, source])));
  const root = document.documentElement;
  const read = key => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };
  const sharedPreference = key => document.cookie.split('; ').find(entry => entry.startsWith(key + '='))?.slice(key.length + 1) || read(key);
  const sharedLanguage = new URLSearchParams(location.search).get('lang') || sharedPreference('hb_language');
  const initialLanguage = sharedLanguage === 'pid' ? 'pcm' : sharedLanguage;
  let language = languages.includes(initialLanguage) ? initialLanguage : 'en';
  let theme = sharedPreference('hb-colour-theme') === 'light' ? 'light' : 'dark';
  const switches = document.querySelectorAll('[data-site-language]');
  const toggles = document.querySelectorAll('[data-site-theme]');
  const attributes = ['aria-label', 'placeholder', 'title'];

  function translate(value) {
    return value.replace(/^(\s*)(.*?)(\s*(?:[↓↗→]\s*)?)$/u, (whole, before, label, after) => {
      const source = aliases.get(label);
      if (!source) return whole;
      return before + (translations[source][languages.indexOf(language) - 1] ?? source) + after;
    });
  }

  function localize(element) {
    if (element.nodeType === Node.TEXT_NODE) {
      if (element.parentElement?.closest('script, style, select[data-site-language], textarea, [translate="no"]')) return;
      const value = translate(element.data);
      if (value !== element.data) element.data = value;
      return;
    }
    if (element.nodeType !== Node.ELEMENT_NODE) return;
    if (element.closest('[translate="no"]')) return;
    for (const attr of attributes) {
      const label = element.getAttribute(attr);
      if (label === null) continue;
      const value = translate(label);
      if (value !== label) element.setAttribute(attr, value);
    }
    for (const child of element.childNodes) localize(child);
  }

  function applyTheme() {
    root.dataset.theme = theme;
    root.dataset.hbTheme = theme;
    root.style.colorScheme = theme;
    for (const button of toggles) {
      const light = theme === 'light';
      button.textContent = light ? '☾' : '☀';
      const label = translate(light ? 'Switch to dark theme' : 'Switch to light theme');
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  function applyLanguage() {
    root.lang = language;
    for (const select of switches) select.value = language;
    localize(document.body);
    applyTheme();
  }

  function rememberPreference(key, value) {
    save(key, value);
    if (location.hostname === 'hephzibahbehulah.com') document.cookie = key + '=' + value + '; Domain=hephzibahbehulah.com; Path=/; Max-Age=31536000; SameSite=Lax; Secure';
  }

  for (const select of switches) select.addEventListener('change', () => {
    language = select.value;
    rememberPreference('hb_language', language === 'pcm' ? 'pid' : language);
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    applyLanguage();
  });
  for (const button of toggles) button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    rememberPreference('hb-colour-theme', theme);
    applyTheme();
  });

  const accountIndicators = document.querySelectorAll('[data-account-indicator]');
  let accountCheck = null;
  let accountCheckedAt = 0;
  const syncAccountIndicators = async () => {
    if (accountCheck) return accountCheck;
    if (Date.now() - accountCheckedAt < 15000) return;
    accountCheck = (async () => {
    let authenticated = false;
    let verified = false;
    try {
      const response = await fetch('/api/member/session', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        authenticated = Boolean((await response.json()).authenticated);
        verified = true;
      }
    } catch {}
    for (const link of accountIndicators) {
      link.dataset.authenticated = String(authenticated && verified);
      link.dataset.accountState = !verified ? 'unknown' : authenticated ? 'active' : 'signed-out';
      const label = translate(verified ? authenticated ? 'Open your account' : 'Sign in or create an account' : 'Account status unavailable');
      link.setAttribute('aria-label', label);
      link.title = label;
    }
    accountCheckedAt = Date.now();
    })();
    try { await accountCheck; } finally { accountCheck = null; }
  };
  if (accountIndicators.length) syncAccountIndicators();
  window.addEventListener('focus', syncAccountIndicators);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncAccountIndicators(); });
  applyLanguage();
  new MutationObserver(records => {
    if (language === 'en') return;
    for (const record of records) {
      if (record.type === 'childList') {
        for (const node of record.addedNodes) localize(node);
      } else {
        localize(record.target);
      }
    }
  }).observe(document.body, {subtree:true, childList:true, characterData:true,
    attributes:true, attributeFilter:attributes});
})();
