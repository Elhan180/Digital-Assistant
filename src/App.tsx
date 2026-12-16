import {type FormEvent, useEffect, useMemo, useState } from "react";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
type Language = "ru" | "kg" | "en";

const regions = {
  ru: {
    Бишкек: ["Ленинский район", "Октябрьский район", "Первомайский район", "Свердловский район"],
    Ош: ["Алайский район", "Араванский район", "Кара-Сууйский район", "Ноокатский район"],
    Чүй: ["Аламудунский район", "Жайылский район", "Сокулукский район", "Ысык-Атинский район"],
    "Иссык-Куль": ["Ак-Суйский район", "Жети-Огузский район", "Тонский район", "Тюпский район"],
  },
  kg: {
    Бишкек: ["Ленин району", "Октябрь району", "Биринчи Май району", "Свердлов району"],
    Ош: ["Алай району", "Араван району", "Кара-Суу району", "Ноокат району"],
    Чүй: ["Аламүдүн району", "Жайыл району", "Сокулук району", "Ысык-Ата району"],
    "Ысык-Көл": ["Ак-Суу району", "Жети-Өгүз району", "Тоң району", "Түп району"],
  },
  en: {
    Bishkek: ["Lenin district", "Oktyabr district", "Pervomay district", "Sverdlov district"],
    Osh: ["Alay district", "Aravan district", "Kara-Suu district", "Nookat district"],
    Chuy: ["Alamudun district", "Jaiyl district", "Sokuluk district", "Ysyk-Ata district"],
    "Issyk-Kul": ["Ak-Suu district", "Jeti-Oguz district", "Ton district", "Tup district"],
  },
};

const copy = {
  ru: {
    nav: ["Как это работает", "Частые вопросы"],
    eyebrow: "Цифровой помощник государственных услуг",
    title: "Госуслуги — проще, чем кажется",
    subtitle: "Расскажите, что вам нужно. Помощник найдёт подходящую услугу, объяснит документы и подскажет следующий шаг.",
    badges: ["24/7 онлайн", "3 языка", "Без очередей"],
    chatTitle: "ИИ-помощник",
    online: "На связи",
    welcome: "Здравствуйте! Я помогу разобраться с государственными услугами Кыргызстана.",
    location: "Для начала выберите ваш город или область и район — так мои ответы будут точнее.",
    city: "Город или область",
    district: "Район",
    chooseCity: "Выберите регион",
    chooseDistrict: "Выберите район",
    start: "Начать консультацию",
    ready: "Отлично, регион выбран. С каким вопросом вам помочь?",
    quick: ["Получить паспорт", "Оформить пособие", "Проверить штраф", "Сменить прописку"],
    placeholder: "Напишите ваш вопрос...",
    send: "Отправить",
    privacy: "Не указывайте пароли и данные банковских карт",
    faqKicker: "Всё важное — коротко",
    faqTitle: "Частые вопросы",
    faqSubtitle: "Ответы о работе помощника и государственных услугах.",
    faq: [
      ["Какие услуги знает помощник?", "Помощник подсказывает по документам, регистрации, пособиям, справкам, налогам, транспорту и другим востребованным государственным услугам."],
      ["Можно ли подать заявление прямо в чате?", "Помощник объяснит порядок и направит на официальный сервис для безопасной подачи заявления. Сам чат не заменяет государственный портал."],
      ["Мои сообщения сохраняются?", "Не отправляйте в чат пароли, банковские данные и коды подтверждения. Для персональных операций используйте только официальные государственные сервисы."],
      ["Что делать, если ответ не помог?", "Уточните вопрос или выберите свой регион. Если потребуется, помощник подскажет контакты нужного ведомства или ЦОНа."],
    ],
    footer: "Информационный помощник государственных услуг Кыргызской Республики",
    disclaimer: "Ответы носят справочный характер",
  },
  kg: {
    nav: ["Кантип иштейт", "Көп берилүүчү суроолор"],
    eyebrow: "Мамлекеттик кызматтардын санарип жардамчысы",
    title: "Мамлекеттик кызматтар эми оңой",
    subtitle: "Сизге эмне керек экенин жазыңыз. Жардамчы керектүү кызматты таап, документтерди түшүндүрүп, кийинки кадамды көрсөтөт.",
    badges: ["24/7 онлайн", "3 тил", "Кезексиз"],
    chatTitle: "AI-жардамчы",
    online: "Байланышта",
    welcome: "Саламатсызбы! Мен Кыргызстандын мамлекеттик кызматтары боюнча жардам берем.",
    location: "Адегенде шаарыңызды же облусуңузду жана районуңузду тандаңыз — ошондо жоопторум так болот.",
    city: "Шаар же облус",
    district: "Район",
    chooseCity: "Аймакты тандаңыз",
    chooseDistrict: "Районду тандаңыз",
    start: "Кеңешүүнү баштоо",
    ready: "Сонун, аймак тандалды. Кайсы суроо боюнча жардам берейин?",
    quick: ["Паспорт алуу", "Жөлөкпул алуу", "Айып пулду текшерүү", "Каттоону өзгөртүү"],
    placeholder: "Сурооңузду жазыңыз...",
    send: "Жөнөтүү",
    privacy: "Сырсөздөрдү жана банк картасынын маалыматтарын жазбаңыз",
    faqKicker: "Маанилүү нерселер кыскача",
    faqTitle: "Көп берилүүчү суроолор",
    faqSubtitle: "Жардамчы жана мамлекеттик кызматтар тууралуу жооптор.",
    faq: [
      ["Жардамчы кайсы кызматтарды билет?", "Жардамчы документтер, каттоо, жөлөкпулдар, маалымкаттар, салыктар, транспорт жана башка мамлекеттик кызматтар боюнча маалымат берет."],
      ["Арызды чат аркылуу берсе болобу?", "Жардамчы жол-жобону түшүндүрүп, арыз берүү үчүн расмий сервиске багыттайт. Чат мамлекеттик порталды алмаштырбайт."],
      ["Менин билдирүүлөрүм сакталабы?", "Чатка сырсөздөрдү, банктык маалыматтарды жана ырастоо коддорун жөнөтпөңүз. Жеке операциялар үчүн расмий сервистерди гана колдонуңуз."],
      ["Жооп жардам бербесе эмне кылуу керек?", "Суроону тактап же аймагыңызды тандаңыз. Зарыл болсо, жардамчы тиешелүү мекеменин же КТБнын байланышын көрсөтөт."],
    ],
    footer: "Кыргыз Республикасынын мамлекеттик кызматтарынын маалыматтык жардамчысы",
    disclaimer: "Жооптор маалыматтык мүнөздө берилет",
  },
  en: {
    nav: ["How it works", "FAQ"],
    eyebrow: "Digital public services assistant",
    title: "Public services, made simple",
    subtitle: "Tell us what you need. The assistant will find the right service, explain the documents and guide your next step.",
    badges: ["Online 24/7", "3 languages", "No queues"],
    chatTitle: "AI assistant",
    online: "Online",
    welcome: "Hello! I can help you navigate public services in Kyrgyzstan.",
    location: "First, select your city or region and district — this will make my answers more accurate.",
    city: "City or region",
    district: "District",
    chooseCity: "Select a region",
    chooseDistrict: "Select a district",
    start: "Start consultation",
    ready: "Great, your region is selected. What can I help you with?",
    quick: ["Get a passport", "Apply for benefits", "Check a fine", "Change registration"],
    placeholder: "Type your question...",
    send: "Send",
    privacy: "Never share passwords or bank card details",
    faqKicker: "The essentials, explained",
    faqTitle: "Frequently asked questions",
    faqSubtitle: "Answers about the assistant and public services.",
    faq: [
      ["What services does the assistant know?", "The assistant covers documents, registration, benefits, certificates, taxes, transport and other popular public services."],
      ["Can I submit an application in the chat?", "The assistant explains the process and directs you to the official service for a secure application. This chat does not replace the government portal."],
      ["Are my messages stored?", "Do not share passwords, banking data or verification codes. Use official public services for all personal transactions."],
      ["What if the answer does not help?", "Clarify your question or select your region. If needed, the assistant will provide contacts for the relevant office or public service centre."],
    ],
    footer: "Public services information assistant of the Kyrgyz Republic",
    disclaimer: "Answers are provided for information only",
  },
};

