// UI chrome strings (separate from the dataset content, which is localized in the DB).
// EN is the fallback for any missing key, mirroring the backend locale rule.

export const SUPPORTED_LOCALES = ['ru', 'en', 'es', 'de', 'pt'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ru';

export const LOCALE_LABELS: Record<Locale, string> = {
  ru: 'Русский',
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  pt: 'Português',
};

type StringKey =
  | 'appTitle'
  | 'appSubtitle'
  | 'searchPlaceholder'
  | 'searchInTopic'
  | 'topicsHeading'
  | 'allTopics'
  | 'backToTopics'
  | 'cards'
  | 'messages'
  | 'results'
  | 'noResults'
  | 'noResultsHint'
  | 'searching'
  | 'loading'
  | 'updated'
  | 'confidence'
  | 'staleness'
  | 'needsReview'
  | 'needsReviewNote'
  | 'readMore'
  | 'readLess'
  | 'language'
  | 'configError'
  | 'configErrorHint'
  | 'errorTitle'
  | 'clear'
  | 'signIn'
  | 'signUp'
  | 'signOut'
  | 'email'
  | 'password'
  | 'authSubtitle'
  | 'signUpCheckEmail'
  | 'switchToSignUp'
  | 'switchToSignIn'
  | 'sessionLoading'
  | 'showInternal'
  | 'internalBadge'
  | 'statusReview'
  | 'statusExpert'
  | 'needsExpertNote'
  | 'limitedEvidence'
  | 'limitedEvidenceNote'
  | 'relatedInfo'
  | 'noRelated'
  | 'entitiesLabel'
  | 'glossaryLabel'
  | 'resourcesLabel'
  | 'navKnowledge'
  | 'navFaq'
  | 'faqSubtitle'
  | 'faqTopicsHeading'
  | 'searchFaqPlaceholder'
  | 'searchInFaqTopic'
  | 'backToFaqTopics'
  | 'questions'
  | 'mostAsked'
  | 'browseByTopic'
  | 'notFoundTitle'
  | 'notFoundHint'
  | 'openCard'
  | 'share'
  | 'linkCopied'
  | 'copyManually'
  | 'previousCard'
  | 'nextCard'
  | 'cardNavLabel'
  | 'breadcrumbLabel'
  | 'hiddenTitle'
  | 'hiddenInternal'
  | 'hiddenNeedsReview'
  | 'hiddenExpertReview'
  | 'trustTitle'
  | 'trustCommunity'
  | 'trustOutdated'
  | 'trustOfficial'
  | 'cardNotFoundTitle'
  | 'cardNotFoundHint'
  | 'searchButton'
  | 'otherCardsInTopic'
  | 'otherQuestionsInTopic'
  | 'seeWholeTopic'
  | 'topicNotFoundTitle'
  | 'topicNotFoundHint'
  | 'popularTopics';

type Dict = Record<StringKey, string>;

const en: Dict = {
  appTitle: 'Uruguay Knowledge Base',
  appSubtitle: 'Practical relocation knowledge, distilled from community chats.',
  searchPlaceholder: 'Search the knowledge base…',
  searchInTopic: 'Search in this topic…',
  topicsHeading: 'Topics',
  allTopics: 'All topics',
  backToTopics: '← All topics',
  cards: 'cards',
  messages: 'messages',
  results: 'results',
  noResults: 'Nothing found',
  noResultsHint: 'Try different keywords, or browse topics below.',
  searching: 'Searching…',
  loading: 'Loading…',
  updated: 'Updated',
  confidence: 'Confidence',
  staleness: 'Staleness',
  needsReview: 'Needs review',
  needsReviewNote: 'This information is not legally verified. Confirm with an official source or specialist.',
  readMore: 'Read more',
  readLess: 'Show less',
  language: 'Language',
  configError: 'Supabase is not configured.',
  configErrorHint: 'Copy .env.example to .env in the project root and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  errorTitle: 'Something went wrong',
  clear: 'Clear',
  signIn: 'Sign in',
  signUp: 'Create account',
  signOut: 'Sign out',
  email: 'Email',
  password: 'Password',
  authSubtitle: 'Sign in to search the knowledge base.',
  signUpCheckEmail: 'Account created. If email confirmation is on, check your inbox to finish.',
  switchToSignUp: "Don't have an account? Create one",
  switchToSignIn: 'Already have an account? Sign in',
  sessionLoading: 'Checking session…',
  showInternal: 'Show internal / unreviewed cards',
  internalBadge: 'Internal',
  statusReview: 'Needs review',
  statusExpert: 'Needs expert review',
  needsExpertNote: 'Not verified — a sensitive topic awaiting expert review. Confirm with an official source or specialist.',
  limitedEvidence: 'Limited evidence',
  limitedEvidenceNote: 'This card is weakly supported by the source messages. Treat it as a pointer, not a definitive answer.',
  relatedInfo: 'Related terms & organizations',
  noRelated: 'No related terms.',
  entitiesLabel: 'Organizations',
  glossaryLabel: 'Terms',
  resourcesLabel: 'Official resources',
  navKnowledge: 'Knowledge base',
  navFaq: 'Q&A',
  faqSubtitle: 'Answers to the questions newcomers ask most, by topic.',
  faqTopicsHeading: 'Q&A topics',
  searchFaqPlaceholder: 'Search questions & answers…',
  searchInFaqTopic: 'Search in this Q&A topic…',
  backToFaqTopics: '← All Q&A topics',
  questions: 'questions',
  mostAsked: 'Most asked',
  browseByTopic: 'Browse by topic',
  notFoundTitle: "Oops. Looks like this page doesn't exist",
  notFoundHint: "The link may be mistyped or outdated. What you're looking for may still be here — try searching, or pick a topic.",
  openCard: 'Open as a page',
  share: 'Share',
  linkCopied: 'Link copied',
  copyManually: 'Copy this link:',
  previousCard: 'Previous',
  nextCard: 'Next',
  cardNavLabel: 'More in this topic',
  breadcrumbLabel: 'Breadcrumb',
  hiddenTitle: 'Not in the public list',
  hiddenInternal: 'This card is internal: it is meant for the editorial team and is not published.',
  hiddenNeedsReview: 'This card has not been reviewed yet, so it is not published.',
  hiddenExpertReview: 'This card is waiting for an expert review, so it is not published.',
  trustTitle: 'Before you rely on this',
  trustCommunity: 'Based on community discussions, not on an official source.',
  trustOutdated: 'It may be outdated: rules and prices change.',
  trustOfficial: 'Check official sources before you act.',
  cardNotFoundTitle: "Oops. Looks like we don't have this card yet",
  cardNotFoundHint: 'The link may be incomplete or outdated, or the card has moved. The answer may still be here — try searching, or look around the topic.',
  searchButton: 'Search',
  otherCardsInTopic: 'Other cards in this topic',
  otherQuestionsInTopic: 'Other questions in this topic',
  seeWholeTopic: 'See the whole topic',
  topicNotFoundTitle: "Oops. Looks like we don't have this topic yet",
  topicNotFoundHint: 'The link may be outdated, or the topic was renamed. Try searching, or pick one of the topics below.',
  popularTopics: 'Popular topics',
};

const ru: Dict = {
  appTitle: 'База знаний по Уругваю',
  appSubtitle: 'Практические знания о переезде, собранные из чатов сообщества.',
  searchPlaceholder: 'Поиск по базе знаний…',
  searchInTopic: 'Поиск внутри темы…',
  topicsHeading: 'Темы',
  allTopics: 'Все темы',
  backToTopics: '← Все темы',
  cards: 'карточек',
  messages: 'сообщений',
  results: 'результатов',
  noResults: 'Ничего не найдено',
  noResultsHint: 'Попробуйте другие ключевые слова или выберите тему ниже.',
  searching: 'Идёт поиск…',
  loading: 'Загрузка…',
  updated: 'Обновлено',
  confidence: 'Достоверность',
  staleness: 'Риск устаревания',
  needsReview: 'Требует проверки',
  needsReviewNote: 'Эта информация юридически не проверена. Уточняйте в официальных источниках или у специалиста.',
  readMore: 'Подробнее',
  readLess: 'Свернуть',
  language: 'Язык',
  configError: 'Supabase не настроен.',
  configErrorHint: 'Скопируйте .env.example в .env в корне проекта и задайте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY.',
  errorTitle: 'Что-то пошло не так',
  clear: 'Очистить',
  signIn: 'Войти',
  signUp: 'Создать аккаунт',
  signOut: 'Выйти',
  email: 'Эл. почта',
  password: 'Пароль',
  authSubtitle: 'Войдите, чтобы искать в базе знаний.',
  signUpCheckEmail: 'Аккаунт создан. Если включено подтверждение почты, проверьте письмо.',
  switchToSignUp: 'Нет аккаунта? Создайте',
  switchToSignIn: 'Уже есть аккаунт? Войти',
  sessionLoading: 'Проверка сессии…',
  showInternal: 'Показывать внутренние / непроверенные карточки',
  internalBadge: 'Внутренняя',
  statusReview: 'Нужна проверка',
  statusExpert: 'Нужна экспертная проверка',
  needsExpertNote: 'Не проверено — чувствительная тема, ожидает экспертной проверки. Уточняйте в официальных источниках или у специалиста.',
  limitedEvidence: 'Мало подтверждений',
  limitedEvidenceNote: 'Карточка слабо подтверждена исходными сообщениями. Используйте как ориентир, а не как окончательный ответ.',
  relatedInfo: 'Связанные термины и организации',
  noRelated: 'Нет связанных терминов.',
  entitiesLabel: 'Организации',
  glossaryLabel: 'Термины',
  resourcesLabel: 'Официальные ресурсы',
  navKnowledge: 'База знаний',
  navFaq: 'Вопросы и ответы',
  faqSubtitle: 'Ответы на самые частые вопросы новоприбывших, по темам.',
  faqTopicsHeading: 'Темы вопросов и ответов',
  searchFaqPlaceholder: 'Поиск по вопросам и ответам…',
  searchInFaqTopic: 'Поиск внутри темы Q&A…',
  backToFaqTopics: '← Все темы Q&A',
  questions: 'вопросов',
  mostAsked: 'Чаще всего спрашивают',
  browseByTopic: 'По темам',
  notFoundTitle: 'Упс. Похоже, такой страницы нет',
  notFoundHint: 'Возможно, в ссылке опечатка или она устарела. То, что вы ищете, всё равно может найтись — поищите или выберите тему.',
  openCard: 'Открыть карточку',
  share: 'Поделиться',
  linkCopied: 'Ссылка скопирована',
  copyManually: 'Скопируйте ссылку:',
  previousCard: 'Предыдущая',
  nextCard: 'Следующая',
  cardNavLabel: 'Ещё в этой теме',
  breadcrumbLabel: 'Путь по разделам',
  hiddenTitle: 'Нет в общем списке',
  hiddenInternal: 'Это внутренняя карточка: она для редакции и не публикуется.',
  hiddenNeedsReview: 'Эта карточка ещё не проверена, поэтому не публикуется.',
  hiddenExpertReview: 'Эта карточка ждёт проверки экспертом, поэтому не публикуется.',
  trustTitle: 'Прежде чем полагаться на это',
  trustCommunity: 'Основано на обсуждениях в сообществе, а не на официальном источнике.',
  trustOutdated: 'Информация может устареть: правила и цены меняются.',
  trustOfficial: 'Прежде чем действовать, сверьтесь с официальными источниками.',
  cardNotFoundTitle: 'Упс. Похоже, такой карточки у нас пока нет',
  cardNotFoundHint: 'Возможно, ссылка неполная или устарела, или карточку перенесли. Ответ всё равно может найтись — поищите или загляните в тему.',
  searchButton: 'Найти',
  otherCardsInTopic: 'Другие карточки в этой теме',
  otherQuestionsInTopic: 'Другие вопросы в этой теме',
  seeWholeTopic: 'Открыть всю тему',
  topicNotFoundTitle: 'Упс. Похоже, такой темы у нас пока нет',
  topicNotFoundHint: 'Возможно, ссылка устарела или тему переименовали. Поищите или выберите одну из тем ниже.',
  popularTopics: 'Популярные темы',
};

const es: Dict = {
  appTitle: 'Base de conocimiento de Uruguay',
  appSubtitle: 'Conocimiento práctico de mudanza, extraído de chats comunitarios.',
  searchPlaceholder: 'Buscar en la base de conocimiento…',
  searchInTopic: 'Buscar en este tema…',
  topicsHeading: 'Temas',
  allTopics: 'Todos los temas',
  backToTopics: '← Todos los temas',
  cards: 'tarjetas',
  messages: 'mensajes',
  results: 'resultados',
  noResults: 'No se encontró nada',
  noResultsHint: 'Prueba otras palabras clave o explora los temas.',
  searching: 'Buscando…',
  loading: 'Cargando…',
  updated: 'Actualizado',
  confidence: 'Confianza',
  staleness: 'Riesgo de obsolescencia',
  needsReview: 'Requiere revisión',
  needsReviewNote: 'Esta información no está verificada legalmente. Confírmala con una fuente oficial o un especialista.',
  readMore: 'Leer más',
  readLess: 'Mostrar menos',
  language: 'Idioma',
  configError: 'Supabase no está configurado.',
  configErrorHint: 'Copia .env.example a .env en la raíz del proyecto y define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.',
  errorTitle: 'Algo salió mal',
  clear: 'Limpiar',
  signIn: 'Iniciar sesión',
  signUp: 'Crear cuenta',
  signOut: 'Cerrar sesión',
  email: 'Correo',
  password: 'Contraseña',
  authSubtitle: 'Inicia sesión para buscar en la base de conocimiento.',
  signUpCheckEmail: 'Cuenta creada. Si la confirmación por correo está activada, revisa tu bandeja.',
  switchToSignUp: '¿No tienes cuenta? Crea una',
  switchToSignIn: '¿Ya tienes cuenta? Inicia sesión',
  sessionLoading: 'Verificando sesión…',
  showInternal: 'Mostrar tarjetas internas / sin revisar',
  internalBadge: 'Interna',
  statusReview: 'Requiere revisión',
  statusExpert: 'Requiere revisión experta',
  needsExpertNote: 'No verificado — tema sensible pendiente de revisión experta. Confírmalo con una fuente oficial o un especialista.',
  limitedEvidence: 'Poca evidencia',
  limitedEvidenceNote: 'Esta tarjeta tiene poco respaldo en los mensajes de origen. Tómala como orientación, no como respuesta definitiva.',
  relatedInfo: 'Términos y organizaciones relacionados',
  noRelated: 'Sin términos relacionados.',
  entitiesLabel: 'Organizaciones',
  glossaryLabel: 'Términos',
  resourcesLabel: 'Recursos oficiales',
  navKnowledge: 'Base de conocimiento',
  navFaq: 'Preguntas y respuestas',
  faqSubtitle: 'Respuestas a las preguntas más frecuentes de los recién llegados, por tema.',
  faqTopicsHeading: 'Temas de preguntas y respuestas',
  searchFaqPlaceholder: 'Buscar en preguntas y respuestas…',
  searchInFaqTopic: 'Buscar en este tema de Q&A…',
  backToFaqTopics: '← Todos los temas de Q&A',
  questions: 'preguntas',
  mostAsked: 'Lo más preguntado',
  browseByTopic: 'Por tema',
  notFoundTitle: '¡Uy! Parece que esta página no existe',
  notFoundHint: 'Puede que el enlace esté mal escrito o desactualizado. Lo que buscas puede estar aquí igualmente: busca o elige un tema.',
  openCard: 'Abrir como página',
  share: 'Compartir',
  linkCopied: 'Enlace copiado',
  copyManually: 'Copia este enlace:',
  previousCard: 'Anterior',
  nextCard: 'Siguiente',
  cardNavLabel: 'Más en este tema',
  breadcrumbLabel: 'Ruta de navegación',
  hiddenTitle: 'No está en la lista pública',
  hiddenInternal: 'Esta tarjeta es interna: es para el equipo editorial y no se publica.',
  hiddenNeedsReview: 'Esta tarjeta aún no se ha revisado, por eso no se publica.',
  hiddenExpertReview: 'Esta tarjeta espera una revisión experta, por eso no se publica.',
  trustTitle: 'Antes de confiar en esto',
  trustCommunity: 'Basado en conversaciones de la comunidad, no en una fuente oficial.',
  trustOutdated: 'Puede estar desactualizado: las reglas y los precios cambian.',
  trustOfficial: 'Consulta las fuentes oficiales antes de actuar.',
  cardNotFoundTitle: '¡Uy! Parece que todavía no tenemos esta tarjeta',
  cardNotFoundHint: 'Puede que el enlace esté incompleto o desactualizado, o que la tarjeta se haya movido. La respuesta puede estar aquí igualmente: busca o echa un vistazo al tema.',
  searchButton: 'Buscar',
  otherCardsInTopic: 'Otras tarjetas de este tema',
  otherQuestionsInTopic: 'Otras preguntas de este tema',
  seeWholeTopic: 'Ver todo el tema',
  topicNotFoundTitle: '¡Uy! Parece que todavía no tenemos este tema',
  topicNotFoundHint: 'Puede que el enlace esté desactualizado o que el tema haya cambiado de nombre. Busca o elige uno de los temas de abajo.',
  popularTopics: 'Temas populares',
};

const de: Dict = {
  appTitle: 'Wissensdatenbank Uruguay',
  appSubtitle: 'Praktisches Umzugswissen, destilliert aus Community-Chats.',
  searchPlaceholder: 'Wissensdatenbank durchsuchen…',
  searchInTopic: 'In diesem Thema suchen…',
  topicsHeading: 'Themen',
  allTopics: 'Alle Themen',
  backToTopics: '← Alle Themen',
  cards: 'Karten',
  messages: 'Nachrichten',
  results: 'Ergebnisse',
  noResults: 'Nichts gefunden',
  noResultsHint: 'Versuche andere Stichwörter oder durchstöbere die Themen.',
  searching: 'Suche läuft…',
  loading: 'Wird geladen…',
  updated: 'Aktualisiert',
  confidence: 'Zuverlässigkeit',
  staleness: 'Veraltungsrisiko',
  needsReview: 'Prüfung erforderlich',
  needsReviewNote: 'Diese Informationen sind rechtlich nicht geprüft. Bestätige sie mit einer offiziellen Quelle oder einem Fachmann.',
  readMore: 'Mehr lesen',
  readLess: 'Weniger anzeigen',
  language: 'Sprache',
  configError: 'Supabase ist nicht konfiguriert.',
  configErrorHint: 'Kopiere .env.example nach .env im Projektstamm und setze VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY.',
  errorTitle: 'Etwas ist schiefgelaufen',
  clear: 'Löschen',
  signIn: 'Anmelden',
  signUp: 'Konto erstellen',
  signOut: 'Abmelden',
  email: 'E-Mail',
  password: 'Passwort',
  authSubtitle: 'Melde dich an, um die Wissensdatenbank zu durchsuchen.',
  signUpCheckEmail: 'Konto erstellt. Falls E-Mail-Bestätigung aktiv ist, prüfe dein Postfach.',
  switchToSignUp: 'Kein Konto? Erstelle eines',
  switchToSignIn: 'Schon ein Konto? Anmelden',
  sessionLoading: 'Sitzung wird geprüft…',
  showInternal: 'Interne / ungeprüfte Karten anzeigen',
  internalBadge: 'Intern',
  statusReview: 'Prüfung nötig',
  statusExpert: 'Expertenprüfung nötig',
  needsExpertNote: 'Nicht verifiziert — sensibles Thema, wartet auf Expertenprüfung. Mit offizieller Quelle oder Fachmann bestätigen.',
  limitedEvidence: 'Wenig Belege',
  limitedEvidenceNote: 'Diese Karte ist durch die Quellnachrichten schwach belegt. Als Hinweis verstehen, nicht als endgültige Antwort.',
  relatedInfo: 'Verwandte Begriffe & Organisationen',
  noRelated: 'Keine verwandten Begriffe.',
  entitiesLabel: 'Organisationen',
  glossaryLabel: 'Begriffe',
  resourcesLabel: 'Offizielle Ressourcen',
  navKnowledge: 'Wissensdatenbank',
  navFaq: 'Fragen & Antworten',
  faqSubtitle: 'Antworten auf die häufigsten Fragen von Neuankömmlingen, nach Thema.',
  faqTopicsHeading: 'Fragen-&-Antworten-Themen',
  searchFaqPlaceholder: 'Fragen & Antworten durchsuchen…',
  searchInFaqTopic: 'In diesem Q&A-Thema suchen…',
  backToFaqTopics: '← Alle Q&A-Themen',
  questions: 'Fragen',
  mostAsked: 'Am häufigsten gefragt',
  browseByTopic: 'Nach Thema',
  notFoundTitle: 'Hoppla. Diese Seite gibt es wohl nicht',
  notFoundHint: 'Vielleicht ist der Link falsch geschrieben oder veraltet. Was du suchst, gibt es vielleicht trotzdem — such danach oder wähle ein Thema.',
  openCard: 'Als Seite öffnen',
  share: 'Teilen',
  linkCopied: 'Link kopiert',
  copyManually: 'Diesen Link kopieren:',
  previousCard: 'Vorherige',
  nextCard: 'Nächste',
  cardNavLabel: 'Mehr zu diesem Thema',
  breadcrumbLabel: 'Navigationspfad',
  hiddenTitle: 'Nicht in der öffentlichen Liste',
  hiddenInternal: 'Diese Karte ist intern: Sie ist für das Redaktionsteam gedacht und wird nicht veröffentlicht.',
  hiddenNeedsReview: 'Diese Karte wurde noch nicht geprüft und wird daher nicht veröffentlicht.',
  hiddenExpertReview: 'Diese Karte wartet auf eine Expertenprüfung und wird daher nicht veröffentlicht.',
  trustTitle: 'Bevor du dich darauf verlässt',
  trustCommunity: 'Beruht auf Diskussionen in der Community, nicht auf einer offiziellen Quelle.',
  trustOutdated: 'Kann veraltet sein: Regeln und Preise ändern sich.',
  trustOfficial: 'Prüfe offizielle Quellen, bevor du handelst.',
  cardNotFoundTitle: 'Hoppla. Diese Karte haben wir wohl noch nicht',
  cardNotFoundHint: 'Vielleicht ist der Link unvollständig oder veraltet, oder die Karte ist umgezogen. Die Antwort gibt es vielleicht trotzdem — such danach oder schau dich im Thema um.',
  searchButton: 'Suchen',
  otherCardsInTopic: 'Weitere Karten in diesem Thema',
  otherQuestionsInTopic: 'Weitere Fragen in diesem Thema',
  seeWholeTopic: 'Ganzes Thema ansehen',
  topicNotFoundTitle: 'Hoppla. Dieses Thema haben wir wohl noch nicht',
  topicNotFoundHint: 'Vielleicht ist der Link veraltet oder das Thema wurde umbenannt. Such danach oder wähle eines der Themen unten.',
  popularTopics: 'Beliebte Themen',
};

const pt: Dict = {
  appTitle: 'Base de Conhecimento do Uruguai',
  appSubtitle: 'Conhecimento prático de mudança, extraído de chats da comunidade.',
  searchPlaceholder: 'Buscar na base de conhecimento…',
  searchInTopic: 'Buscar neste tema…',
  topicsHeading: 'Temas',
  allTopics: 'Todos os temas',
  backToTopics: '← Todos os temas',
  cards: 'cartões',
  messages: 'mensagens',
  results: 'resultados',
  noResults: 'Nada encontrado',
  noResultsHint: 'Tente outras palavras-chave ou explore os temas abaixo.',
  searching: 'Buscando…',
  loading: 'Carregando…',
  updated: 'Atualizado',
  confidence: 'Confiança',
  staleness: 'Risco de desatualização',
  needsReview: 'Precisa de revisão',
  needsReviewNote: 'Esta informação não foi verificada legalmente. Confirme com uma fonte oficial ou especialista.',
  readMore: 'Ler mais',
  readLess: 'Mostrar menos',
  language: 'Idioma',
  configError: 'O Supabase não está configurado.',
  configErrorHint: 'Copie .env.example para .env na raiz do projeto e defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.',
  errorTitle: 'Algo deu errado',
  clear: 'Limpar',
  signIn: 'Entrar',
  signUp: 'Criar conta',
  signOut: 'Sair',
  email: 'E-mail',
  password: 'Senha',
  authSubtitle: 'Entre para buscar na base de conhecimento.',
  signUpCheckEmail: 'Conta criada. Se a confirmação por e-mail estiver ativada, verifique sua caixa de entrada.',
  switchToSignUp: 'Não tem conta? Crie uma',
  switchToSignIn: 'Já tem conta? Entrar',
  sessionLoading: 'Verificando sessão…',
  showInternal: 'Mostrar cartões internos / não revisados',
  internalBadge: 'Interno',
  statusReview: 'Precisa de revisão',
  statusExpert: 'Precisa de revisão especializada',
  needsExpertNote: 'Não verificado — tema sensível aguardando revisão especializada. Confirme com uma fonte oficial ou especialista.',
  limitedEvidence: 'Evidência limitada',
  limitedEvidenceNote: 'Este cartão tem pouco respaldo nas mensagens de origem. Trate-o como uma indicação, não como resposta definitiva.',
  relatedInfo: 'Termos e organizações relacionados',
  noRelated: 'Nenhum termo relacionado.',
  entitiesLabel: 'Organizações',
  glossaryLabel: 'Termos',
  resourcesLabel: 'Recursos oficiais',
  navKnowledge: 'Base de conhecimento',
  navFaq: 'Perguntas e respostas',
  faqSubtitle: 'Respostas às perguntas mais frequentes de quem chega, por tema.',
  faqTopicsHeading: 'Temas de perguntas e respostas',
  searchFaqPlaceholder: 'Buscar em perguntas e respostas…',
  searchInFaqTopic: 'Buscar neste tema de perguntas e respostas…',
  backToFaqTopics: '← Todos os temas de perguntas e respostas',
  questions: 'perguntas',
  mostAsked: 'Mais perguntadas',
  browseByTopic: 'Navegar por tema',
  notFoundTitle: 'Ops. Parece que esta página não existe',
  notFoundHint: 'O link pode estar digitado errado ou desatualizado. O que você procura ainda pode estar aqui — faça uma busca ou escolha um tema.',
  openCard: 'Abrir como página',
  share: 'Compartilhar',
  linkCopied: 'Link copiado',
  copyManually: 'Copie este link:',
  previousCard: 'Anterior',
  nextCard: 'Próximo',
  cardNavLabel: 'Mais neste tema',
  breadcrumbLabel: 'Trilha de navegação',
  hiddenTitle: 'Fora da lista pública',
  hiddenInternal: 'Este cartão é interno: é para a equipe editorial e não é publicado.',
  hiddenNeedsReview: 'Este cartão ainda não foi revisado, por isso não é publicado.',
  hiddenExpertReview: 'Este cartão aguarda revisão especializada, por isso não é publicado.',
  trustTitle: 'Antes de confiar nisso',
  trustCommunity: 'Baseado em conversas da comunidade, não em uma fonte oficial.',
  trustOutdated: 'Pode estar desatualizado: regras e preços mudam.',
  trustOfficial: 'Consulte fontes oficiais antes de agir.',
  cardNotFoundTitle: 'Ops. Parece que ainda não temos este cartão',
  cardNotFoundHint: 'O link pode estar incompleto ou desatualizado, ou o cartão mudou de lugar. A resposta ainda pode estar aqui — faça uma busca ou dê uma olhada no tema.',
  searchButton: 'Buscar',
  otherCardsInTopic: 'Outros cartões deste tema',
  otherQuestionsInTopic: 'Outras perguntas deste tema',
  seeWholeTopic: 'Ver o tema inteiro',
  topicNotFoundTitle: 'Ops. Parece que ainda não temos este tema',
  topicNotFoundHint: 'O link pode estar desatualizado ou o tema mudou de nome. Faça uma busca ou escolha um dos temas abaixo.',
  popularTopics: 'Temas populares',
};

const DICTS: Record<Locale, Dict> = { en, ru, es, de, pt };

export function t(locale: string, key: StringKey): string {
  const dict = DICTS[locale as Locale] ?? en;
  return dict[key] ?? en[key];
}
