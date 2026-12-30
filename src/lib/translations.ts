// Define the structure of our translations
export type TranslationKey =
  | "features"
  | "benefits"
  | "pricing"
  | "download"
  | "knowledgeBase"
  | "startFree"
  | "telegram"
  | "heroTitle"
  | "heroSubtitle"
  | "startFreeButton"
  | "tryDemoButton"
  | "specialOffer"
  | "yourBenefits"
  | "percentAchieveGoals"
  | "fullAccess"
  | "fullAccessSubtitle"
  | "eliminateChaos"
  | "eliminateChaosSubtitle"
  | "achieveImportantTasks"
  | "achieveImportantTasksSubtitle"
  | "timeControl"
  | "timeControlSubtitle"
  | "limitedOffer"
  | "standardPrice"
  | "savings"
  | "bestOffer"
  | "buyNow"
  | "usersSay"
  | "testimonial"
  | "testimonialAuthor"
  | "availableInBrowser"
  | "taskPlanner"
  | "habitTracker"
  | "goalSetting"
  | "productivityAnalysis"

  | "securePayment"
  | "timeLeft"
  | "footerDescription"
  | "quickLinks"
  | "contactUs"
  | "emailUs"
  | "copyright"
  | "madeWith"
  | "features"
  | "benefits"
  | "pricing"
  | "knowledgeBase"
  | "legal"
  | "privacyPolicy"
  | "userAgreement"
  | "subscriptionTerms"
  | "screenshots"
  | "calculator"
  | "newsletter"
  | "testimonials"
  | "faq"
  | "price"
  | "startFree"
  | "appAndResources"
  | "webVersion"
  | "changelog"

  // Features component translations
  | "featuresTitle"
  | "featuresSubtitle"
  | "dashboardTitle"
  | "dashboardDescription"
  | "calendarTitle"
  | "calendarDescription"
  | "eventsTitle"
  | "eventsDescription"
  | "tasksTitle"
  | "tasksDescription"
  | "goalsTitle"
  | "goalsDescription"
  | "habitsTitle"
  | "habitsDescription"
  | "contactsTitle"
  | "contactsDescription"
  | "moodTitle"
  | "moodDescription"
  | "notesTitle"
  | "notesDescription"
  | "financeTitle"
  | "financeDescription"
  | "fitnessTitle"
  | "fitnessDescription"
  | "matrixTitle"
  | "matrixDescription"
  | "aiTitle"
  | "aiDescription"
  // Benefits component translations
  | "benefitsTitle"
  | "benefitsSubtitle"
  | "securityTitle"
  | "securityDescription"
  | "analyticsTitle"
  | "analyticsDescription"
  | "simplicityTitle"
  | "simplicityDescription"
  | "personalizationTitle"
  | "personalizationDescription"
  | "timeTitle"
  | "timeDescription"
  | "languageTitle"
  | "languageDescription"
  | "personalizationLabel"
  | "personalizationCustomize"
  | "barChartLabel"
  | "timeSavingLabel"
  | "fasterLabel"
  | "savingLabel"
  | "stepByStepTitle"
  | "stepByStepSubtitle"
  | "stepRegistration"
  | "stepRegistrationTime"
  | "stepSetup"
  | "stepSetupTime"
  | "stepReady"
  | "stepReadyAction"
  | "securityEncrypted"
  | "securityDecrypting"
  // Interactive Demo component translations
  | "demoTitle"
  | "demoSubtitle"
  | "tabTasks"
  | "tabCalendar"
  | "tabFinance"
  | "tabHealth"
  | "tabContacts"
  | "tabGoals"
  | "tabMood"
  | "tabNotes"
  | "demoInDevelopment"
  | "demoComingSoon"
  // TaskDemo component translations
  | "taskMorningMeditation"
  | "taskPlanDay"
  | "taskImportantMeeting"
  | "taskAddNewPlaceholder"
  // AddTaskModal component translations
  | "addTask"
  | "title"
  | "description"
  | "time"
  | "cancel"
  | "add"
  // CalendarHeader component translations
  | "calendarHeading"
  | "addTaskButton"
  // TaskList component translations
  | "taskListHeading"
  | "sortByOrder"
  | "noTasksForDate"
  | "selectDateToViewTasks"
  // Calendar weekday translations
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday"
  // Finance chart translations
  | "balance"
  | "income"
  | "expenses"
  | "cashFlow"
  | "incomeExpenses"
  // Budget widget translations
  | "budgets"
  | "addBudget"
  | "noBudgets"
  | "createBudget"
  | "budgetName"
  | "budgetAmount"
  | "category"
  | "period"
  | "rent"
  | "groceries"
  | "transport"
  | "entertainment"
  | "utilities"
  | "weekly"
  | "monthly"
  | "quarterly"
  | "yearlyPeriod"
  | "budgetNamePlaceholder"
  | "create"
  | "testimonialsTitle"
  | "testimonialsSubtitle"
  | "testimonialName1"
  | "testimonialRole1"
  | "testimonialContent1"
  | "testimonialName2"
  | "testimonialRole2"
  | "testimonialContent2"
  | "testimonialName3"
  | "testimonialRole3"
  | "testimonialContent3"
  | "testimonialCompany1"
  | "testimonialCompany2"
  | "testimonialCompany3"
  | "testimonialCompany4"
  | "testimonialCompany5"
  | "testimonialUsedFor1"
  | "testimonialUsedFor2"
  | "testimonialUsedFor3"
  | "testimonialUsedFor4"
  | "testimonialUsedFor5"
  | "testimonialResults1"
  | "testimonialResults2"
  | "testimonialResults3"
  | "testimonialResults4"
  | "testimonialResults5"
  | "testimonialCompany6"
  | "testimonialUsedFor6"
  | "testimonialResults6"
  | "testimonialVideoButton"
  | "testimonialReviewLabel"
  | "testimonialUsedForLabel"
  | "testimonialResultsLabel"

  | "userAgreement"
  | "userAgreementTitle"
  | "userAgreementBack"
  | "privacyPolicy"
  | "privacyPolicyTitle"
  | "privacyPolicyBack"
  | "cookiePolicy"
  | "cookiePolicyTitle"
  | "cookiePolicyBack"
  | "oferta"
  | "ofertaTitle"
  | "ofertaBack"
  | "testimonialStatsTitle"
  | "testimonialAverageRating"
  | "testimonialActiveUsers"
  | "testimonialRecommendFriends"
  | "testimonialAchieveGoals"

  | "ctaTitle"
  | "ctaHighlight"
  | "ctaEffectively"
  | "ctaJoin"
  | "ctaPeople"
  | "ctaIncreased"
  | "ctaProductivity"
  | "ctaDiscountedPrice"
  | "ctaRegularPrice"
  | "ctaTimerText"
  | "ctaNoDiscount"
  // FAQ translations
  | "faqTitle"
  | "faqSubtitle"
  | "faqQuestion1"
  | "faqAnswer1"
  | "faqQuestion2"
  | "faqAnswer2"
  | "faqQuestion3"
  | "faqAnswer3"
  | "faqQuestion4"
  | "faqAnswer4"
  | "faqQuestion5"
  | "faqAnswer5"
  | "faqQuestion6"
  | "faqAnswer6"
  | "faqQuestion7"
  | "faqAnswer7"
  | "faqQuestion8"
  | "faqAnswer8"
  | "faqFeedbackTitle"
  | "faqFeedbackYes"
  | "faqFeedbackNo"
  | "faqFeedbackThanks"
  // Transaction History translations
  | "transactionHistory"
  | "noTransactions"
  | "addTransaction"
  | "transactionType"
  | "amount"
  | "date"
  | "budget"
  | "noBudget"
  | "transactionDescriptionPlaceholder"
  // Income categories
  | "incomeCategorySalary"
  | "incomeCategoryFreelance"
  | "incomeCategoryGift"
  | "incomeCategoryInvestment"
  | "incomeCategoryRental"
  | "incomeCategoryRefund"
  | "incomeCategoryBonus"
  | "incomeCategoryInterest"
  | "incomeCategoryOther"
  // Expense categories
  | "expenseCategoryRent"
  | "expenseCategoryGroceries"
  | "expenseCategoryTransport"
  | "expenseCategoryEntertainment"
  | "expenseCategoryRestaurant"
  | "expenseCategoryUtilities"
  | "expenseCategoryInternet"
  | "expenseCategoryMobile"
  | "expenseCategoryHealth"
  | "expenseCategoryTravel"
  | "expenseCategoryEducation"
  | "expenseCategoryCafe"
  | "expenseCategoryBeauty"
  | "expenseCategoryClothes"
  | "expenseCategoryGifts"
  | "expenseCategoryFamily"
  | "expenseCategoryOther"
  | "totalMedications"
  | "takenToday"
  | "runningLow"
  | "adherenceRate"
  | "unitPieces"
  | "unitPercent"
  // Medication calendar translations
  | "medicationHistory"
  | "day"
  | "week"
  | "month"
  | "today"
  | "taken"
  | "missed"
  | "waiting"
  | "notPlanned"
  | "loading"
  | "medication"
  | "omega3"
  | "vitaminD"
  | "magnesiumB6"
  | "zinc"
  | "coEnzymeQ10"
  | "myMedications"
  | "myContacts"
  | "addContact"
  | "addNewContact"
  | "noContactsFound"

  // Filter related
  | "all"
  | "favorites"
  | "recent"
  | "search"

  | "name"
  | "role"
  | "phone"
  | "email"
  | "city"
  | "uploadPhoto"

  // Time references
  | "hoursAgo"
  | "yesterday"
  | "daysAgo"
  | "justNow"
  | "lastContact"

  // Roles
  | "projectManager"
  | "developer"
  | "designer"
  | "notSpecified"

  // Locations
  | "moscow"
  | "saintPetersburg"
  | "kazan"

  // UI elements
  | "cancel"
  | "add"

  // Placeholders
  | "namePlaceholder"
  | "rolePlaceholder"
  | "phonePlaceholder"
  | "emailPlaceholder"
  | "cityPlaceholder"
  // Contact names
  | "annaName"
  | "maximName"
  | "elenaName"
  | "myGoals"
  | "createGoal"
  | "createNewGoal"
  | "noGoalsFound"
  // Goal details
  | "goalTitle"
  | "description"
  | "category"
  | "priority"
  | "deadline"
  | "milestones"
  | "milestone"
  | "addMilestone"
  // Categories
  | "personal"
  | "career"
  | "education"
  | "finance"
  | "health"
  // Priorities
  | "low"
  | "medium"
  | "high"
  // UI elements
  | "cancel"
  | "create"
  // Placeholders
  | "goalTitlePlaceholder"
  | "descriptionPlaceholder"
  // Goal examples
  | "runMarathon"
  | "marathonDescription"
  | "learnJavaScript"
  | "saveForVacation"
  // Milestone examples
  | "buyRunningShoes"
  | "run5km"
  | "run10km"
  | "run21km"
  | "jsBasics"
  | "domManipulation"
  | "asyncProgramming"
  | "reactFramework"
  | "createSeparateAccount"
  | "save25Percent"
  | "save50Percent"
  | "save100Percent"
  | "progress"
  | "until"
  | "not_started"
  | "in_progress"
  | "completed"
  | "searchGoals"
  | "totalGoals"
  | "completed"
  | "inProgress"
  | "averageProgress"
  | "average"
  | "entries"
  | "dayStreak"
  | "days"
  | "frequentFactor"
  | "sleep"
  | "moodDynamics"
  | "hideHistory"
  | "showHistory"
  | "moodHistory"
  | "noMoodEntries"
  | "selectDate"
  | "entryExistsWarning"
  | "howDoYouFeel"
  | "whatAffectedYourMood"
  | "saveMood"
  | "moodSaved"
  | "noData"
  | "sleep"
  | "exercise"
  | "work"
  | "social"
  | "weather"
  | "learning"
  | "mood"
  | "awful"
  | "bad"
  | "neutral"
  | "good"
  | "great"
  | "allCategories"
  | "general"
  | "work"
  | "personal"
  | "ideas"
  // UI elements
  | "allNotes"
  | "createNote"
  | "notes"
  | "search"
  | "searchNotes"
  | "trash"
  | "emptyTrash"
  | "restore"
  | "delete"
  | "deletePermanently"
  | "edit"
  | "pin"
  | "unpin"
  | "close"
  | "save"
  | "cancel"

  // Time references
  | "today"
  | "yesterday"

  // Note properties
  | "title"
  | "content"
  | "category"
  | "color"

  // Messages
  | "noNotesFound"
  | "trashEmpty"
  | "confirmEmptyTrash"

  // Welcome note
  | "welcomeTitle"
  | "welcomeContent"

  // Sample notes
  | "projectIdeasTitle"
  | "projectIdeasContent"
  | "clientMeetingTitle"
  | "clientMeetingContent"
  | "shoppingListTitle"
  | "shoppingListContent"
  | "productiveDayTitle"
  | "productiveDayContent"
  | "noteTitle"
  | "noteDescription"
  | "startWritingNote"
  | "bold"
  | "italic"
  | "underline"
  | "link"
  | "quote"
  | "code"
  | "codeBlock"
  | "table"
  | "bulletList"
  | "numberedList"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "help"
  | "addTag"
  | "pin"
  | "create"
  | "apartmentRent"
  | "groceries"
  | "transport"
  | "entertainment"
  | "utilities"
  | "other"
  | "expenseDistribution"
  | "salary"
  | "freelance"
  | "debtRepayment"
  | "week"
  | "month"
  | "year"
  | "cashFlow"
  | "searchNotes"
  | "all"
  | "pinned"
  | "trash"
  | "confirmEmptying"
  | "emptyTrash"
  | "close"
  | "emptyTrashQuestion"
  | "emptyTrashWarning"
  | "trashEmpty"
  | "trashRetentionPolicy"
  | "deleted"
  | "restore"
  | "deletePermanently"
  | "confirm"
  | "cancel"
  | "pinned"
  | "allNotes"
  | "noNotesFound"
  | "notes"
  | "search"
  | "categories"
  | "trash"
  // Pricing translations
  | "pricingTitle"
  | "pricingSubtitle"
  | "monthly"
  | "yearly"
  | "bestPrice"
  | "recommended"
  | "basicPlan"
  | "basicSubtitle"
  | "plusPlan"
  | "plusSubtitle"
  | "basicFeatures"
  | "plusFeatures"
  | "aiAssistant"
  | "aiAssistantLimited"
  | "analytics"
  | "basicSupport"
  | "unlimitedAI"
  | "healthFitness"
  | "dataExport"
  | "premiumThemes"
  | "prioritySupport"
  | "twoMonthsFree"
  | "unlimitedNotes"
  | "selectPlan"
  | "selectYearly"
  | "moneyBackGuarantee"
  | "moneyBackText"
  | "perMonth"
  | "perYear"
  // Cookie notice translations
  | "cookieNotice"
  | "cookieAccept"
  | "addMedication"
  | "medicationName"
  | "dosage"
  | "frequency"
  | "timeToTake"
  | "addNewMedication"
  | "pillExample"
  | "tabletExample"
  | "daily"
  | "twiceDaily"
  | "everyOtherDay"
  | "tomorrow"
  | "coenzymeQ10"
  | "tablet"
  | "capsule"