const featureCopy = {
  ru: {
    auth: "Войти / Регистрация",
    login: "Вход",
    register: "Регистрация",
    email: "Электронная почта",
    password: "Пароль",
    name: "Имя и фамилия",
    continue: "Продолжить",
    menu: "Открыть меню",
    close: "Закрыть",
    profile: "Профиль",
    settings: "Настройки",
    home: "Главная",
    assistant: "Чат помощника",
    menuTitle: "Личный кабинет",
    menuSubtitle: "Государственные услуги в одном месте",
    toolsTitle: "Что вы хотите сделать?",
    map: "Карта госучреждений",
    mapText: "ЦОНы и государственные структуры рядом",
    explain: "Объяснение документов",
    explainText: "Понятно объясним содержание документа",
    check: "Проверка документов",
    checkText: "Проверим фото документа и подскажем ошибки",
    mapTitle: "Карта государственных учреждений",
    mapDescription: "Найдите ближайший ЦОН или ведомство и узнайте, какие документы там можно получить.",
    nearby: "Рядом с вами",
    explainTitle: "Объяснение документа",
    explainDescription: "Загрузите документ, и помощник объяснит его простыми словами.",
    checkTitle: "Проверка документа",
    checkDescription: "Загрузите фото или скан — помощник проверит качество и подскажет, всё ли заполнено.",
    upload: "Перетащите файл сюда",
    uploadAlt: "или выберите на устройстве",
    selectFile: "Выбрать файл",
    formats: "PDF, JPG или PNG до 10 МБ",
    selected: "Файл выбран",
    promptExplain: "Объясни этот документ простыми словами и выдели самое важное.",
    promptCheck: "Проверь этот документ: качество фото, заполнение полей и возможные ошибки.",
    analyzing: "Анализирую документ",
    removeFile: "Удалить файл",
    signInWarning: "Зайдите в аккаунт",
    catalog: "Каталог документов",
    catalogTitle: "Каталог документов",
    catalogSubtitle: "Шаблоны, заявления и справки для популярных госуслуг",
    catalogSearch: "Найти документ...",
    documentsFound: "документов",
  },
  kg: {
    auth: "Кирүү / Катталуу",
    login: "Кирүү",
    register: "Катталуу",
    email: "Электрондук почта",
    password: "Сырсөз",
    name: "Аты-жөнү",
    continue: "Улантуу",
    menu: "Менюну ачуу",
    close: "Жабуу",
    profile: "Профиль",
    settings: "Жөндөөлөр",
    home: "Башкы бет",
    assistant: "Жардамчынын чаты",
    menuTitle: "Жеке кабинет",
    menuSubtitle: "Мамлекеттик кызматтар бир жерде",
    toolsTitle: "Эмне кылгыңыз келет?",
    map: "Мамлекеттик мекемелер картасы",
    mapText: "Жакынкы КТБлар жана мамлекеттик мекемелер",
    explain: "Документтерди түшүндүрүү",
    explainText: "Документтин мазмунун жөнөкөй тилде түшүндүрөбүз",
    check: "Документтерди текшерүү",
    checkText: "Документтин сүрөтүн текшерип, каталарды көрсөтөбүз",
    mapTitle: "Мамлекеттик мекемелердин картасы",
    mapDescription: "Жакынкы КТБны же мекемени таап, ал жерден кайсы документтерди алууга болорун билиңиз.",
    nearby: "Сизге жакын",
    explainTitle: "Документти түшүндүрүү",
    explainDescription: "Документти жүктөңүз, жардамчы аны жөнөкөй тилде түшүндүрөт.",
    checkTitle: "Документти текшерүү",
    checkDescription: "Сүрөттү же сканды жүктөңүз — жардамчы сапатын жана толтурулушун текшерет.",
    upload: "Файлды бул жерге сүйрөңүз",
    uploadAlt: "же түзмөктөн тандаңыз",
    selectFile: "Файл тандоо",
    formats: "PDF, JPG же PNG, 10 МБ чейин",
    selected: "Файл тандалды",
    promptExplain: "Бул документти жөнөкөй тилде түшүндүрүп, эң маанилүү жерлерин белгилеп бер.",
    promptCheck: "Бул документти текшер: сүрөттүн сапаты, толтурулган талаалар жана мүмкүн болгон каталар.",
    analyzing: "Документ талданууда",
    removeFile: "Файлды өчүрүү",
    signInWarning: "Аккаунтка кириңиз",
    catalog: "Документтер каталогу",
    catalogTitle: "Документтер каталогу",
    catalogSubtitle: "Популярдуу мамлекеттик кызматтар үчүн үлгүлөр, арыздар жана маалымкаттар",
    catalogSearch: "Документ издөө...",
    documentsFound: "документ",
  },
  en: {
    auth: "Sign in / Register",
    login: "Sign in",
    register: "Register",
    email: "Email address",
    password: "Password",
    name: "Full name",
    continue: "Continue",
    menu: "Open menu",
    close: "Close",
    profile: "Profile",
    settings: "Settings",
    home: "Home",
    assistant: "Assistant chat",
    menuTitle: "Your account",
    menuSubtitle: "Public services in one place",
    toolsTitle: "What would you like to do?",
    map: "Government offices map",
    mapText: "Public service centres and offices nearby",
    explain: "Explain a document",
    explainText: "Get a plain-language document summary",
    check: "Check a document",
    checkText: "Check a document photo and find issues",
    mapTitle: "Government offices map",
    mapDescription: "Find the nearest public service centre or office and see which documents are available there.",
    nearby: "Near you",
    explainTitle: "Explain a document",
    explainDescription: "Upload a document and the assistant will explain it in plain language.",
    checkTitle: "Check a document",
    checkDescription: "Upload a photo or scan — the assistant will check its quality and whether it is complete.",
    upload: "Drag and drop a file here",
    uploadAlt: "or choose one from your device",
    selectFile: "Choose file",
    formats: "PDF, JPG or PNG up to 10 MB",
    selected: "File selected",
    promptExplain: "Explain this document in plain language and highlight the most important points.",
    promptCheck: "Check this document for image quality, completed fields and possible errors.",
    analyzing: "Analyzing the document",
    removeFile: "Remove file",
    signInWarning: "Please sign in to your account",
    catalog: "Document catalog",
    catalogTitle: "Document catalog",
    catalogSubtitle: "Templates, applications and certificates for popular public services",
    catalogSearch: "Search documents...",
    documentsFound: "documents",
  },
};

const documentCatalog = {
  ru: [
    ["Заявление на получение паспорта", "Паспорт и ID", "PDF"],
    ["Заявление на замену ID-карты", "Паспорт и ID", "PDF"],
    ["Анкета для загранпаспорта", "Паспорт и ID", "DOCX"],
    ["Заявление о регистрации по месту жительства", "Регистрация", "PDF"],
    ["Согласие собственника на прописку", "Регистрация", "DOCX"],
    ["Справка о составе семьи", "Справки", "PDF"],
    ["Заявление на пособие «Балага сүйүнчү»", "Социальная помощь", "PDF"],
    ["Заявление на ежемесячное пособие", "Социальная помощь", "DOCX"],
    ["Справка о доходах физического лица", "Налоги", "PDF"],
    ["Заявление на получение ИНН", "Налоги", "PDF"],
    ["Заявление на регистрацию автомобиля", "Транспорт", "PDF"],
    ["Договор купли-продажи автомобиля", "Транспорт", "DOCX"],
    ["Заявление на замену водительских прав", "Транспорт", "PDF"],
    ["Заявление на регистрацию брака", "Семья", "PDF"],
    ["Заявление на получение архивной справки", "Архив", "DOCX"],
  ],
  kg: [
    ["Паспорт алуу үчүн арыз", "Паспорт жана ID", "PDF"],
    ["ID-картаны алмаштыруу үчүн арыз", "Паспорт жана ID", "PDF"],
    ["Чет өлкөлүк паспорт үчүн анкета", "Паспорт жана ID", "DOCX"],
    ["Жашаган жери боюнча каттоо арызы", "Каттоо", "PDF"],
    ["Каттоого үй ээсинин макулдугу", "Каттоо", "DOCX"],
    ["Үй-бүлөнүн курамы жөнүндө маалымкат", "Маалымкаттар", "PDF"],
    ["«Балага сүйүнчү» жөлөкпулуна арыз", "Социалдык жардам", "PDF"],
    ["Ай сайын берилүүчү жөлөкпулга арыз", "Социалдык жардам", "DOCX"],
    ["Жеке адамдын кирешеси жөнүндө маалымкат", "Салыктар", "PDF"],
    ["ИНН алуу үчүн арыз", "Салыктар", "PDF"],
    ["Унааны каттоо үчүн арыз", "Транспорт", "PDF"],
    ["Унааны сатып алуу-сатуу келишими", "Транспорт", "DOCX"],
    ["Айдоочулук күбөлүктү алмаштыруу арызы", "Транспорт", "PDF"],
    ["Никени каттоо үчүн арыз", "Үй-бүлө", "PDF"],
    ["Архивдик маалымкат алуу үчүн арыз", "Архив", "DOCX"],
  ],
  en: [
    ["Passport application", "Passport and ID", "PDF"],
    ["ID card replacement application", "Passport and ID", "PDF"],
    ["International passport questionnaire", "Passport and ID", "DOCX"],
    ["Residence registration application", "Registration", "PDF"],
    ["Owner consent for residence registration", "Registration", "DOCX"],
    ["Family composition certificate", "Certificates", "PDF"],
    ["Bala Suyunchu benefit application", "Social support", "PDF"],
    ["Monthly benefit application", "Social support", "DOCX"],
    ["Personal income certificate", "Taxes", "PDF"],
    ["Tax ID application", "Taxes", "PDF"],
    ["Vehicle registration application", "Transport", "PDF"],
    ["Vehicle sale agreement", "Transport", "DOCX"],
    ["Driving licence replacement application", "Transport", "PDF"],
    ["Marriage registration application", "Family", "PDF"],
    ["Archive certificate application", "Archive", "DOCX"],
  ],
};