// Define the available languages
export type Language = "ru" | "en"

// Define the translations object
export const translations: Record<Language, Record<TranslationKey, string>> = {
  ru: {
    features: "Возможности",
    benefits: "Преимущества",
    pricing: "Цена",
    download: "Скачать",
    knowledgeBase: "База знаний",
    startFree: "Начать бесплатно",
    telegram: "Telegram",
    heroTitle: "Всё для продуктивной жизни",
    heroSubtitle: "Ставь цели с ИИ, получай план и отслеживай задачи и привычки.",
    startFreeButton: "Систематизируй жизнь",
    tryDemoButton: "Попробовать бесплатно",
    specialOffer: "СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ",
    yourBenefits: "Ваши выгоды:",
    percentAchieveGoals: "87% повышают продуктивность",
    fullAccess: "Полный доступ к 7 функциям",
    fullAccessSubtitle: "Трекер, аналитика, AI",
    eliminateChaos: "Избавление от хаоса в голове",
    eliminateChaosSubtitle: "Больше никакой кучи приложений",
    achieveImportantTasks: "Видишь прогресс – не теряешь мотивацию",
    achieveImportantTasksSubtitle: "Data-driven подход к жизни",
    timeControl: "Стань хозяином своей жизни",
    timeControlSubtitle: "Управляй жизнью как системой",
    limitedOffer: "Ограниченное предложение",
    standardPrice: "Стандартная цена",
    savings: "Экономия 43%",
    bestOffer: "Лучшее предложение на рынке",
    buyNow: "Купить сейчас",
    usersSay: "Что говорят пользователи:",
    testimonial: '"Больше никакого хаоса в голове! Все приложения в одном месте, вижу прогресс – не теряю мотивацию"',
    testimonialAuthor: "— Мария, студентка 3 курса",
    availableInBrowser: "Доступно в браузере",
    taskPlanner: "Планировщик задач",
    habitTracker: "Трекер привычек",
    goalSetting: "Управление финансами",
    productivityAnalysis: "Анализ продуктивности",

    securePayment: "Безопасная оплата",
    timeLeft: "осталось до конца скидки",
    footerDescription: "Ставь цели с ИИ, получай план и отслеживай задачи и привычки.",
    quickLinks: "Быстрые ссылки",
    contactUs: "Связаться с нами",
    emailUs: "support@lifekpi.ru",
    copyright: "Все права защищены.",
    madeWith: "Сделано с",
    features: "Возможности",
    benefits: "Преимущества",
    pricing: "Цены",
    knowledgeBase: "База знаний",
    legal: "Правовые документы",
    privacyPolicy: "Политика конфиденциальности",
    userAgreement: "Пользовательское соглашение",
    subscriptionTerms: "Условия подписки",
    screenshots: "Скриншоты",
    calculator: "Калькулятор экономии",
    newsletter: "Бесплатные материалы",
    testimonials: "Отзывы",
    faq: "FAQ",
    price: "Цена",
    startFree: "Начать бесплатно",
    appAndResources: "Приложение и ресурсы",
    webVersion: "Веб-версия",
    changelog: "Журнал изменений",
    contactUs: "Связаться с нами",

    // Features translations
    featuresTitle: "Все твои приложения в одном месте",
    featuresSubtitle:
      "Ставь цели ИИ, получай план, и отслеживай задачи, привычки, финансы и фокус.",
    dashboardTitle: "Твой личный dashboard",
    dashboardDescription:
      "Все метрики жизни на одном экране. Видишь прогресс – не теряешь мотивацию",
    calendarTitle: "Календарь и расписание",
    calendarDescription:
      "Интеллектуальное планирование с учетом ваших предпочтений и оптимального распределения времени",
    eventsTitle: "Управление событиями",
    eventsDescription: "Организация встреч, мероприятий и дедлайнов с интеграцией календаря",
    tasksTitle: "Трекер задач",
    tasksDescription: "Удобное и быстрое добавление задач со встроенной матрицей Эйзенхауэра и аналитикой выполнения",
    goalsTitle: "Управление финансами",
    goalsDescription: "Контроль бюджета, расходов и доходов с подробной финансовой аналитикой",
    habitsTitle: "Формирование привычек",
    habitsDescription: "Удобный трекер привычек с системой мотивации и визуализацией прогресса",
    contactsTitle: "Управление контактами",
    contactsDescription: "CRM для личных связей с напоминаниями о важных событиях и активностью коммуникаций",
    moodTitle: "Отслеживание настроения",
    moodDescription: "Анализ эмоционального состояния с визуализацией трендов и факторов влияния",
    notesTitle: "Умные заметки",
    notesDescription: "Структурированное хранение информации с тегами и быстрым поиском",
    financeTitle: "Финансовое планирование",
    financeDescription: "Контроль бюджета, расходов и доходов с подробной финансовой аналитикой",
    matrixTitle: "Матрица Эйзенхауэра",
    matrixDescription: "Система приоритезации задач по важности и срочности для максимальной эффективности",
    aiTitle: "AI Ассистент",
    aiDescription: "Персональный ИИ-ассистент для анализа продуктивности и генерации задач, событий и рекомендаций",
    // Benefits translations
    benefitsTitle: "Почему именно LifeKPI?",
    benefitsSubtitle:
      "Создано для тех, кто хочет структурировать жизнь и видеть реальный прогресс. Никаких отговорок – только результаты",
    securityTitle: "Всё в одном месте",
    securityDescription: "Не отвлекайтесь на переключение между приложениями.",
    analyticsTitle: "Многофункциональный, удобный и простой",
    analyticsDescription: "Все необходимые инструменты с интуитивным интерфейсом.",
    simplicityTitle: "Формируем свое комьюнити",
    simplicityDescription: "Присоединяйтесь к <a href='https://t.me/alexandercheprasov' target='_blank' rel='noopener noreferrer' class='text-blue-600 hover:text-blue-700 underline'>Telegram-каналу</a> и изучайте материалы из базы знаний.",
    personalizationTitle: "Визуальная Статистика",
    personalizationDescription: "Получайте полное представление о своем прогрессе.",
    timeTitle: "Дизайн",
    timeDescription: "Поддержка темной и светлой темы. С заботой о глазах.",
    languageTitle: "AI для формирования уникального опыта",
    languageDescription: "Ваш личный ассистент. Как Джарвис - только лучше)",
    // Interactive Demo translations
    demoTitle: "Попробуй прямо сейчас LifeKPI",

    // Animation translations
    personalizationLabel: "ПЕРСОНАЛИЗАЦИЯ",
    personalizationCustomize: "Настройте интерфейс под себя",
    barChartLabel: "СТОЛБЧАТАЯ ДИАГРАММА",
    timeSavingLabel: "Экономия времени",
    fasterLabel: "Быстрее",
    savingLabel: "Экономия",
    stepByStepTitle: "Пошаговое руководство",
    stepByStepSubtitle: "Простое освоение за 3 шага",
    stepRegistration: "Регистрация",
    stepRegistrationTime: "30 секунд",
    stepSetup: "Настройка",
    stepSetupTime: "1 минута",
    stepReady: "Готово!",
    stepReadyAction: "Начать работу",
    securityEncrypted: "ЗАШИФРОВАНО",
    securityDecrypting: "РАСШИФРОВКА...",
    demoSubtitle: "Увидишь, как просто управлять жизнью как системой",
    tabTasks: "Задачи",
    tabCalendar: "Календарь",
    tabFinance: "Финансы",
    tabHealth: "Настроение",
    tabContacts: "Контакты",
    tabGoals: "Финансы",
    tabMood: "Настроение",
    tabNotes: "Заметки",
    demoInDevelopment: "Этот раздел находится в разработке",
    demoComingSoon: "Скоро здесь появится что-то интересное",
    // TaskDemo component translations
    taskMorningMeditation: "Утренняя медитация",
    taskPlanDay: "Планирование дня",
    taskImportantMeeting: "Важная встреча",
    taskAddNewPlaceholder: "Добавить новую задачу...",
    // AddTaskModal component translations
    addTask: "Добавить задачу",
    title: "Название",
    description: "Описание",
    time: "Время",
    cancel: "Отмена",
    add: "Добавить",
    // CalendarHeader component translations
    calendarHeading: "Календарь",
    addTaskButton: "Добавить задачу",
    // TaskList component translations
    taskListHeading: "Задачи",
    sortByOrder: "По порядку",
    noTasksForDate: "Нет задач на выбранную дату",
    selectDateToViewTasks: "Выберите дату для просмотра задач",
    // Calendar weekday translations
    monday: "Пн",
    tuesday: "Вт",
    wednesday: "Ср",
    thursday: "Чт",
    friday: "Пт",
    saturday: "Сб",
    sunday: "Вс",
    // Finance chart translations
    balance: "Баланс",
    income: "Доходы",
    expenses: "Расходы",
    cashFlow: "Движение средств",
    incomeExpenses: "Доходы/Расходы",
    // Budget widget translations
    budgets: "Бюджеты",
    addBudget: "Добавить бюджет",
    noBudgets: "Нет активных бюджетов",
    createBudget: "Создать бюджет",
    budgetName: "Название",
    budgetAmount: "Сумма (₽)",
    category: "Категория",
    period: "Период",
    rent: "Аренда квартиры",
    groceries: "Продукты",
    transport: "Транспорт",
    entertainment: "Развлечения",
    utilities: "Коммунальные услуги",
    weekly: "Еженедельно",
    monthly: "Ежемесячно",
    quarterly: "Ежеквартально",
    yearlyPeriod: "Ежегодно",
    budgetNamePlaceholder: "Например: Продукты на месяц",
    create: "Создать",
    testimonialsTitle: 'Люди ценят LifeKPI',
    testimonialsSubtitle:
      "Присоединяйтесь к числу довольных пользователей, которые уже изменили свою жизнь с помощью LifeKPI",
    testimonialName1: "Александр Эн",
    testimonialRole1: "Самозанятый",
    testimonialContent1:
      "Раньше я вообще не следил за деньгами - тратил как попало, а потом удивлялся, куда все делось?) LifeKPI помог мне наконец-то разобраться с финансами. Теперь я вижу, на что трачу, и могу планировать покупки.",
    testimonialName2: "Александр Чепрасов",
    testimonialRole2: "Менеджер",
    testimonialContent2:
      "Приложение новое, конечно присутствуют небольшие баги и есть фичи которые еще не внедрены, но несмотря на то то уже лучшее приложение по планированию.",
    testimonialName3: "Ангелина Миронова",
    testimonialRole3: "Предприниматель",
    testimonialContent3:
      "Благодаря LifeKPI я наконец-то смогла найти баланс между работой и личной жизнью. Это именно то, что мне было нужно.",

    // Новые переводы для расширенных отзывов
    testimonialCompany2: "Гастроэнтеролог",
    testimonialCompany3: "Ведущий разработчик",
    testimonialCompany4: "Руководитель отдела маркетинга",
    testimonialUsedFor1: "Управление финансами, планирование бюджета, трекинг доходов и расходов",
    testimonialUsedFor2: "Баланс работы и личной жизни, формирование полезных привычек",
    testimonialUsedFor3: "Финансовое планирование и контроль бюджета",
    testimonialUsedFor4: "Управление проектами и личное развитие",
    testimonialUsedFor5: "Повышение продуктивности и борьба с прокрастинацией",
    testimonialResults1: "За 3 месяца сэкономил около 15 тысяч рублей, наконец-то начал откладывать",
    testimonialResults2: "Снижение уровня стресса на 40%, улучшение сна и общего самочувствия",
    testimonialResults3: "Увеличение сбережений на 250% за 6 месяцев",
    testimonialResults4: "Завершение 3 крупных проектов раньше срока, повышение в должности",
    testimonialResults5: "Увеличение скорости разработки на 35%, снижение количества ошибок",
    testimonialCompany6: "Соосновательница стартапа",
    testimonialUsedFor6: "Управление проектами, финансовое планирование, трекинг привычек",
    testimonialResults6: "Увеличила продуктивность на 40%, стала зарабатывать больше",
    testimonialVideoButton: "Смотреть видео-отзыв",
    testimonialReviewLabel: "Отзыв:",
    testimonialUsedForLabel: "Использует для:",
    testimonialResultsLabel: "Результаты:",

    userAgreement: "Пользовательское соглашение",
    userAgreementTitle: "Пользовательское Соглашение",
    userAgreementBack: "Назад",
    privacyPolicy: "Политика конфиденциальности",
    privacyPolicyTitle: "Политика конфиденциальности",
    privacyPolicyBack: "Назад",
    cookiePolicy: "Политика использования cookies",
    cookiePolicyTitle: "Политика использования cookies",
    cookiePolicyBack: "Назад",
    oferta: "Публичная оферта",
    ofertaTitle: "Публичная оферта",
    ofertaBack: "Назад",
    testimonialStatsTitle: "Что говорят наши пользователи",
    testimonialAverageRating: "Средняя оценка",
    testimonialActiveUsers: "Активных пользователей",
    testimonialRecommendFriends: "Рекомендуют друзьям",
    testimonialAchieveGoals: "Повышают продуктивность",

    trustItemTitle1: "Безопасность",
    trustItemDescription1: "256-bit SSL шифрование",
    trustItemTitle2: "Приватность",
    trustItemDescription2: "Соответствие стандартам",
    trustItemTitle3: "Надежность",
    trustItemDescription3: "99.9% время работы",
    trustFooterItem1: "Защита данных",
    trustFooterItem2: "Шифрование",
    trustFooterItem3: "Регулярные аудиты",
    trustFooterItem4: "Мониторинг 24/7",
    ctaTitle: "Начните",
    ctaHighlight: "управлять своей жизнью",
    ctaEffectively: "эффективно",
    ctaJoin: "Присоединяйтесь к",
    ctaPeople: "людям, которые уже",
    ctaIncreased: "увеличили",
    ctaProductivity: "продуктивность",
    ctaDiscountedPrice: "Экономия 50%",
    ctaRegularPrice: "Стандартная цена • Без скидки",
    ctaTimerText: "осталось до конца скидки",
    ctaNoDiscount: "Стандартная цена • Без скидки",
    faqTitle: "Вопросы, которые ты хотел задать",
    faqSubtitle: "Все, что нужно знать о LifeKPI",
    faqQuestion1: "Что такое LifeKPI?",
    faqAnswer1:
      "LifeKPI — это единая экосистема для твоей продуктивности. Вместо того чтобы разрываться между разными сервисами, ты получаешь один мощный инструмент, чтобы:<br/>• Планировать задачи<br/>• Внедрять полезные привычки<br/>• Анализировать свои успехи и получать персональные рекомендации от AI-ассистента.",
    faqQuestion2: "Как начать пользоваться LifeKPI?",
    faqAnswer2:
      "<strong>Шаг 1 — Зарегистрируйся</strong><br/>Зарегистрируйся на сайте бесплатно.<br/><br/><strong>Шаг 2 — Поговори с ИИ</strong><br/>Расскажи что хочешь изменить — цели, привычки, задачи. ИИ предложит с чего начать.<br/><br/><strong>Шаг 3 — Получи план</strong><br/>ИИ сформирует первые шаги под твою ситуацию.<br/><br/><strong>Шаг 4 — Отслеживай</strong><br/>Задачи, привычки и финансы уже ждут тебя в трекерах.",
    faqQuestion3: "Сколько стоит подписка на LifeKPI?",
    faqAnswer3:
      "<strong>Начинай бесплатно!</strong><br/>Плати только когда увидишь результат.<br/><br/><strong>Тарифные планы:</strong><br/>• 399₽/месяц<br/>• 2890₽/год (экономия 40%)<br/><br/>Годовой план позволяет сэкономить и получить все те же возможности.",
    faqQuestion4: "Могу ли я использовать LifeKPI на разных устройствах?",
    faqAnswer4:
      "Да, LifeKPI доступен в веб-версии, которая работает в любом современном браузере. Все ваши данные сохраняются в облаке и доступны с любого устройства.<br/><br/><strong>Мобильная версия обязательно будет!</strong> Мы активно работаем над созданием нативных приложений для iOS и Android. Будем рады, если вы поддержите нас на этом этапе развития и поймете, что качественная мобильная версия требует времени для разработки.",
    faqQuestion5: "Как LifeKPI защищает мои данные?",
    faqAnswer5:
      "Безопасность ваших данных — наш абсолютный приоритет. Мы применяем многоуровневую защиту:<br/>Мы не передаем ваши данные третьим лицам и соблюдаем все требования GDPR и российского законодательства о персональных данных.",
    faqQuestion6: "Могу ли я экспортировать/импортировать свои данные в LifeKPI?",
    faqAnswer6:
      "Да, вы можете экспортировать свои данные в формате JSON. Функция импорта данных находится в разработке. Мы делаем все возможное, чтобы как можно скорее предоставить вам эту возможность для удобного управления вашими данными.",
    faqQuestion7: "Предлагает ли LifeKPI интеграции с другими сервисами?",
    faqAnswer7:
      "Мы понимаем, что для вас это важно, поэтому стараемся как можно быстрее реализовать данный функционал. Интеграции с популярными сервисами находятся в разработке.",
    faqQuestion8: "Как получить поддержку, если у меня возникли проблемы?",
    faqAnswer8:
      "Вы можете связаться с нашей службой поддержки через форму на сайте, по электронной почте support@lifekpi.ru или через наш <a href='https://t.me/LifeKPI' target='_blank' class='text-blue-400 hover:text-blue-300 underline'>Telegram-канал</a>. Мы обычно отвечаем в течение 24 часов.",
    // FAQ Feedback
    faqFeedbackTitle: "Был ли этот ответ полезен?",
    faqFeedbackYes: "Да",
    faqFeedbackNo: "Нет",
    faqFeedbackThanks: "Спасибо за отзыв!",
    // Legal Consent Status
    legalConsentStatus: "Статус согласий",
    legalConsentStatusTitle: "Статус согласий на обработку данных",
    legalConsentConsented: "Согласено",
    legalConsentPending: "Ожидает",
    legalConsentTotal: "Всего",
    legalConsentLast: "Последнее",
    legalConsentReceived: "Согласие получено:",
    legalConsentExportLogs: "Экспорт логов",
    legalConsentClearAll: "Очистить все",
    legalConsentClearConfirm: "Вы уверены, что хотите очистить все согласия?",
    legalConsentLegalNotice: "В соответствии с требованиями законодательства о персональных данных, мы ведем журнал всех согласий пользователей на обработку их персональных данных. Эти данные хранятся в течение срока, установленного законом.",
    transactionHistory: "История транзакций",
    noTransactions: "Нет транзакций",
    addTransaction: "Добавить транзакцию",
    transactionType: "Тип транзакции",
    amount: "Сумма",
    date: "Дата",
    budget: "Бюджет",
    noBudget: "Без бюджета",
    transactionDescriptionPlaceholder: "Например: Зарплата",
    incomeCategorySalary: "Зарплата",
    incomeCategoryFreelance: "Фриланс",
    incomeCategoryGift: "Подарок",
    incomeCategoryInvestment: "Инвестиции",
    incomeCategoryRental: "Аренда",
    incomeCategoryRefund: "Возврат",
    incomeCategoryBonus: "Бонус",
    incomeCategoryInterest: "Проценты",
    incomeCategoryOther: "Другое",
    expenseCategoryRent: "Аренда жилья",
    expenseCategoryGroceries: "Продукты",
    expenseCategoryTransport: "Транспорт",
    expenseCategoryEntertainment: "Развлечения",
    expenseCategoryRestaurant: "Рестораны",
    expenseCategoryUtilities: "Коммунальные услуги",
    expenseCategoryInternet: "Интернет",
    expenseCategoryMobile: "Мобильная связь",
    expenseCategoryHealth: "Здоровье",
    expenseCategoryTravel: "Путешествия",
    expenseCategoryEducation: "Образование",
    expenseCategoryCafe: "Кафе и кофе",
    expenseCategoryBeauty: "Красота",
    expenseCategoryClothes: "Одежда",
    expenseCategoryGifts: "Подарки",
    expenseCategoryFamily: "Семья",
    expenseCategoryOther: "Другое",
    totalMedications: "Всего лекарств",
    takenToday: "Принято сегодня",
    runningLow: "Заканчиваются",
    adherenceRate: "Регулярность",
    unitPieces: "шт",
    unitPercent: "%",
    medicationHistory: "История приёма лекарств",
    day: "День",
    week: "Неделя",
    month: "Месяц",
    today: "Сегодня",
    taken: "Принято",
    missed: "Пропущено",
    waiting: "Ожидает",
    notPlanned: "Не запланировано",
    loading: "Загрузка данных...",
    medication: "Лекарство",
    omega3: "Омега-3",
    vitaminD: "Витамин D",
    magnesiumB6: "Магний B6",
    zinc: "Цинк",
    coEnzymeQ10: "Коэнзим Q10",
    myMedications: "Мои лекарства",
    addMedication: "Добавить лекарство",
    medicationName: "Название лекарства*",
    dosage: "Дозировка*",
    frequency: "Частота приёма*",
    timeToTake: "Время приёма*",
    addNewMedication: "Добавить новое лекарство",
    cancel: "Отмена",

    // Medication examples
    pillExample: "Например: Витамин D",
    tabletExample: "Например: 1 таблетка",

    // Frequency options
    daily: "Ежедневно",
    twiceDaily: "Дважды в день",
    everyOtherDay: "Через день",

    // Time references
    today: "Сегодня",
    tomorrow: "Завтра",
    hoursAgo: "часа назад",
    yesterday: "Вчера",

    // Medication names
    omega3: "Омега-3",
    vitaminD: "Витамин D",
    magnesiumB6: "Магний B6",
    zinc: "Цинк",
    coenzymeQ10: "Коэнзим Q10",

    // Dosage units
    tablet: "таблетка",
    capsule: "капсула",

    // Other UI elements
    save: "Сохранить",
    myContacts: "Мои контакты",
    addContact: "Добавить контакт",
    addNewContact: "Добавить новый контакт",
    noContactsFound: "Нет контактов, соответствующих фильтрам",

    // Filter related
    all: "Все",
    favorites: "Избранные",
    recent: "Недавние",
    search: "Поиск контактов...",

    // Contact details
    name: "Имя*",
    role: "Должность",
    phone: "Телефон",
    email: "Email",
    city: "Город",
    uploadPhoto: "Загрузить фото",

    // Time references
    daysAgo: "дня назад",
    justNow: "Только что",

    // Roles
    projectManager: "Менеджер проектов",
    developer: "Разработчик",
    designer: "Дизайнер",
    notSpecified: "Не указано",

    // Locations
    moscow: "Москва",
    saintPetersburg: "Санкт-Петербург",
    kazan: "Казань",

    // UI elements
    add: "Добавить",
    lastContact: "Последний контакт",

    // Placeholders
    namePlaceholder: "Иван Иванов",
    rolePlaceholder: "Менеджер",
    phonePlaceholder: "+7 (999) 123-45-67",
    emailPlaceholder: "example@mail.com",
    cityPlaceholder: "Москва",
    annaName: "Анна Петрова",
    maximName: "Максим Иванов",
    elenaName: "Елена Сидорова",
    myGoals: "Мои цели",
    createGoal: "Создать цель",
    createNewGoal: "Создать новую цель",
    noGoalsFound: "Нет целей, соответствующих фильтрам",

    // Goal details
    goalTitle: "Название цели",
    description: "Описание",
    category: "Категория",
    priority: "Приоритет",
    deadline: "Срок выполнения",
    milestones: "Этапы",
    milestone: "Этап",
    addMilestone: "Добавить этап",
    searchGoals: "Поиск целей...",

    // Categories
    personal: "Личные",
    career: "Карьера",
    education: "Образование",
    finance: "Финансы",
    health: "Медицина",

    // Priorities
    low: "Низкий",
    medium: "Средний",
    high: "Высокий",

    // UI elements
    cancel: "Отмена",
    create: "Создать",

    // Placeholders
    goalTitlePlaceholder: "Например: Пробежать марафон",
    descriptionPlaceholder: "Опишите вашу цель подробнее...",

    // Goal examples
    runMarathon: "Пробежать марафон",
    marathonDescription: "Подготовиться и успешно пробежать полумарафон в этом году",
    learnJavaScript: "Выучить JavaScript",
    saveForVacation: "Накопить на отпуск",

    // Milestone examples
    buyRunningShoes: "Купить беговые кроссовки",
    run5km: "Пробежать 5км без остановки",
    run10km: "Пробежать 10км без остановки",
    run21km: "Пробежать 21км без остановки",
    jsBasics: "Основы JavaScript",
    domManipulation: "DOM манипуляции",
    asyncProgramming: "Асинхронное программирование",
    reactFramework: "React",
    createSeparateAccount: "Создать отдельный счет",
    save25Percent: "Накопить 25%",
    save50Percent: "Накопить 50%",
    save100Percent: "Накопить 100%",
    progress: "Прогресс",
    until: "До",
    not_started: "Не начато",
    in_progress: "В процессе",
    completed: "Завершено",
    totalGoals: "Всего целей",
    inProgress: "В процессе",
    averageProgress: "Средний прогресс",
    average: "Среднее",
    entries: "Записей",
    dayStreak: "Серия дней",
    days: "дней",
    frequentFactor: "Частый фактор",
    sleep: "Сон",
    moodDynamics: "Динамика настроения",
    hideHistory: "Скрыть историю",
    showHistory: "Показать историю",
    moodHistory: "История настроения",
    noMoodEntries: "Нет записей о настроении",
    selectDate: "Выберите дату",
    entryExistsWarning: "Запись на эту дату уже существует. Сохранение перезапишет её.",
    howDoYouFeel: "Как вы себя чувствуете?",
    whatAffectedYourMood: "Что повлияло на ваше настроение?",
    saveMood: "Сохранить настроение",
    moodSaved: "Настроение сохранено!",
    noData: "Нет данных",
    sleep: "Сон",
    exercise: "Другое",
    work: "Работа",
    social: "Общение",
    weather: "Погода",
    learning: "Учёба",
    mood: "Настроение",
    awful: "Ужасно",
    bad: "Плохо",
    neutral: "Нормально",
    good: "Хорошо",
    great: "Отлично",
    allCategories: "Все категории",
    general: "Общее",
    work: "Работа",
    personal: "Личное",
    ideas: "Идеи",

    // UI elements
    allNotes: "Все заметки",
    createNote: "Создать заметку",
    notes: "Заметки",
    search: "Поиск",
    searchNotes: "Поиск заметок...",
    trash: "Корзина",
    emptyTrash: "Очистить корзину",
    restore: "Восстановить",
    delete: "Удалить",
    deletePermanently: "Удалить навсегда",
    edit: "Редактировать",
    pin: "Закрепить",
    unpin: "Открепить",
    close: "Закрыть",
    save: "Сохранить",
    cancel: "Отмена",

    // Time references
    today: "Сегодня",
    yesterday: "Вчера",

    // Note properties
    title: "Заголовок",
    content: "Содержание",
    category: "Категория",
    color: "Цвет",

    // Messages
    noNotesFound: "Заметки не найдены",
    trashEmpty: "Корзина пуста",
    confirmEmptyTrash: "Вы уверены, что хотите очистить корзину? Это действие нельзя отменить.",

    // Welcome note
    welcomeTitle: "Добро пожаловать в LifeKPI Notes!",
    welcomeContent: 'Спасибо, что выбрали наше приложение для ведения заметок! 🎉\n\nВот несколько советов, которые помогут вам начать работу:\n\n1. Создавайте заметки, нажав на кнопку "+" в верхнем правом углу\n2. Организуйте заметки по категориям для удобного поиска\n3. Закрепляйте важные заметки, чтобы они всегда были под рукой\n4. Используйте поиск для быстрого нахождения нужной информации\n\nМы постоянно работаем над улучшением приложения и будем рады вашим отзывам и предложениям!\n\nПриятного использования! 😊',

    // Sample notes
    projectIdeasTitle: "Идеи для нового проекта",
    projectIdeasContent: "Создать приложение для управления личными финансами с интеграцией с банковскими API и автоматическим категорированием расходов...\n\nОсновные функции:\n- Отслеживание доходов и расходов\n- Бюджетирование\n- Контроль бюджета\n- Инвестиционный портфель\n- Аналитика и прогнозы",

    clientMeetingTitle: "План встречи с клиентом",
    clientMeetingContent: "1. Обсудить требования\n2. Представить прототип\n3. Согласовать сроки\n4. Обсудить бюджет\n\nВопросы для обсуждения:\n- Какие функции наиболее приоритетны?\n- Какие интеграции необходимы?\n- Какие метрики успеха проекта?",

    shoppingListTitle: "Список покупок",
    shoppingListContent: "1. Молоко\n2. Хлеб\n3. Фрукты\n4. Овощи\n5. Мясо\n\nДополнительно:\n- Сыр\n- Йогурт\n- Кофе\n- Чай",

    productiveDayTitle: "Продуктивный план на день",
    productiveDayContent: "# Мой продуктивный день\n\n## Утро (6:00 - 9:00)\n✅ 6:00 - Подъем, стакан воды с лимоном\n✅ 6:15 - Утренние процедуры (15 минут)\n✅ 6:30 - Душ, утренние процедуры\n✅ 7:00 - Завтрак (овсянка, фрукты, орехи)\n✅ 7:30 - Планирование дня, просмотр календаря\n✅ 8:00 - Чтение книги / образовательного материала\n\n## Рабочий блок 1 (9:00 - 12:00)\n⬜ 9:00 - Проверка почты и сообщений (не более 30 минут)\n⬜ 9:30 - Работа над проектом А (самая важная задача дня)\n⬜ 11:00 - Короткий перерыв (10 минут)\n⬜ 11:10 - Продолжение работы над проектом А\n\n## Обед (12:00 - 13:00)\n⬜ 12:00 - Обед (полноценный прием пищи)\n⬜ 12:30 - Короткая прогулка на свежем воздухе\n\n## Рабочий блок 2 (13:00 - 17:00)\n⬜ 13:00 - Работа над проектом Б\n⬜ 14:30 - Перерыв (15 минут)\n⬜ 14:45 - Ответы на письма и звонки\n⬜ 15:30 - Работа над проектом В\n⬜ 16:30 - Подведение итогов дня, планирование на завтра\n\n## Вечер (17:00 - 22:00)\n⬜ 17:00 - Отдых / прогулка (45 минут)\n⬜ 18:00 - Ужин\n⬜ 19:00 - Личное время / хобби / семья\n⬜ 21:00 - Вечерние процедуры, подготовка ко сну\n⬜ 21:30 - Чтение книги\n⬜ 22:00 - Сон\n\n## Важные задачи на сегодня:\n1. Завершить презентацию для клиента\n2. Позвонить в банк насчет кредита\n3. Заказать подарок на день рождения мамы\n4. Записаться к стоматологу\n\n## Напоминания:\n- Пить воду каждый час (не менее 2 литров в день)\n- Делать перерывы и разминку каждые 45-60 минут работы\n- Проверить прогресс по задачам недели",
    noteTitle: "Заголовок заметки",
    noteDescription: "Краткое описание заметки",
    startWritingNote: "Начните писать заметку...",
    bold: "Полужирный (Ctrl+B)",
    italic: "Курсив (Ctrl+I)",
    underline: "Подчеркнутый (Ctrl+U)",
    link: "Ссылка (Ctrl+K)",
    quote: "Цитата",
    code: "Код",
    codeBlock: "Блок кода",
    table: "Таблица",
    bulletList: "Маркированный список",
    numberedList: "Нумерованный список",
    alignLeft: "По левому краю",
    alignCenter: "По центру",
    alignRight: "По правому краю",
    help: "Помощь",
    addTag: "Добавить тег",
    pin: "Закрепить",
    create: "Создать",
    apartmentRent: "Аренда квартиры",
    groceries: "Продукты",
    transport: "Транспорт",
    entertainment: "Развлечения",
    utilities: "Коммунальные услуги",
    other: "Прочее",
    expenseDistribution: "Распределение расходов",
    salary: "Зарплата",
    freelance: "Фриланс",
    debtRepayment: "Возврат долга",
    week: "Неделя",
    month: "Месяц",
    year: "Год",
    cashFlow: "Движение средств",
    searchNotes: "Поиск заметок...",
    all: "Все",
    pinned: "Закрепленные",
    trash: "Корзина",
    confirmEmptying: "Подтвердить очистку",
    emptyTrash: "Очистить корзину",
    close: "Закрыть",
    emptyTrashQuestion: "Очистить корзину?",
    emptyTrashWarning: "Все заметки в корзине будут удалены навсегда. Это действие нельзя будет отменить.",
    trashEmpty: "Корзина пуста",
    trashRetentionPolicy: "Удаленные заметки будут храниться здесь в течение 30 дней, после чего они будут удалены навсегда.",
    deleted: "Удалено",
    restore: "Восстановить",
    deletePermanently: "Удалить навсегда",
    confirm: "Подтвердить",
    cancel: "Отмена",
    pinned: "Закрепленные",
    allNotes: "Все заметки",
    noNotesFound: "Заметки не найдены",
    notes: "Заметки",
    search: "Поиск...",
    categories: "КАТЕГОРИИ",
    trash: "Корзина",
    // Pricing translations
    pricingTitle: "Выбери свой план",
    pricingSubtitle: "Начни бесплатно, плати только когда увидишь результат. 7 дней на тест-драйв.",
    monthly: "Месячная подписка",
    yearly: "Годовая подписка",
    bestPrice: "Лучшая цена",
    recommended: "Рекомендуемый",
    basicPlan: "Базовый",
    plusPlan: "Plus",
    basicFeatures: "Календарь, задачи, привычки, настроение, заметки",
    plusFeatures: "Все функции Базового тарифа",
    aiAssistant: "AI Ассистент",
    aiAssistantLimited: "AI Ассистент (5 запросов/день)",
    analytics: "Аналитика и отчеты",
    basicSupport: "Базовая поддержка",
    unlimitedAI: "Неограниченный AI Ассистент",
    healthFitness: "Медицина",
    dataExport: "Экспорт данных",
    premiumThemes: "Премиум темы",
    prioritySupport: "Приоритетная поддержка",
    twoMonthsFree: "2 месяца в подарок",
    unlimitedNotes: "Неограниченное количество заметок",
    selectPlan: "Начать бесплатно",
    selectYearly: "7 дней бесплатно",
    moneyBackGuarantee: "Гарантия возврата денег",
    moneyBackText: "Если вы не удовлетворены нашим сервисом в течение первых 30 дней, мы вернем вам полную стоимость подписки без вопросов.",
    perMonth: "/мес",
    perYear: "/год",
    // Cookie notice translations
    cookieNotice: "Мы используем cookie для улучшения вашего опыта. Продолжая использовать сайт, вы соглашаетесь с нашей политикой конфиденциальности.",
    cookieAccept: "Принять",
  },
  en: {
    features: "Features",
    benefits: "Benefits",
    pricing: "Pricing",
    download: "Download",
    knowledgeBase: "Knowledge Base",
    startFree: "Sign Up for Free",
    telegram: "Telegram",
    heroTitle: "Everything for a productive life",
    heroSubtitle: "Set goals with AI, get a plan, and track tasks and habits.",
    startFreeButton: "Systematize Your Life",
    tryDemoButton: "Try for free",
    specialOffer: "SPECIAL OFFER",
    yourBenefits: "Your benefits:",
    percentAchieveGoals: "87% achieve their goals",
    fullAccess: "Full access to 7 features",
    fullAccessSubtitle: "Tracker, analytics, AI",
    eliminateChaos: "Eliminate chaos in your head",
    eliminateChaosSubtitle: "No more app zoo",
    achieveImportantTasks: "See progress – don't lose motivation",
    achieveImportantTasksSubtitle: "Data-driven approach to life",
    timeControl: "Become the CEO of Your Life",
    timeControlSubtitle: "Manage life as a system",
    limitedOffer: "Limited offer",
    standardPrice: "Standard price",
    savings: "Save 43%",
    bestOffer: "Best offer on the market",
    buyNow: "Buy now",
    usersSay: "What users say:",
    testimonial: '"No more chaos in my head! All apps in one place, I see progress – I don\'t lose motivation"',
    testimonialAuthor: "— Maria, 3rd year student",
    availableInBrowser: "Available in browser",
    taskPlanner: "Task Planner",
    habitTracker: "Habit Tracker",
    goalSetting: "Goal Setting",
    productivityAnalysis: "Productivity Analysis",

    securePayment: "Secure payment",
    timeLeft: "left until the end of the discount",
    footerDescription: "Set goals with AI, get a plan, and track tasks, habits, finances, and focus.",
    quickLinks: "Quick Links",
    contactUs: "Contact Us",
    emailUs: "support@lifekpi.ru",
    copyright: "All rights reserved.",
    madeWith: "Made with",
    features: "Features",
    benefits: "Benefits",
    pricing: "Pricing",
    knowledgeBase: "Knowledge Base",
    legal: "Legal Documents",
    privacyPolicy: "Privacy Policy",
    userAgreement: "User Agreement",
    subscriptionTerms: "Subscription Terms",
    screenshots: "Screenshots",
    calculator: "Savings Calculator",
    newsletter: "Free Materials",
    testimonials: "Testimonials",
    faq: "FAQ",
    price: "Price",
    startFree: "Sign Up for Free",
    appAndResources: "App & Resources",
    webVersion: "Web Version",
    changelog: "Changelog",
    contactUs: "Contact Us",

    featuresTitle: "All Your Apps in One Place",
    featuresSubtitle: "Set goals with AI, get a plan, and track tasks, habits, finances, and focus.",
    dashboardTitle: "Your Personal Dashboard",
    dashboardDescription:
      "All life metrics on one screen. See progress – don't lose motivation",
    calendarTitle: "Calendar & Schedule",
    calendarDescription: "Intelligent planning based on your preferences and optimal time distribution",
    eventsTitle: "Event Management",
    eventsDescription: "Organize meetings, events, and deadlines with calendar integration",
    tasksTitle: "Task Tracker",
    tasksDescription: "Convenient and quick task creation with prioritization and performance analytics",
    goalsTitle: "Goal Setting",
    goalsDescription: "SMART goals with KPI metrics and progress visualization",
    habitsTitle: "Habit Formation",
    habitsDescription: "Convenient habit tracker with motivation system and progress visualization",
    contactsTitle: "Contact Management",
    contactsDescription: "CRM for personal connections with reminders of important events and communication activity",
    moodTitle: "Mood Tracking",
    moodDescription: "Analysis of emotional state with visualization of trends and influencing factors",
    notesTitle: "Smart Notes",
    notesDescription: "Structured information storage with tags and quick search",
    financeTitle: "Financial Planning",
    financeDescription:
      "Budget control, expense tracking, and income management with detailed financial analytics",
    matrixTitle: "Eisenhower Matrix",
    matrixDescription: "Task prioritization system by importance and urgency for maximum efficiency",
    aiTitle: "AI Assistant",
    aiDescription: "Personal AI assistant for productivity analysis and generation of tasks, events, and recommendations",
    benefitsTitle: "Why LifeKPI?",
    benefitsSubtitle:
      "Created for those who want to structure their life and see real progress. No excuses – only results",
    securityTitle: "Everything in One Place",
    securityDescription: "Don't get distracted by switching between apps.",
    analyticsTitle: "Multifunctional, Convenient and Simple",
    analyticsDescription: "All essential tools with an intuitive interface.",
    simplicityTitle: "Building Our Community",
    simplicityDescription: "Join our <a href='https://t.me/alexandercheprasov' target='_blank' rel='noopener noreferrer' class='text-blue-600 hover:text-blue-700 underline'>Telegram channel</a> and explore materials from the knowledge base.",
    personalizationTitle: "Visual Statistics",
    personalizationDescription: "Get a complete view of your progress.",
    timeTitle: "Design",
    timeDescription: "Dark and light theme support. Eye-friendly.",
    languageTitle: "AI for Unique Experience",
    languageDescription: "Your personal assistant. Like Jarvis - only better)",
    demoTitle: "Try it right now LifeKPI",

    // Animation translations
    personalizationLabel: "PERSONALIZATION",
    personalizationCustomize: "Customize the interface for yourself",
    barChartLabel: "BAR CHART",
    timeSavingLabel: "Time Saving",
    fasterLabel: "Faster",
    savingLabel: "Saving",
    stepByStepTitle: "Step-by-step Guide",
    stepByStepSubtitle: "Simple learning in 3 steps",
    stepRegistration: "Registration",
    stepRegistrationTime: "30 seconds",
    stepSetup: "Setup",
    stepSetupTime: "1 minute",
    stepReady: "Ready!",
    stepReadyAction: "Start working",
    securityEncrypted: "ENCRYPTED",
    securityDecrypting: "DECRYPTING...",
    demoSubtitle: "See how easy it is to manage life as a system",
    tabTasks: "Tasks",
    tabCalendar: "Calendar",
    tabFinance: "Finance",
    tabHealth: "Mood",
    tabContacts: "Contacts",
    tabGoals: "Finance",
    tabMood: "Mood",
    tabNotes: "Notes",
    demoInDevelopment: "This section is under development",
    demoComingSoon: "Something interesting will appear here soon",
    taskMorningMeditation: "Morning meditation",
    taskPlanDay: "Plan the day",
    taskImportantMeeting: "Important meeting",
    taskAddNewPlaceholder: "Add a new task...",
    addTask: "Add task",
    title: "Title",
    description: "Description",
    time: "Time",
    cancel: "Cancel",
    add: "Add",
    calendarHeading: "Calendar",
    addTaskButton: "Add task",
    taskListHeading: "Tasks",
    sortByOrder: "By order",
    noTasksForDate: "No tasks for the selected date",
    selectDateToViewTasks: "Select a date to view tasks",
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
    sunday: "Sun",
    balance: "Balance",
    income: "Income",
    expenses: "Expenses",
    cashFlow: "Cash Flow",
    incomeExpenses: "Income/Expenses",
    budgets: "Budgets",
    addBudget: "Add budget",
    noBudgets: "No active budgets",
    createBudget: "Create budget",
    budgetName: "Name",
    budgetAmount: "Amount ($)",
    category: "Category",
    period: "Period",
    rent: "Rent",
    groceries: "Groceries",
    transport: "Transport",
    entertainment: "Entertainment",
    utilities: "Utilities",
    weekly: "Weekly",
    monthly: "Monthly",
    quarterly: "Quarterly",
    yearlyPeriod: "Yearly",
    budgetNamePlaceholder: "Example: Monthly groceries",
    create: "Create",
    testimonialsTitle: 'People value LifeKPI',
    testimonialsSubtitle: "Join the satisfied users who have already changed their lives with LifeKPI",
    testimonialName1: "Alexander En",
    testimonialRole1: "Self-employed",
    testimonialContent1:
      "I used to have no idea where my money went - just spent it randomly and then wondered where it all disappeared? LifeKPI finally helped me get my finances in order. Now I can see what I'm spending on and plan my purchases.",
    testimonialName2: "Alexander Cheprasov",
    testimonialRole2: "Manager",
    testimonialContent2: "The app is new, of course there are small bugs and there are features that are not yet implemented, but despite that it's already the best planning app.",
    testimonialName3: "Angelina Mironova",
    testimonialRole3: "Entrepreneur",
    testimonialContent3:
      "Thanks to LifeKPI, I finally found balance between work and personal life. This is exactly what I needed.",

    // New translations for extended testimonials
    testimonialCompany1: "Technology Company CEO",
    testimonialCompany2: "Gastroenterologist",
    testimonialCompany3: "Lead Developer",
    testimonialCompany4: "Marketing Department Head",
    testimonialCompany5: "Senior Frontend Developer",
    testimonialUsedFor1: "Financial management, budget planning, income and expense tracking",
    testimonialUsedFor2: "Work-life balance, useful habits formation",
    testimonialUsedFor3: "Financial planning and budget control",
    testimonialUsedFor4: "Project management and personal development",
    testimonialUsedFor5: "Productivity improvement and procrastination fighting",
    testimonialResults1: "Saved about $200 in 3 months, finally started building savings",
    testimonialResults2: "Stress reduction by 40%, improved sleep and overall well-being",
    testimonialResults3: "Savings increase by 250% in 6 months",
    testimonialResults4: "Completion of 3 major projects ahead of schedule, promotion",
    testimonialResults5: "Development speed increase by 35%, error reduction",
    testimonialCompany6: "Startup Co-founder",
    testimonialUsedFor6: "Project management, financial planning, habit tracking",
    testimonialResults6: "Increased productivity by 40%, started earning more",
    testimonialVideoButton: "Watch video review",
    testimonialReviewLabel: "Review:",
    testimonialUsedForLabel: "Uses for:",
    testimonialResultsLabel: "Results:",

    userAgreement: "User Agreement",
    userAgreementTitle: "User Agreement",
    userAgreementBack: "Back",
    privacyPolicy: "Privacy Policy",
    privacyPolicyTitle: "Privacy Policy",
    privacyPolicyBack: "Back",
    cookiePolicy: "Cookie Policy",
    cookiePolicyTitle: "Cookie Policy",
    cookiePolicyBack: "Back",
    oferta: "Public Offer",
    ofertaTitle: "Public Offer",
    ofertaBack: "Back",
    testimonialStatsTitle: "What our users say",
    testimonialAverageRating: "Average rating",
    testimonialActiveUsers: "Active users",
    testimonialRecommendFriends: "Recommend to friends",
    testimonialAchieveGoals: "Improve productivity",

    trustItemTitle1: "Security",
    trustItemDescription1: "256-bit SSL encryption",
    trustItemTitle2: "Privacy",
    trustItemDescription2: "Compliance with standards",
    trustItemTitle3: "Reliability",
    trustItemDescription3: "99.9% uptime",
    trustFooterItem1: "Data protection",
    trustFooterItem2: "Encryption",
    trustFooterItem3: "Regular audits",
    trustFooterItem4: "24/7 monitoring",
    ctaTitle: "Start",
    ctaHighlight: "managing your life",
    ctaEffectively: "effectively",
    ctaJoin: "Join the",
    ctaPeople: "people who have already",
    ctaIncreased: "increased",
    ctaProductivity: "productivity",
    ctaDiscountedPrice: "Save 50%",
    ctaRegularPrice: "Standard price • No discount",
    ctaTimerText: "left until the end of the discount",
    ctaNoDiscount: "Standard price • No discount",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Everything you need to know about LifeKPI",
    faqQuestion1: "What is LifeKPI?",
    faqAnswer1:
      "LifeKPI is a unified ecosystem for your productivity. Instead of juggling between different services, you get one powerful tool to:<br/>• Plan tasks<br/>• Build useful habits<br/>• Analyze your progress and get personal recommendations from the AI assistant.",
    faqQuestion2: "How do I start using LifeKPI?",
    faqAnswer2:
      "<strong>Step 1 — Register</strong><br/>Register on the website for free.<br/><br/><strong>Step 2 — Talk to AI</strong><br/>Tell what you want to change — goals, habits, tasks. AI will suggest where to start.<br/><br/><strong>Step 3 — Get a plan</strong><br/>AI will form the first steps for your situation.<br/><br/><strong>Step 4 — Track</strong><br/>Tasks, habits, and finances are already waiting for you in the trackers.",
    faqQuestion3: "How much does a LifeKPI subscription cost?",
    faqAnswer3:
      "<strong>Start free!</strong><br/>Pay only when you see results.<br/><br/><strong>Pricing plans:</strong><br/>• $3.99/month<br/>• $28.99/year (save 40%)<br/><br/>Annual plan allows you to save and get all the same features.",
    faqQuestion4: "Can I use LifeKPI on different devices?",
    faqAnswer4:
      "Yes, LifeKPI is available as a web version that works in any modern browser. All your data is saved in the cloud and accessible from any device.<br/><br/><strong>Mobile version is definitely coming!</strong> We are actively working on creating native apps for iOS and Android. We would be grateful if you support us at this development stage and understand that a quality mobile version requires time for development.",
    faqQuestion5: "How does LifeKPI protect my data?",
    faqAnswer5:
      "The security of your data is our absolute priority. We implement multi-layered protection:<br/>We do not share your data with third parties and comply with all GDPR requirements and applicable data protection regulations.",
    faqQuestion6: "Can I export/import my data in LifeKPI?",
    faqAnswer6:
      "Yes, you can export your data in JSON format. The import data function is currently in development. We are doing everything possible to provide you with this capability for convenient data management as soon as possible.",
    faqQuestion7: "Does LifeKPI offer integrations with other services?",
    faqAnswer7:
      "We understand that this is important for you, so we are trying to implement this functionality as quickly as possible. Integrations with popular services are in development.",
    faqQuestion8: "How do I get support if I have problems?",
    faqAnswer8:
      "You can contact our support team through the form on the website, by email at support@lifekpi.ru, or through our <a href='https://t.me/LifeKPI' target='_blank' class='text-blue-400 hover:text-blue-300 underline'>Telegram channel</a>. We usually respond within 24 hours.",
    // FAQ Feedback
    faqFeedbackTitle: "Was this answer helpful?",
    faqFeedbackYes: "Yes",
    faqFeedbackNo: "No",
    faqFeedbackThanks: "Thanks for feedback!",
    // Legal Consent Status
    legalConsentStatus: "Consent Status",
    legalConsentStatusTitle: "Data Processing Consent Status",
    legalConsentConsented: "Consented",
    legalConsentPending: "Pending",
    legalConsentTotal: "Total",
    legalConsentLast: "Last",
    legalConsentReceived: "Consent received:",
    legalConsentExportLogs: "Export Logs",
    legalConsentClearAll: "Clear All",
    legalConsentClearConfirm: "Are you sure you want to clear all consents?",
    legalConsentLegalNotice: "In accordance with personal data protection laws, we maintain a log of all user consents for processing their personal data. This data is stored for the period established by law.",
    transactionHistory: "Transaction History",
    noTransactions: "No transactions",
    addTransaction: "Add transaction",
    transactionType: "Transaction type",
    amount: "Amount",
    date: "Date",
    budget: "Budget",
    noBudget: "No budget",
    transactionDescriptionPlaceholder: "Example: Salary",
    incomeCategorySalary: "Salary",
    incomeCategoryFreelance: "Freelance",
    incomeCategoryGift: "Gift",
    incomeCategoryInvestment: "Investment",
    incomeCategoryRental: "Rental",
    incomeCategoryRefund: "Refund",
    incomeCategoryBonus: "Bonus",
    incomeCategoryInterest: "Interest",
    incomeCategoryOther: "Other",
    expenseCategoryRent: "Rent",
    expenseCategoryGroceries: "Groceries",
    expenseCategoryTransport: "Transport",
    expenseCategoryEntertainment: "Entertainment",
    expenseCategoryRestaurant: "Restaurants",
    expenseCategoryUtilities: "Utilities",
    expenseCategoryInternet: "Internet",
    expenseCategoryMobile: "Mobile",
    expenseCategoryHealth: "Health",
    expenseCategoryTravel: "Travel",
    expenseCategoryEducation: "Education",
    expenseCategoryCafe: "Cafe & Coffee",
    expenseCategoryBeauty: "Beauty",
    expenseCategoryClothes: "Clothes",
    expenseCategoryGifts: "Gifts",
    expenseCategoryFamily: "Family",
    expenseCategoryOther: "Other",
    takenToday: "Taken Today",
    runningLow: "Running Low",
    adherenceRate: "Adherence Rate",
    unitPieces: "pcs",
    unitPercent: "%",
    // Medication calendar translations
    medicationHistory: "Medication History",
    day: "Day",
    week: "Week",
    month: "Month",
    today: "Today",
    taken: "Taken",
    missed: "Missed",
    waiting: "Waiting",
    notPlanned: "Not Planned",
    loading: "Loading data...",
    medication: "Medication",
    omega3: "Omega-3",
    vitaminD: "Vitamin D",
    magnesiumB6: "Magnesium B6",
    zinc: "Zinc",
    coEnzymeQ10: "Coenzyme Q10",
    myMedications: "My Medications",
    // Medication related
    myMedications: "My Medications",
    addMedication: "Add Medication",
    medicationName: "Medication Name*",
    dosage: "Dosage*",
    frequency: "Frequency*",
    timeToTake: "Time to Take*",
    addNewMedication: "Add New Medication",
    cancel: "Cancel",
    // Medication examples
    pillExample: "Example: Vitamin D",
    tabletExample: "Example: 1 tablet",
    // Frequency options
    daily: "Daily",
    twiceDaily: "Twice Daily",
    everyOtherDay: "Every Other Day",
    // Time references
    today: "Today",
    tomorrow: "Tomorrow",
    hoursAgo: "hours ago",
    yesterday: "Yesterday",
    // Medication names
    omega3: "Omega-3",
    vitaminD: "Vitamin D",
    magnesiumB6: "Magnesium B6",
    zinc: "Zinc",
    coenzymeQ10: "Coenzyme Q10",
    // Dosage units
    tablet: "tablet",
    capsule: "capsule",
    // Other UI elements
    save: "Save",
    myContacts: "My Contacts",
    addContact: "Add Contact",
    addNewContact: "Add New Contact",
    noContactsFound: "No contacts matching your filters",
    // Filter related
    all: "All",
    favorites: "Favorites",
    recent: "Recent",
    search: "Search contacts...",

    // Contact details
    name: "Name*",
    role: "Position",
    phone: "Phone",
    email: "Email",
    city: "City",
    uploadPhoto: "Upload photo",

    // Time references
    daysAgo: "days ago",
    justNow: "Just now",

    // Roles
    projectManager: "Project Manager",
    developer: "Developer",
    designer: "Designer",
    notSpecified: "Not specified",

    // Locations
    moscow: "Moscow",
    saintPetersburg: "Saint Petersburg",
    kazan: "Kazan",

    // UI elements
    add: "Add",

    // Placeholders
    namePlaceholder: "John Smith",
    rolePlaceholder: "Manager",
    phonePlaceholder: "+1 (234) 567-8901",
    emailPlaceholder: "example@mail.com",
    cityPlaceholder: "New York",
    annaName: "Anna Petrova",
    maximName: "Maxim Ivanov",
    elenaName: "Elena Sidorova",
    lastContact: "Last Contact",
    myGoals: "My Goals",
    createGoal: "Create Goal",
    createNewGoal: "Create New Goal",
    noGoalsFound: "No goals matching your filters",

    // Goal details
    goalTitle: "Goal Title",
    description: "Description",
    category: "Category",
    priority: "Priority",
    deadline: "Deadline",
    milestones: "Milestones",
    milestone: "Milestone",
    addMilestone: "Add Milestone",
    searchGoals: "Search goals...",

    // Categories
    personal: "Personal",
    career: "Career",
    education: "Education",
    finance: "Finance",
    health: "Health",

    // Priorities
    low: "Low",
    medium: "Medium",
    high: "High",

    // UI elements
    cancel: "Cancel",
    create: "Create",

    // Placeholders
    goalTitlePlaceholder: "Example: Run a marathon",
    descriptionPlaceholder: "Describe your goal in more detail...",

    // Goal examples
    runMarathon: "Run a marathon",
    marathonDescription: "Prepare for and successfully run a half-marathon this year",
    learnJavaScript: "Learn JavaScript",
    saveForVacation: "Save for vacation",

    // Milestone examples
    buyRunningShoes: "Buy running shoes",
    run5km: "Run 5km without stopping",
    run10km: "Run 10km without stopping",
    run21km: "Run 21km without stopping",
    jsBasics: "JavaScript basics",
    domManipulation: "DOM manipulation",
    asyncProgramming: "Asynchronous programming",
    reactFramework: "React",
    createSeparateAccount: "Create separate account",
    save25Percent: "Save 25%",
    save50Percent: "Save 50%",
    save100Percent: "Save 100%",
    progress: "Progress",
    until: "Until",
    not_started: "Not started",
    in_progress: "In progress",
    completed: "Completed",
    totalGoals: "Total Goals",
    inProgress: "In Progress",
    averageProgress: "Average Progress",
    average: "Average",
    entries: "Entries",
    dayStreak: "Day Streak",
    days: "days",
    frequentFactor: "Frequent Factor",
    sleep: "Sleep",
    moodDynamics: "Mood Dynamics",
    hideHistory: "Hide History",
    showHistory: "Show History",
    moodHistory: "Mood History",
    noMoodEntries: "No mood entries",
    selectDate: "Select Date",
    entryExistsWarning: "An entry for this date already exists. Saving will overwrite it.",
    howDoYouFeel: "How do you feel?",
    whatAffectedYourMood: "What affected your mood?",
    saveMood: "Save Mood",
    moodSaved: "Mood saved!",
    noData: "No data",
    sleep: "Sleep",
    exercise: "Other",
    work: "Work",
    social: "Social",
    weather: "Weather",
    learning: "Learning",
    mood: "Mood",
    awful: "Awful",
    bad: "Bad",
    neutral: "Neutral",
    good: "Good",
    great: "Great",
    allCategories: "All Categories",
    general: "General",
    work: "Work",
    personal: "Personal",
    ideas: "Ideas",

    // UI elements
    allNotes: "All Notes",
    createNote: "Create Note",
    notes: "Notes",
    search: "Search",
    searchNotes: "Search notes...",
    trash: "Trash",
    emptyTrash: "Empty Trash",
    restore: "Restore",
    delete: "Delete",
    deletePermanently: "Delete Permanently",
    edit: "Edit",
    pin: "Pin",
    unpin: "Unpin",
    close: "Close",
    save: "Save",
    cancel: "Cancel",

    // Time references
    today: "Today",
    yesterday: "Yesterday",

    // Note properties
    title: "Title",
    content: "Content",
    category: "Category",
    color: "Color",

    // Messages
    noNotesFound: "No notes found",
    trashEmpty: "Trash is empty",
    confirmEmptyTrash: "Are you sure you want to empty the trash? This action cannot be undone.",

    // Welcome note
    welcomeTitle: "Welcome to LifeKPI Notes!",
    welcomeContent: "Thank you for choosing our note-taking app! 🎉\n\nHere are some tips to get you started:\n\n1. Create notes by clicking the \"+\" button in the top right corner\n2. Organize notes by categories for easy searching\n3. Pin important notes to keep them handy\n4. Use search to quickly find the information you need\n\nWe're constantly working to improve the app and would love your feedback and suggestions!\n\nEnjoy using it! 😊",

    // Sample notes
    projectIdeasTitle: "Ideas for a new project",
    projectIdeasContent: "Create a personal finance management app with bank API integration and automatic expense categorization...\n\nCore features:\n- Income and expense tracking\n- Budgeting\n- Financial goals\n- Investment portfolio\n- Analytics and forecasts",

    clientMeetingTitle: "Client meeting plan",
    clientMeetingContent: "1. Discuss requirements\n2. Present prototype\n3. Agree on timeline\n4. Discuss budget\n\nQuestions to discuss:\n- Which features are highest priority?\n- What integrations are needed?\n- What are the project success metrics?",

    shoppingListTitle: "Shopping list",
    shoppingListContent: "1. Milk\n2. Bread\n3. Fruits\n4. Vegetables\n5. Meat\n\nAdditional:\n- Cheese\n- Yogurt\n- Coffee\n- Tea",

    productiveDayTitle: "Productive day plan",
    productiveDayContent: "# My productive day\n\n## Morning (6:00 - 9:00)\n✅ 6:00 - Wake up, glass of water with lemon\n✅ 6:15 - Morning routine (15 minutes)\n✅ 6:30 - Shower, morning routine\n✅ 7:00 - Breakfast (oatmeal, fruits, nuts)\n✅ 7:30 - Plan the day, check calendar\n✅ 8:00 - Read a book / educational material\n\n## Work Block 1 (9:00 - 12:00)\n⬜ 9:00 - Check email and messages (no more than 30 minutes)\n⬜ 9:30 - Work on Project A (most important task of the day)\n⬜ 11:00 - Short break (10 minutes)\n⬜ 11:10 - Continue working on Project A\n\n## Lunch (12:00 - 13:00)\n⬜ 12:00 - Lunch (full meal)\n⬜ 12:30 - Short walk outside\n\n## Work Block 2 (13:00 - 17:00)\n⬜ 13:00 - Work on Project B\n⬜ 14:30 - Break (15 minutes)\n⬜ 14:45 - Reply to emails and calls\n⬜ 15:30 - Work on Project C\n⬜ 16:30 - Summarize the day, plan for tomorrow\n\n## Evening (17:00 - 22:00)\n⬜ 17:00 - Rest / walk (45 minutes)\n⬜ 18:00 - Dinner\n⬜ 19:00 - Personal time / hobby / family\n⬜ 21:00 - Evening routine, prepare for sleep\n⬜ 21:30 - Read a book\n⬜ 22:00 - Sleep\n\n## Important tasks for today:\n1. Complete presentation for client\n2. Call the bank about the loan\n3. Order a birthday gift for mom\n4. Schedule dentist appointment\n\n## Reminders:\n- Drink water every hour (at least 2 liters per day)\n- Take breaks and stretch every 45-60 minutes of work\n- Check progress on weekly tasks",
    noteTitle: "Note title",
    noteDescription: "Brief note description",
    startWritingNote: "Start writing your note...",
    bold: "Bold (Ctrl+B)",
    italic: "Italic (Ctrl+I)",
    underline: "Underline (Ctrl+U)",
    link: "Link (Ctrl+K)",
    quote: "Quote",
    code: "Code",
    codeBlock: "Code Block",
    table: "Table",
    bulletList: "Bullet List",
    numberedList: "Numbered List",
    alignLeft: "Align Left",
    alignCenter: "Align Center",
    alignRight: "Align Right",
    help: "Help",
    addTag: "Add tag",
    pin: "Pin",
    create: "Create",
    apartmentRent: "Apartment Rent",
    groceries: "Groceries",
    transport: "Transport",
    entertainment: "Entertainment",
    utilities: "Utilities",
    other: "Other",
    expenseDistribution: "Expense Distribution",
    salary: "Salary",
    freelance: "Freelance",
    debtRepayment: "Debt Repayment",
    week: "Week",
    month: "Month",
    year: "Year",
    cashFlow: "Cash Flow",
    searchNotes: "Search notes...",
    all: "All",
    pinned: "Pinned",
    trash: "Trash",
    confirmEmptying: "Confirm emptying",
    emptyTrash: "Empty trash",
    close: "Close",
    emptyTrashQuestion: "Empty trash?",
    emptyTrashWarning: "All notes in the trash will be permanently deleted. This action cannot be undone.",
    trashEmpty: "Trash is empty",
    trashRetentionPolicy: "Deleted notes will be stored here for 30 days, after which they will be permanently deleted.",
    deleted: "Deleted",
    restore: "Restore",
    deletePermanently: "Delete permanently",
    confirm: "Confirm",
    cancel: "Cancel",
    pinned: "Pinned",
    allNotes: "All notes",
    noNotesFound: "No notes found",
    notes: "Notes",
    search: "Search...",
    categories: "CATEGORIES",
    trash: "Trash",
    // Pricing translations
    pricingTitle: "Choose Your Plan",
    pricingSubtitle: "Start free, pay only when you see results. 7 days test drive.",
    monthly: "Monthly",
    yearly: "Yearly",
    bestPrice: "Best price",
    recommended: "Recommended",
    basicPlan: "Basic",
    plusPlan: "Plus",
    basicFeatures: "Calendar, tasks, habits, mood, notes",
    plusFeatures: "All Basic plan features",
    aiAssistant: "AI Assistant",
    aiAssistantLimited: "AI Assistant (5 requests/day)",
    analytics: "Analytics and reports",
    basicSupport: "Basic support",
    unlimitedAI: "Unlimited AI Assistant",
    healthFitness: "Medicine",
    dataExport: "Data export",
    premiumThemes: "Premium themes",
    prioritySupport: "Priority support",
    twoMonthsFree: "2 months free",
    unlimitedNotes: "Unlimited notes",
    selectPlan: "Start for free",
    selectYearly: "7 days free",
    moneyBackGuarantee: "Money-back guarantee",
    moneyBackText: "If you're not satisfied with our service within the first 30 days, we'll refund your full subscription cost, no questions asked.",
    perMonth: "/month",
    perYear: "/year",
    // Cookie notice translations
    cookieNotice: "We use cookies to improve your experience. By continuing to use the site, you agree to our privacy policy.",
    cookieAccept: "Accept",
  },
};

export const DAYS_OF_WEEK: Record<Language, string[]> = {
  ru: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
}

// Month translations
export const MONTHS: Record<Language, string[]> = {
  ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
}


// Helper function to get a translation
export const getTranslation = (language: Language, key: TranslationKey): string => {
  const langData = translations[language] || translations.en;
  return langData[key] || translations.en[key] || key;
}