function BotMark({ small = false }: { small?: boolean }) {
  return (
    <div className={`bot-mark ${small ? "bot-mark--small" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 34 34" fill="none">
        <path d="M17 4v5M8.5 8.5l3.6 3.6M25.5 8.5l-3.6 3.6M4 17h5M25 17h5M8.5 25.5l3.6-3.6M25.5 25.5l-3.6-3.6M17 25v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
        <circle cx="17" cy="17" r="7.2" stroke="currentColor" strokeWidth="2.2"/>
        <circle cx="17" cy="17" r="2.5" fill="currentColor"/>
      </svg>
    </div>
  );
}

function App() {
    const [language, setLanguage] = useState<Language>(() => (localStorage.getItem("kyzmat_lang") as Language) || "ru");
  const [city, setCity] = useState(() => localStorage.getItem("kyzmat_city") || "");
  const [district, setDistrict] = useState(() => localStorage.getItem("kyzmat_district") || "");
  const [started, setStarted] = useState(() => localStorage.getItem("kyzmat_started") === "true");

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [input, setInput] = useState("");
    const getStorageKey = (auth: boolean, email: string) =>
  auth && email ? `kyzmat_messages_${email.toLowerCase()}` : "kyzmat_messages_guest";

const [messages, setMessages] = useState<{ sender?: "user" | "bot"; text: string; image?: string; fileName?: string; isImage?: boolean }[]>(() => {
  const auth = localStorage.getItem("kyzmat_auth") === "true";
  const email = localStorage.getItem("kyzmat_email") || "";
  const saved = localStorage.getItem(getStorageKey(auth, email));
  return saved ? JSON.parse(saved) : [];
});


  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [activeTool, setActiveTool] = useState<"map" | "explain" | "check" | null>(null);
  const institutionsList = [
  {
    id: "tson1",
    cityKey: "Бишкек",
    name: { ru: "ЦОН №1 (Октябрьский р-н)", kg: "КТБ №1 (Октябрь р-ну)", en: "Public Service Centre #1 (Oktyabr)" },
    desc: { ru: "12 мкр, ул. Жетикашкаевой, 29 · Паспорта, прописка", kg: "12-кичи р-н, Жетикашкаева көч., 29 · Паспорт, каттоо", en: "12th microdistrict · Passports, registration" },
    lat: 42.8258,
    lon: 74.6186,
    dist: "1.1 км",
  },
  {
    id: "tson2",
    cityKey: "Бишкек",
    name: { ru: "ЦОН №2 (Свердловский р-н)", kg: "КТБ №2 (Свердлов р-ну)", en: "Public Service Centre #2 (Sverdlov)" },
    desc: { ru: "ул. Чокана Валиханова, 2 · Паспорта, ЗАГС, справки", kg: "Ч. Валиханов көч., 2 · Паспорт, ЖААК, маалымкат", en: "2 Valikhanov St · Passports, civil registry" },
    lat: 42.8617,
    lon: 74.6645,
    dist: "2.4 км",
  },
  {
    id: "tson3",
    cityKey: "Бишкек",
    name: { ru: "ЦОН №3 (Ленинский р-н)", kg: "КТБ №3 (Ленин р-ну)", en: "Public Service Centre #3 (Lenin)" },
    desc: { ru: "пр. Молодой Гвардии, 4 · ID-карты, ПИН, пособия", kg: "Жаш Гвардия пр., 4 · ID-карта, ПИН, жөлөкпул", en: "4 Molodaya Gvardiya Ave · ID cards, PIN" },
    lat: 42.8712,
    lon: 74.5764,
    dist: "3.2 км",
  },
  {
    id: "unaa",
    cityKey: "Бишкек",
    name: { ru: "ГАРТС и ВС («Унаа»)", kg: "Унаа жана айдоочулук курам («Унаа»)", en: "Vehicle & Driver Registry (Unaa)" },
    desc: { ru: "ул. Чокана Валиханова, 2а · Регистрация авто и права", kg: "Ч. Валиханов көч., 2а · Унаа каттоо жана күбөлүк", en: "2a Valikhanov St · Vehicle & license registration" },
    lat: 42.8604,
    lon: 74.6658,
    dist: "2.5 км",
  },
  {
    id: "tax",
    cityKey: "Бишкек",
    name: { ru: "Налоговая служба (УГНС Октябрьский)", kg: "Салык кызматы (Октябрь р-ну)", en: "Tax Service (Oktyabr District)" },
    desc: { ru: "ул. Ахунбаева, 92 · ИНН, справки о доходах", kg: "Ахунбаев көч., 92 · ИНН, киреше маалымкаты", en: "92 Akhunbaev St · Tax ID, income certificates" },
    lat: 42.8435,
    lon: 74.6092,
    dist: "1.8 км",
  },
  {
    id: "tson_osh",
    cityKey: "Ош",
    name: { ru: "ЦОН г. Ош", kg: "Ош шаарынын КТБсы", en: "Osh Public Service Centre" },
    desc: { ru: "ул. Ленина, 318 · Паспорта, прописка, пособия", kg: "Ленин көч., 318 · Паспорт, каттоо, жөлөкпул", en: "318 Lenin St · Passports, registration, benefits" },
    lat: 40.5283,
    lon: 72.7985,
    dist: "0.9 км",
  },
];
const [selectedOffice, setSelectedOffice] = useState(institutionsList[0]);

  const [fileName, setFileName] = useState("");
  const [pendingAttachment, setPendingAttachment] = useState<{ file: File; name: string; url: string; isImage: boolean; kind: "explain" | "check" } | null>(null);
  const [analyzing, setAnalyzing] = useState<"thinking" | "document" | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem("kyzmat_auth") === "true");
  const [userName, setUserName] = useState(() => localStorage.getItem("kyzmat_user") || "");
  const [authNameInput, setAuthNameInput] = useState("");
const [authEmailInput, setAuthEmailInput] = useState("");
const [authPasswordInput, setAuthPasswordInput] = useState("");
const [authError, setAuthError] = useState("");
const [authLoading, setAuthLoading] = useState(false);

  
  useEffect(() => {
    localStorage.setItem("kyzmat_auth", String(isAuthenticated));
    localStorage.setItem("kyzmat_user", userName);
    localStorage.setItem("kyzmat_lang", language);
    localStorage.setItem("kyzmat_city", city);
    localStorage.setItem("kyzmat_district", district);
    localStorage.setItem("kyzmat_started", String(started));
  }, [isAuthenticated, userName, language, city, district, started]);

  



  const [accountWarning, setAccountWarning] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState("");
  const [accountModal, setAccountModal] = useState<"profile" | "settings" | null>(null);
  const [firstName, setFirstName] = useState(() => localStorage.getItem("kyzmat_first_name") || "Азамат");
  const [lastName, setLastName] = useState(() => localStorage.getItem("kyzmat_last_name") || "Токтосунов");
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem("kyzmat_email") || "test@admin");
  const [userPhone, setUserPhone] = useState(() => localStorage.getItem("kyzmat_phone") || "+996 555 123 456");
  const [notifyStatus, setNotifyStatus] = useState(() => localStorage.getItem("kyzmat_notify") !== "false");
  const [saveHistory, setSaveHistory] = useState(() => localStorage.getItem("kyzmat_save_history") !== "false");
    useEffect(() => {
    localStorage.setItem("kyzmat_first_name", firstName);
    localStorage.setItem("kyzmat_last_name", lastName);
    localStorage.setItem("kyzmat_email", userEmail);
    localStorage.setItem("kyzmat_phone", userPhone);
    localStorage.setItem("kyzmat_notify", String(notifyStatus));
    localStorage.setItem("kyzmat_save_history", String(saveHistory));
  }, [firstName, lastName, userEmail, userPhone, notifyStatus, saveHistory]);

  useEffect(() => {
  const saved = localStorage.getItem(getStorageKey(isAuthenticated, userEmail));
  setMessages(saved ? JSON.parse(saved) : []);
}, [isAuthenticated, userEmail]);

useEffect(() => {
  if (!saveHistory && isAuthenticated) return;
  const serializable = messages.map(({ sender, text, fileName, isImage }) => ({ sender, text, fileName, isImage }));
  localStorage.setItem(getStorageKey(isAuthenticated, userEmail), JSON.stringify(serializable));
}, [messages, isAuthenticated, userEmail, saveHistory]);

  const t = copy[language];
  const f = featureCopy[language];
  const cities = Object.keys(regions[language]);
  const districts = useMemo(
    () => (city ? regions[language][city as keyof (typeof regions)[Language]] ?? [] : []),
    [city, language],
  );
  const filteredDocuments = documentCatalog[language].filter(([title, category]) =>
    `${title} ${category}`.toLowerCase().includes(catalogQuery.toLowerCase()),
  );
const downloadDocumentTemplate = (title: string, category: string) => {
  const labels = {
    ru: {
      republic: "КЫРГЫЗСКАЯ РЕСПУБЛИКА",
      ministry: "Министерство цифрового развития / Уполномоченный государственный орган",
      cat: "Категория услуги",
      to: "В территориальное подразделение (ЦОН / ГРС / МТСОМ / ГНС / ГАРТС КР)",
      from: "От гражданина(ки) (ФИО полностью)",
      pin: "ПИН (персональный номер)",
      passport: "Паспорт (ID-карта №)",
      address: "Адрес регистрации / проживания",
      phone: "Контактный телефон",
      heading: "ЗАЯВЛЕНИЕ",
      body: `Прошу принять документы и предоставить государственную услугу: «${title}». Достоверность указанных сведений подтверждаю. На обработку персональных данных согласен(на).`,
      attached: "Прилагаемые документы:",
      doc1: "1. Копия паспорта гражданина КР (ID-карты)",
      doc2: "2. ___________________________________________________________________",
      doc3: "3. ___________________________________________________________________",
      date: "Дата: «____» ______________ 2026 г.",
      sign: "Подпись заявителя: _______________",
      footer: "Бланк сформирован цифровым помощником KYZMAT AI · portal.tunduk.kg",
    },
    kg: {
      republic: "КЫРГЫЗ РЕСПУБЛИКАСЫ",
      ministry: "Санариптик өнүктүрүү министрлиги / Ыйгарым укуктуу мамлекеттик орган",
      cat: "Кызмат категориясы",
      to: "Аймактык бөлүмгө (КТБ / МКК / ЭСӨММ / МСК / Унаа)",
      from: "Жарандан (Аты-жөнү толук)",
      pin: "ПИН (жеке номер)",
      passport: "Паспорт (ID-карта №)",
      address: "Жашаган / катталган дареги",
      phone: "Байланыш телефону",
      heading: "АРЫЗ",
      body: `Төмөнкү мамлекеттик кызматты көрсөтүү үчүн документтерди кабыл алууңузду суранам: «${title}». Көрсөтүлгөн маалыматтардын тактыгын ырастайм.`,
      attached: "Тиркелген документтер:",
      doc1: "1. КР жаранынын паспортунун (ID-картасынын) көчүрмөсү",
      doc2: "2. ___________________________________________________________________",
      doc3: "3. ___________________________________________________________________",
      date: "Күнү: «____» ______________ 2026-ж.",
      sign: "Арыз ээсинин колу: _______________",
      footer: "Бланк KYZMAT AI санарип жардамчысы аркылуу түзүлдү · portal.tunduk.kg",
    },
    en: {
      republic: "KYRGYZ REPUBLIC",
      ministry: "Ministry of Digital Development / Authorized State Body",
      cat: "Service Category",
      to: "To the Territorial Office (Public Service Centre / SRS / MLSP / STS)",
      from: "Applicant Full Name",
      pin: "Personal Identification Number (PIN)",
      passport: "ID Card / Passport No.",
      address: "Residential Address",
      phone: "Contact Phone",
      heading: "APPLICATION FORM",
      body: `I hereby request to accept my documents and provide the following public service: "${title}". I confirm the accuracy of the provided information.`,
      attached: "Attached documents:",
      doc1: "1. Copy of ID Card / Passport",
      doc2: "2. ___________________________________________________________________",
      doc3: "3. ___________________________________________________________________",
      date: "Date: ____ / ____ / 2026",
      sign: "Applicant Signature: _______________",
      footer: "Generated by KYZMAT AI Digital Assistant · portal.tunduk.kg",
    },
  }[language];

  const userFullName = isAuthenticated && (firstName || lastName) ? `${firstName} ${lastName}`.trim() : "";
  const userLocation = [city, district].filter(Boolean).join(", ");

  const printWindow = window.open("", "_blank", "width=820,height=1000");
  if (!printWindow) return;

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <style>
          @page { size: A4; margin: 18mm; }
          body { font-family: "Times New Roman", Times, serif; color: #111; line-height: 1.55; font-size: 14pt; margin: 0; padding: 24px; }
          .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 24px; }
          .republic { font-size: 16pt; font-weight: bold; letter-spacing: 1px; }
          .ministry { font-size: 11pt; color: #444; margin-top: 4px; }
          .cat { font-size: 10pt; color: #666; margin-top: 2px; }
          .recipient { margin-left: 42%; margin-bottom: 28px; font-size: 12pt; }
          .line { display: inline-block; width: 100%; border-bottom: 1px solid #222; min-height: 20px; }
          h1 { text-align: center; font-size: 16pt; letter-spacing: 2px; margin: 28px 0 16px 0; }
          .content { text-align: justify; text-indent: 32px; margin-bottom: 22px; }
          .attached p { margin: 6px 0; }
          .footer-sign { display: flex; justify-content: space-between; margin-top: 48px; font-size: 12pt; }
          .note { margin-top: 56px; padding-top: 8px; border-top: 1px solid #ccc; font-size: 9pt; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="republic">${labels.republic}</div>
          <div class="ministry">${labels.ministry}</div>
          <div class="cat">${labels.cat}: ${category}</div>
        </div>

        <div class="recipient">
          <p><strong>${labels.to}</strong></p>
          <p>${labels.from}:<br/><span class="line">${userFullName}</span></p>
          <p>${labels.pin}: <strong>________________________</strong></p>
          <p>${labels.passport}: <strong>____________________</strong></p>
          <p>${labels.address}:<br/><span class="line">${userLocation}</span></p>
          <p>${labels.phone}: <strong>${isAuthenticated ? userPhone : "____________________"}</strong></p>
        </div>

        <h1>${labels.heading}</h1>
        <p class="content">${labels.body}</p>

        <div class="attached">
          <p><strong>${labels.attached}</strong></p>
          <p>${labels.doc1}</p>
          <p>${labels.doc2}</p>
          <p>${labels.doc3}</p>
        </div>

        <div class="footer-sign">
          <span>${labels.date}</span>
          <span>${labels.sign}</span>
        </div>

        <div class="note">${labels.footer}</div>
        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};


  const changeLanguage = (next: Language) => {
  const prevCities = Object.keys(regions[language]);
  const nextCities = Object.keys(regions[next]);

  const cityIdx = prevCities.indexOf(city);
  const nextCity = cityIdx !== -1 ? nextCities[cityIdx] || "" : "";

  let nextDistrict = "";
  if (city && district) {
    const prevDistricts = (regions[language] as Record<string, string[]>)[city] || [];
    const distIdx = prevDistricts.indexOf(district);
    const nextDistricts = nextCity ? (regions[next] as Record<string, string[]>)[nextCity] || [] : [];
    if (distIdx !== -1 && nextDistricts[distIdx]) {
      nextDistrict = nextDistricts[distIdx];
    }
  }

  setLanguage(next);
  setCity(nextCity);
  setDistrict(nextDistrict);
};



  const sendToBackend = async (
  textToSend: string,
  attachment?: { file: File; kind: "explain" | "check" } | null,
) => {
  setAnalyzing(attachment ? "document" : "thinking");
  try {
    let response: Response;

    if (attachment) {
      const formData = new FormData();
formData.append("file", attachment.file);
formData.append("message", textToSend);
formData.append("mode", attachment.kind);
formData.append("language", language);
if (city) formData.append("city", city);
if (district) formData.append("district", district);
formData.append("session_id", "web-session");

      response = await fetch(`${API_BASE}/api/chat/document`, {
        method: "POST",
        body: formData,
      });
    } else {
      response = await fetch(`${API_BASE}/api/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          city: city || null,
          district: district || null,
          language,
          session_id: "web-session",
        }),
      });
    }


    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    const botReply =
      data.reply ||
      data.response ||
      data.answer ||
      data.message ||
      (typeof data === "string" ? data : JSON.stringify(data));

    setMessages((current) => [...current, { sender: "bot", text: botReply }]);
  } catch (error) {
    console.error("Ошибка связи с Kyzmat AI:", error);
    setMessages((current) => [
      ...current,
      {
        sender: "bot",
        text:
          language === "en"
            ? "Could not connect to the AI server. Make sure the backend is running."
            : language === "kg"
              ? "AI серверине туташуу мүмкүн болгон жок. Бэкенд иштеп жатканын текшериңиз."
              : "Не удалось связаться с сервером ИИ. Убедитесь, что бэкенд запущен.",
      },
    ]);
  } finally {
    setAnalyzing(null);
  }
};

const submitMessage = async (event: FormEvent) => {
  event.preventDefault();
  if (!input.trim()) return;
  const userText = input.trim();

  setMessages((current) => [
    ...current,
    {
      sender: "user",
      text: userText,
      image: pendingAttachment?.url,
      fileName: pendingAttachment?.name,
      isImage: pendingAttachment?.isImage,
    },
  ]);
  const attachmentToSend = pendingAttachment ? { file: pendingAttachment.file, kind: pendingAttachment.kind } : null;
setInput("");
setPendingAttachment(null);

await sendToBackend(userText, attachmentToSend);


};

const selectQuick = async (value: string) => {
  setMessages((current) => [...current, { sender: "user", text: value }]);
  await sendToBackend(value);
};


  const prepareDocument = (file?: File) => {
    if (!file || !activeTool || activeTool === "map") return;
    const documentTool = activeTool;
    setFileName(file.name);
    setPendingAttachment({
  file,
  name: file.name,
  url: URL.createObjectURL(file),
  isImage: file.type.startsWith("image/"),
  kind: documentTool,
});

    setInput(documentTool === "explain" ? f.promptExplain : f.promptCheck);
    setStarted(true);
    setAnalyzing(null);
    setActiveTool(null);
    window.setTimeout(() => document.querySelector<HTMLInputElement>(".chat-input input")?.focus(), 100);
  };

    const openProtectedSection = (section: "profile" | "settings") => {
    if (isAuthenticated) {
      setSidebarOpen(false);
      setAccountModal(section);
      return;
    }
    setAccountWarning(true);
    window.setTimeout(() => setAccountWarning(false), 2600);
  };


  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Башкы бет">
          <BotMark />
          <div>
            <strong>Кызмат AI</strong>
            <span>мамлекеттик жардамчы</span>
          </div>
        </a>
        <nav className="desktop-nav" aria-label="Главная навигация">
          <a href="#how">{t.nav[0]}</a>
          <a href="#faq">{t.nav[1]}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" aria-label="Выбор языка">
            {(["kg", "ru", "en"] as Language[]).map((item) => (
              <button
                key={item}
                className={language === item ? "active" : ""}
                onClick={() => changeLanguage(item)}
                aria-pressed={language === item}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>
                    <button
            className="auth-button"
            onClick={() => (isAuthenticated ? setIsAuthenticated(false) : setAuthOpen(true))}
          >
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8"/><path d="M5.5 20c.5-4 2.7-6 6.5-6s6 2 6.5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            <span>{isAuthenticated ? `${userName || "Профиль"} (Выйти)` : f.auth}</span>
          </button>

          <button className="menu-button" onClick={() => setSidebarOpen(true)} aria-label={f.menu}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="how">
          <div className="hero-glow hero-glow--one" />
          <div className="hero-glow hero-glow--two" />
          <div className={`hero-copy ${language === "kg" ? "hero-copy--kg" : ""}`}>
            <p className="eyebrow"><span />{t.eyebrow}</p>
            <h1>{t.title}</h1>
            <p className="hero-subtitle">{t.subtitle}</p>
            <div className="benefits">
              {t.badges.map((badge, index) => (
                <div key={badge}><span>{index === 0 ? "●" : index === 1 ? "A" : "✓"}</span>{badge}</div>
              ))}
            </div>
            <div className="trust-note">
              <div className="people">
                <span>А</span><span>Н</span><span>М</span>
              </div>
              <p><strong>12 500+</strong><br />{language === "en" ? "questions answered this month" : language === "kg" ? "бул айда жооп берилген суроо" : "вопросов решено за месяц"}</p>
            </div>
          </div>

          <div className="chat-card">
            <div className="service-tools">
              <p>{f.toolsTitle}</p>
              <div className="service-tools-grid">
                {[
                  { id: "map" as const, title: f.map, text: f.mapText, icon: "map" },
                  { id: "explain" as const, title: f.explain, text: f.explainText, icon: "document" },
                  { id: "check" as const, title: f.check, text: f.checkText, icon: "check" },
                ].map((tool) => (
                  <button key={tool.id} onClick={() => { setActiveTool(tool.id); setFileName(""); }}>
                    <span className={`tool-icon tool-icon--${tool.icon}`}>
                      {tool.icon === "map" ? "⌖" : tool.icon === "document" ? "≡" : "✓"}
                    </span>
                    <span><strong>{tool.title}</strong><small>{tool.text}</small></span>
                    <i>→</i>
                  </button>
                ))}
              </div>
            </div>
            <div className="chat-header">
              <div className="assistant-title">
                <BotMark small />
                <div><strong>{t.chatTitle}</strong><span><i />{t.online}</span></div>
              </div>
              <button className="more-button" aria-label="Дополнительное меню">•••</button>
            </div>

            <div className="chat-body">
              <div className="message-row">
                <BotMark small />
                <div className="message-stack">
                  <div className="bot-bubble">
                    <strong>{t.welcome}</strong>
                    <p>{t.location}</p>
                  </div>

                  {!started ? (
                    <div className="location-card">
                      <div className="field">
                        <label htmlFor="city">{t.city}</label>
                        <div className="select-wrap">
                          <span className="pin-icon">⌖</span>
                          <select id="city" value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }}>
                            <option value="">{t.chooseCity}</option>
                            {cities.map((item) => <option key={item}>{item}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor="district">{t.district}</label>
                        <div className="select-wrap">
                          <span className="pin-icon">⌖</span>
                          <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!city}>
                            <option value="">{t.chooseDistrict}</option>
                            {districts.map((item) => <option key={item}>{item}</option>)}
                          </select>
                        </div>
                      </div>
                      <button className="primary-button" disabled={!city || !district} onClick={() => setStarted(true)}>
                        {t.start}
                        <span>→</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="bot-bubble bot-bubble--compact">{t.ready}</div>
                      <div className="quick-actions">
                        {t.quick.map((item) => <button key={item} onClick={() => selectQuick(item)}>{item}<span>→</span></button>)}
                      </div>
                    </>
                  )}
                                  {messages.map((message, index) =>
                  message.sender === "bot" ? (
                    <div className="bot-bubble bot-bubble--compact" key={`bot-${index}`}>
                      <p style={{ whiteSpace: "pre-line" }}>{message.text}</p>
                    </div>
                  ) : (
                    <div className="user-bubble" key={`user-${index}`}>
                      {message.image &&
                        (message.isImage ? (
                          <img src={message.image} alt={message.fileName ?? ""} />
                        ) : (
                          <span className="sent-file">
                            <b>PDF</b>
                            {message.fileName}
                          </span>
                        ))}
                      <span>{message.text}</span>
                    </div>
                  ),
                )}

                  {analyzing && (
  <div className="bot-bubble analyzing-bubble">
    <span>
      {analyzing === "document"
        ? f.analyzing
        : language === "en"
          ? "Thinking"
          : language === "kg"
            ? "Ойлонуп жатат"
            : "Думает"}
    </span>
    <i /><i /><i />
  </div>
)}

                </div>
              </div>
            </div>

            {pendingAttachment && (
              <div className="pending-attachment">
                {pendingAttachment.isImage
                  ? <img src={pendingAttachment.url} alt={pendingAttachment.name} />
                  : <span>PDF</span>}
                <div><strong>{pendingAttachment.name}</strong><small>{pendingAttachment.kind === "check" ? f.check : f.explain}</small></div>
                <button onClick={() => setPendingAttachment(null)} aria-label={f.removeFile}>×</button>
              </div>
            )}
            <form className="chat-input" onSubmit={submitMessage}>
              <button type="button" className="attach-button" aria-label="Прикрепить файл">＋</button>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} aria-label={t.placeholder} />
              <button type="submit" className="send-button" aria-label={t.send}>
                <svg viewBox="0 0 24 24" fill="none"><path d="m4 12 16-8-5.3 16-3.1-6.1L4 12Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="m11.6 13.9 3.1-3.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </button>
            </form>
            <p className="privacy-note"><span>⌾</span>{t.privacy}</p>
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="faq-heading">
            <p className="eyebrow"><span />{t.faqKicker}</p>
            <h2>{t.faqTitle}</h2>
            <p>{t.faqSubtitle}</p>
          </div>
          <div className="faq-list">
            {t.faq.map(([question, answer], index) => (
              <div className={`faq-item ${openFaq === index ? "open" : ""}`} key={question}>
                <button onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>
                  <span className="faq-number">0{index + 1}</span>
                  <strong>{question}</strong>
                  <span className="faq-toggle">{openFaq === index ? "−" : "+"}</span>
                </button>
                <div className="faq-answer"><p>{answer}</p></div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand"><BotMark small /><span>{t.footer}</span></div>
        <p>© 2025 · {t.disclaimer}</p>
      </footer>

        <div className={`overlay ${sidebarOpen || authOpen || activeTool || catalogOpen || accountModal ? "visible" : ""}`} onClick={() => { setSidebarOpen(false); setAuthOpen(false); setActiveTool(null); setCatalogOpen(false); setAccountModal(null); }} />


      <aside className={`side-panel ${sidebarOpen ? "open" : ""}`} aria-hidden={!sidebarOpen}>
        <div className="side-panel-head">
          <div className="assistant-title"><BotMark small /><div><strong>{f.menuTitle}</strong><span>{f.menuSubtitle}</span></div></div>
          <button className="modal-close" onClick={() => setSidebarOpen(false)} aria-label={f.close}>×</button>
        </div>
                <div className="profile-card">
          <div className="profile-avatar">{isAuthenticated && userName ? userName[0].toUpperCase() : "К"}</div>
          <div>
            <strong>{isAuthenticated ? userName : (language === "en" ? "Guest" : language === "kg" ? "Конок" : "Гость")}</strong>
            <span>{isAuthenticated ? (language === "en" ? "Signed in" : language === "kg" ? "Кирдиңиз" : "Вы вошли в аккаунт") : f.auth}</span>
          </div>
          <button onClick={() => { setSidebarOpen(false); isAuthenticated ? setIsAuthenticated(false) : setAuthOpen(true); }}>→</button>
        </div>

                <nav className="side-nav">
          {[
            { label: f.home, icon: "⌂", href: "#" },
            { label: f.assistant, icon: "✦", href: "#how" },
            { label: f.catalog, icon: "▤", href: "#", catalog: true },
            { label: f.profile, icon: "○", href: "#", section: "profile" as const },
            { label: f.settings, icon: "⚙", href: "#", section: "settings" as const },
          ].map((item, index) => (
            <a
              key={item.label}
              className={index === 0 ? "active" : ""}
              href={item.href}
              onClick={(event) => {
                if (item.section) {
                  event.preventDefault();
                  openProtectedSection(item.section);
                } else if (item.catalog) {
                  event.preventDefault();
                  setSidebarOpen(false);
                  setCatalogOpen(true);
                } else {
                  setSidebarOpen(false);
                }
              }}
            >
              <span>{item.icon}</span>{item.label}<i>›</i>
            </a>
          ))}
        </nav>

        <div className="side-panel-help"><BotMark small /><p>{language === "en" ? "Need help? Ask the assistant in the chat." : language === "kg" ? "Жардам керекпи? Чаттагы жардамчыдан сураңыз." : "Нужна помощь? Спросите помощника в чате."}</p></div>
      </aside>

      {authOpen && (
        <div className="modal auth-modal" role="dialog" aria-modal="true" aria-label={f.auth}>
          <button className="modal-close" onClick={() => setAuthOpen(false)} aria-label={f.close}>×</button>
          <BotMark />
          <h3>{authMode === "login" ? f.login : f.register}</h3>
          <div className="auth-tabs">
            <button className={authMode === "login" ? "active" : ""} onClick={() => { setAuthMode("login"); setAuthError(""); }}>{f.login}</button>
            <button className={authMode === "register" ? "active" : ""} onClick={() => { setAuthMode("register"); setAuthError(""); }}>{f.register}</button>
          </div>

                    <form
  onSubmit={async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        authMode === "register"
          ? {
              full_name: authNameInput.trim(),
              email: authEmailInput.trim(),
              password: authPasswordInput,
            }
          : {
              email: authEmailInput.trim(),
              password: authPasswordInput,
            };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.detail || "Ошибка авторизации");
        return;
      }

      const fullName: string = data.user.full_name || authEmailInput.split("@")[0];
      const nameParts = fullName.split(" ");
      setUserName(fullName);
      setFirstName(nameParts[0] || fullName);
      setLastName(nameParts.slice(1).join(" ") || "");
      setUserEmail(data.user.email);
      if (data.user.phone) setUserPhone(data.user.phone);
      setIsAuthenticated(true);
      setAuthPasswordInput("");
      setAuthOpen(false);
    } catch {
      setAuthError("Не удалось подключиться к серверу базы данных");
    } finally {
      setAuthLoading(false);
    }
  }}
>
  {authMode === "register" && (
    <label>
      {f.name}
      <input
        type="text"
        required
        value={authNameInput}
        onChange={(e) => setAuthNameInput(e.target.value)}
      />
    </label>
  )}
  <label>
    {f.email}
    <input
      type="email"
      required
      placeholder="name@example.com"
      value={authEmailInput}
      onChange={(e) => setAuthEmailInput(e.target.value)}
    />
  </label>
  <label>
    {f.password}
    <input
      type="password"
      required
      minLength={4}
      placeholder="••••••••"
      value={authPasswordInput}
      onChange={(e) => setAuthPasswordInput(e.target.value)}
    />
  </label>
  {authError && (
    <p style={{ color: "#dc2626", fontSize: "13px", margin: "4px 0 8px" }}>
      {authError}
    </p>
  )}
  <button className="primary-button" type="submit" disabled={authLoading}>
    {authLoading ? "..." : f.continue}
    <span>→</span>
  </button>
</form>


        </div>
      )}

      {activeTool && (
        <div className="modal tool-modal" role="dialog" aria-modal="true">
          <button className="modal-close" onClick={() => setActiveTool(null)} aria-label={f.close}>×</button>
          <div className="modal-icon">{activeTool === "map" ? "⌖" : activeTool === "explain" ? "≡" : "✓"}</div>
          <h3>{activeTool === "map" ? f.mapTitle : activeTool === "explain" ? f.explainTitle : f.checkTitle}</h3>
          <p className="modal-description">{activeTool === "map" ? f.mapDescription : activeTool === "explain" ? f.explainDescription : f.checkDescription}</p>
                  {activeTool === "map" ? (
          <>
                            <div className="map-preview">
                <iframe
                  key={selectedOffice.id}
                  title={f.mapTitle}
                  src={["https://google.com", "/maps", "?q=", selectedOffice.lat, ",", selectedOffice.lon, "&z=16&output=embed"].join("")}
                />
                <a
                  href={["https://google.com", "/maps", "?q=", selectedOffice.lat, ",", selectedOffice.lon].join("")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Maps ↗
                </a>
              </div>



            <h4>{f.nearby} {city ? `(${city})` : ""}</h4>
            <div className="office-list" style={{ maxHeight: "220px", overflowY: "auto" }}>
              {institutionsList.map((office) => (
                <button
                  key={office.id}
                  type="button"
                  onClick={() => setSelectedOffice(office)}
                  style={
                    selectedOffice.id === office.id
                      ? { borderColor: "#2563eb", background: "#eff6ff" }
                      : undefined
                  }
                >
                  <span>{office.name[language]}</span>
                  <small>{office.desc[language]}</small>
                  <i>{office.dist}</i>
                </button>
              ))}
            </div>
          </>
        ) : (

            <label
              className={`drop-zone ${fileName ? "has-file" : ""}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); prepareDocument(event.dataTransfer.files[0]); }}
            >
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => prepareDocument(event.target.files?.[0])} />
              <span className="upload-icon">{fileName ? "✓" : "↑"}</span>
              <strong>{fileName ? f.selected : f.upload}</strong>
              <p>{fileName || f.uploadAlt}</p>
              {!fileName && <b>{f.selectFile}</b>}
              <small>{f.formats}</small>
            </label>
          )}
        </div>
      )}
      {catalogOpen && (
        <div className="modal catalog-modal" role="dialog" aria-modal="true" aria-label={f.catalogTitle}>
          <button className="modal-close" onClick={() => setCatalogOpen(false)} aria-label={f.close}>×</button>
          <div className="modal-icon">▤</div>
          <h3>{f.catalogTitle}</h3>
          <p className="modal-description">{f.catalogSubtitle}</p>
          <label className="catalog-search">
            <span>⌕</span>
            <input value={catalogQuery} onChange={(event) => setCatalogQuery(event.target.value)} placeholder={f.catalogSearch} />
          </label>
                    <div className="catalog-count">{filteredDocuments.length} {f.documentsFound}</div>
          <div className="document-list">
            {filteredDocuments.map(([title, category, format]) => (
              <button
                key={title}
                type="button"
                onClick={() => downloadDocumentTemplate(title, category)}

              >
                <span className={`document-type ${format === "DOCX" ? "docx" : ""}`}>{format}</span>
                <span><strong>{title}</strong><small>{category} · {format}</small></span>
                <i>↓</i>
              </button>
            ))}
          </div>
        </div>
      )}

  {accountModal && (
    <div className="modal auth-modal" style={{ width: "min(560px, calc(100vw - 28px))", textAlign: "left" }} role="dialog" aria-modal="true">
      <button className="modal-close" onClick={() => setAccountModal(null)} aria-label={f.close}>×</button>
      <div className="modal-icon">{accountModal === "profile" ? "○" : "⚙"}</div>
      <h3 style={{ textAlign: "left", marginBottom: "4px" }}>{f.menuTitle}</h3>
      <p className="modal-description">
        {language === "en" ? "Manage your profile and assistant settings" : language === "kg" ? "Профилди жана жардамчынын жөндөөлөрүн башкаруу" : "Управление профилем и параметрами помощника"}
      </p>

      <div className="auth-tabs">
        <button type="button" className={accountModal === "profile" ? "active" : ""} onClick={() => setAccountModal("profile")}>{f.profile}</button>
        <button type="button" className={accountModal === "settings" ? "active" : ""} onClick={() => setAccountModal("settings")}>{f.settings}</button>
      </div>

      {accountModal === "profile" ? (
        <form onSubmit={(e) => {
          e.preventDefault();
          setUserName(`${firstName} ${lastName}`.trim());
          setAccountModal(null);
        }}>
          <div className="profile-card" style={{ margin: "0 0 6px", gridTemplateColumns: "46px 1fr" }}>
            <div className="profile-avatar" style={{ width: 46, height: 46, fontSize: 15 }}>
              {(firstName[0] || "А").toUpperCase()}
            </div>
            <div>
              <strong style={{ fontSize: 14 }}>{`${firstName} ${lastName}`.trim() || userName}</strong>
              <span style={{ color: "#15803d", fontSize: 10, fontWeight: 700 }}>
                ✓ {language === "en" ? "Account verified" : language === "kg" ? "Аккаунт тастыкталды" : "Аккаунт подтверждён"}
              </span>
            </div>
          </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <label>
                {language === "en" ? "First name" : language === "kg" ? "Аты" : "Имя"}
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label>
                {language === "en" ? "Last name" : language === "kg" ? "Фамилиясы" : "Фамилия"}
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </label>
            </div>

            <label>
              {f.email}
            <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />
          </label>

          <label>
            {language === "en" ? "Phone" : language === "kg" ? "Телефон" : "Телефон"}
            <input type="tel" value={userPhone} onChange={(e) => setUserPhone(e.target.value)} />
          </label>
          <label style={{ display: "block", marginTop: "10px" }}>
  {t.city}
  <select
    value={city}
    onChange={(e) => {
      setCity(e.target.value);
      setDistrict("");
      if (e.target.value === "Ош" || e.target.value === "Osh") {
        const oshOffice = institutionsList.find((o) => o.id === "tson_osh");
        if (oshOffice) setSelectedOffice(oshOffice);
      }
    }}
    style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid #d1d5db", marginTop: "4px" }}
  >
    <option value="">{t.chooseCity}</option>
    {cities.map((item) => (
      <option key={item} value={item}>{item}</option>
    ))}
  </select>
</label>

<label style={{ display: "block", marginTop: "10px" }}>
  {t.district}
  <select
    value={district}
    disabled={!city}
    onChange={(e) => {
      setDistrict(e.target.value);
      if (e.target.value) setStarted(true);
    }}
    style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid #d1d5db", marginTop: "4px" }}
  >
    <option value="">{t.chooseDistrict}</option>
    {districts.map((item) => (
      <option key={item} value={item}>{item}</option>
    ))}
  </select>
</label>

          <div style={{ padding: "11px 13px", borderRadius: "10px", background: "#f4f8fc", border: "1px solid #e1ebf5", fontSize: "11px", color: "#556b80" }}>
            <strong>{language === "en" ? "Region:" : language === "kg" ? "Аймак:" : "Регион:"}</strong>{" "}
            {city ? `${city}${district ? `, ${district}` : ""}` : (language === "en" ? "Not selected" : language === "kg" ? "Тандалган эмес" : "Не выбран")}
          </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "10px", marginTop: "6px" }}>
              <button className="primary-button" type="submit" style={{ margin: 0, gridColumn: "auto" }}>
                {language === "en" ? "Save" : language === "kg" ? "Сактоо" : "Сохранить"}
              </button>
              <button
                type="button"
                onClick={() => { setIsAuthenticated(false); setAccountModal(null); }}
                style={{ height: "43px", borderRadius: "10px", border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: "11px", fontWeight: 800, cursor: "pointer" }}
              >
                {language === "en" ? "Sign out" : language === "kg" ? "Чыгуу" : "Выйти из аккаунта"}
              </button>
            </div>
          </form>

      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#556b80", marginBottom: "8px" }}>
              {language === "en" ? "Interface language" : language === "kg" ? "Интерфейс тили" : "Язык интерфейса"}
            </div>
            <div className="language-switch" style={{ width: "fit-content" }}>
              {(["kg", "ru", "en"] as Language[]).map((item) => (
                <button key={item} type="button" className={language === item ? "active" : ""} onClick={() => changeLanguage(item)}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <label style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: "13px 14px", border: "1px solid #dce7f1", borderRadius: "11px", background: "#fbfdff", cursor: "pointer", fontSize: "11px", color: "#1d354c" }}>
            <span>{language === "en" ? "Application status notifications" : language === "kg" ? "Арыздардын статусу боюнча билдирүүлөр" : "Уведомления о статусе заявлений"}</span>
            <input type="checkbox" checked={notifyStatus} onChange={(e) => setNotifyStatus(e.target.checked)} style={{ width: 17, height: 17, accentColor: "#0968da" }} />
          </label>

          <label style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: "13px 14px", border: "1px solid #dce7f1", borderRadius: "11px", background: "#fbfdff", cursor: "pointer", fontSize: "11px", color: "#1d354c" }}>
            <span>{language === "en" ? "Save request history" : language === "kg" ? "Кайрылуулардын таржымалын сактоо" : "Сохранять историю обращений"}</span>
            <input type="checkbox" checked={saveHistory} onChange={(e) => setSaveHistory(e.target.checked)} style={{ width: 17, height: 17, accentColor: "#0968da" }} />
          </label>
        </div>
      )}
          </div>
    )}

    <div className={`account-warning ${accountWarning ? "visible" : ""}`} role="status">
      <span>!</span>
      <strong>{f.signInWarning}</strong>
      <button onClick={() => { setAccountWarning(false); setSidebarOpen(false); setAuthOpen(true); }}>{f.login}</button>
    </div>
  </div>

  );
}

export default App;
