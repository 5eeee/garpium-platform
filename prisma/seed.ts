import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { ArticleKind, PrismaClient, PublishStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const services = [
  {
    slug: "landing",
    title: "Лендинг",
    excerpt: "Страница под заявки, рекламу и быструю проверку спроса.",
    body: "Разрабатываем лендинги с сильным оффером, быстрым интерфейсом, аналитикой и формами, которые ведут пользователя к обращению.",
    sortOrder: 1,
  },
  {
    slug: "corporate",
    title: "Корпоративный сайт",
    excerpt: "Сайт компании, который объясняет ценность и укрепляет доверие.",
    body: "Проектируем структуру, дизайн, SEO-фундамент и CMS, чтобы команда могла обновлять контент без разработчиков.",
    sortOrder: 2,
  },
  {
    slug: "ecommerce",
    title: "Интернет-магазин",
    excerpt: "Каталог, заказ и интеграции без лишних шагов для покупателя.",
    body: "Создаём магазины с удобным выбором товара, быстрой корзиной, оплатой, аналитикой и связкой с рабочими системами.",
    sortOrder: 3,
  },
  {
    slug: "webapp",
    title: "Веб-приложение",
    excerpt: "Личные кабинеты, сервисы и внутренняя логика под продукт.",
    body: "Проектируем и разрабатываем веб-сервисы с ролями, кабинетами, API, интеграциями и понятной архитектурой роста.",
    sortOrder: 4,
  },
  {
    slug: "uiux",
    title: "UI/UX дизайн",
    excerpt: "Интерфейсы, которые объясняют продукт и уменьшают трение.",
    body: "Прорабатываем сценарии, прототипы, визуальную систему и состояния интерфейса, чтобы разработка шла быстрее и точнее.",
    sortOrder: 5,
  },
  {
    slug: "support",
    title: "Поддержка и развитие",
    excerpt: "Сопровождение сайта после запуска и развитие по данным.",
    body: "Следим за стабильностью, обновляем контент, улучшаем скорость, SEO и функциональность по понятному бэклогу.",
    sortOrder: 6,
  },
];

const cases = [
  {
    slug: "fintech-dashboard",
    title: "FinTech Dashboard",
    tldr: "Личный кабинет аналитики для финтех-стартапа.",
    challenge:
      "Клиенту нужен был быстрый MVP с авторизацией и визуализацией метрик для инвесторов.",
    solution:
      "Спроектировали UX, реализовали Next.js-приложение с ролями и интеграцией API.",
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind"],
    results: "Запуск за 6 недель, +38% к демо-конверсии.",
    sortOrder: 1,
  },
  {
    slug: "local-services",
    title: "Сайт локального бизнеса",
    tldr: "Корпоративный сайт с формой заявок и SEO.",
    challenge: "Низкая конверсия старого сайта и отсутствие мобильной версии.",
    solution:
      "Новый mobile-first дизайн, CMS для контента, CRM заявок и базовая SEO-оптимизация.",
    technologies: ["Next.js", "Prisma", "PostgreSQL"],
    results: "Рост заявок на 52% за 2 месяца.",
    sortOrder: 2,
  },
  {
    slug: "ecommerce-catalog",
    title: "Каталог e-commerce",
    tldr: "Каталог с фильтрами и интеграцией оплаты.",
    challenge: "Нужен был современный каталог без перегруза UX.",
    solution:
      "Каталог, корзина, оплата, админка товаров и аналитика событий.",
    technologies: ["Next.js", "Stripe", "PostgreSQL"],
    results: "Средний чек +18%, скорость загрузки LCP < 2.5s.",
    sortOrder: 3,
  },
];

const reviews = [
  {
    name: "FitService",
    role: "Сервисная компания, Москва",
    text: "GARPIUM быстро собрали сайт и CRM заявок. Команда держала фокус на конверсии и понятной админке.",
    websiteUrl: "https://example.com",
    rating: 5,
    sortOrder: 1,
  },
  {
    name: "NordMarket",
    role: "E-commerce, Санкт-Петербург",
    text: "Нам понравились скорость, аккуратный дизайн и прозрачная коммуникация. После запуска стало проще обрабатывать обращения.",
    websiteUrl: "https://example.com",
    rating: 5,
    sortOrder: 2,
  },
  {
    name: "TechFlow",
    role: "FinTech, удалённо",
    text: "Получили технологичный сайт без визуального шума. Отдельный плюс — документация и готовность к росту проекта.",
    websiteUrl: "https://example.com",
    rating: 5,
    sortOrder: 3,
  },
  {
    name: "StudioLuxe",
    role: "Дизайн-студия, Казань",
    text: "Сильная типографика, быстрая загрузка и понятная структура услуг. Заявки стали приходить уже в первую неделю.",
    websiteUrl: "https://example.com",
    rating: 5,
    sortOrder: 4,
  },
  {
    name: "GreenRoute",
    role: "Логистика, Екатеринбург",
    text: "Сделали корпоративный сайт с CMS и формой заявок. Теперь менеджеры видят все обращения в одном месте.",
    websiteUrl: "https://example.com",
    rating: 5,
    sortOrder: 5,
  },
];

const UNSPLASH = {
  analytics:
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  code: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
  team: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
  design:
    "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
  mobile:
    "https://images.unsplash.com/photo-1512941937669-90a1ba58dd67?auto=format&fit=crop&w=1200&q=80",
  office:
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  launch:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
  seo: "https://images.unsplash.com/photo-1432888622747-4cef17159a0f?auto=format&fit=crop&w=1200&q=80",
  shop: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
  dashboard:
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
};

const articles = [
  {
    slug: "premium-website-checklist",
    kind: ArticleKind.BLOG,
    status: PublishStatus.PUBLISHED,
    title: "Чек-лист премиального сайта для бизнеса",
    excerpt:
      "Какие элементы помогают сайту выглядеть дорого, быстро загружаться и собирать заявки.",
    body: "Премиальный сайт начинается не с эффектов, а с ясной структуры, типографики, скорости и сильного CTA. Важно продумать мобильную версию, доверительные блоки, SEO-поля и сценарии обработки заявок.",
    category: "Маркетинг",
    coverImage: UNSPLASH.design,
    tags: ["design", "seo", "conversion"],
    author: "GARPIUM",
    seoTitle: "Чек-лист премиального сайта для бизнеса | GARPIUM",
    seoDescription:
      "Краткий чек-лист: дизайн, скорость, CTA, SEO и CRM для премиального сайта.",
    publishedAt: new Date("2026-05-01T10:00:00.000Z"),
  },
  {
    slug: "cms-crm-for-studio",
    kind: ArticleKind.BLOG,
    status: PublishStatus.PUBLISHED,
    title: "Зачем студии собственная CMS/CRM",
    excerpt:
      "Почему сайт, заявки и контент лучше держать в одной управляемой системе.",
    body: "Собственная CMS/CRM позволяет быстрее обновлять сайт, не терять лиды и видеть путь клиента от формы до проекта. Это особенно важно для студий, которые продают экспертизу и хотят масштабировать контент.",
    category: "CRM",
    coverImage: UNSPLASH.dashboard,
    tags: ["cms", "crm", "leads"],
    author: "GARPIUM",
    seoTitle: "CMS/CRM для студии разработки | GARPIUM",
    seoDescription:
      "Как CMS/CRM помогает студии управлять контентом, лидами и проектами.",
    publishedAt: new Date("2026-05-08T10:00:00.000Z"),
  },
  {
    slug: "landing-conversion-tips",
    kind: ArticleKind.BLOG,
    status: PublishStatus.PUBLISHED,
    title: "7 приёмов, которые усиливают конверсию лендинга",
    excerpt:
      "Структура первого экрана, оффер, социальное доказательство и форма заявки без лишних полей.",
    body: "Конверсионный лендинг строится вокруг одной задачи: довести пользователя до заявки. Работают ясный оффер, короткая форма, быстрая загрузка, понятные выгоды и аккуратный mobile-first интерфейс.",
    category: "Конверсия",
    coverImage: UNSPLASH.analytics,
    tags: ["landing", "conversion", "ux"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-12T10:00:00.000Z"),
  },
  {
    slug: "seo-basics-for-corporate-site",
    kind: ArticleKind.BLOG,
    status: PublishStatus.PUBLISHED,
    title: "SEO-база для корпоративного сайта на старте",
    excerpt:
      "Мета-теги, структура заголовков, sitemap и скорость — что заложить до запуска.",
    body: "SEO на старте проекта дешевле, чем переделывать сайт позже. Нужны чистые URL, корректные title/description, семантика, карта сайта, robots и быстрые страницы на мобильных устройствах.",
    category: "SEO",
    coverImage: UNSPLASH.seo,
    tags: ["seo", "corporate", "performance"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-18T10:00:00.000Z"),
  },
  {
    slug: "design-system-for-product-teams",
    kind: ArticleKind.BLOG,
    status: PublishStatus.PUBLISHED,
    title: "Как дизайн-система ускоряет разработку продукта",
    excerpt:
      "Единые компоненты, токены и UI-kit снижают стоимость поддержки интерфейса.",
    body: "Дизайн-система помогает команде быстрее выпускать экраны, сохранять визуальную целостность и не плодить расхождения между макетами и кодом. Особенно полезна для сайтов с CMS и личными кабинетами.",
    category: "UI/UX",
    coverImage: UNSPLASH.code,
    tags: ["design-system", "ui", "product"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-22T10:00:00.000Z"),
  },
  {
    slug: "garpium-mvp-launch",
    kind: ArticleKind.NEWS,
    status: PublishStatus.PUBLISHED,
    title: "GARPIUM MVP: запущен фундамент платформы",
    excerpt:
      "Готовы маркетинг-страницы, лиды, базовая CRM и документация проекта.",
    body: "В первой версии GARPIUM собран фундамент: публичный сайт, форма заявки, PostgreSQL, Prisma, Auth.js, CRM заявок и базовая документация RU/EN.",
    category: "Релизы",
    coverImage: UNSPLASH.launch,
    tags: ["release", "mvp"],
    author: "GARPIUM",
    seoTitle: "GARPIUM MVP запущен | Новости",
    seoDescription:
      "Запуск MVP платформы GARPIUM: сайт, лиды, CRM и документация.",
    publishedAt: new Date("2026-05-25T10:00:00.000Z"),
  },
  {
    slug: "calculator-on-homepage",
    kind: ArticleKind.NEWS,
    status: PublishStatus.PUBLISHED,
    title: "На главной появился калькулятор ориентира по проекту",
    excerpt:
      "Можно выбрать формат, масштаб и срок — и сразу увидеть диапазон бюджета.",
    body: "Калькулятор на главной помогает быстро собрать параметры проекта и оставить заявку с готовым snapshot расчёта для менеджера.",
    category: "Продукт",
    coverImage: UNSPLASH.dashboard,
    tags: ["product", "calculator"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-24T10:00:00.000Z"),
  },
  {
    slug: "garpium-blog-redesign",
    kind: ArticleKind.NEWS,
    status: PublishStatus.PUBLISHED,
    title: "Обновили блоки блога и новостей на главной",
    excerpt:
      "Карусель на мобиле, сетка на планшете и десктопе, фильтры по тегам на страницах.",
    body: "Мы переработали ленту материалов: на телефоне статьи листаются свайпом, на больших экранах показывается сетка, а на страницах блога и новостей добавлены поиск и хэштеги.",
    category: "Обновления",
    coverImage: UNSPLASH.mobile,
    tags: ["ui", "blog", "news"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-23T10:00:00.000Z"),
  },
  {
    slug: "new-case-studies-section",
    kind: ArticleKind.NEWS,
    status: PublishStatus.PUBLISHED,
    title: "Добавили новые кейсы в портфолио",
    excerpt:
      "Показываем результаты проектов для сервисов, e-commerce и корпоративных клиентов.",
    body: "В разделе кейсов появились новые истории запуска: от лендингов до платформ с CRM и личными кабинетами.",
    category: "Кейсы",
    coverImage: UNSPLASH.shop,
    tags: ["cases", "portfolio"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-20T10:00:00.000Z"),
  },
  {
    slug: "garpium-team-growth",
    kind: ArticleKind.NEWS,
    status: PublishStatus.PUBLISHED,
    title: "Расширяем команду разработки и дизайна",
    excerpt:
      "Усиливаем направления UI/UX, frontend и интеграций для более быстрых релизов.",
    body: "GARPIUM расширяет команду, чтобы быстрее запускать проекты клиентов и развивать собственную платформу CMS/CRM.",
    category: "Команда",
    coverImage: UNSPLASH.team,
    tags: ["team", "hiring"],
    author: "GARPIUM",
    publishedAt: new Date("2026-05-17T10:00:00.000Z"),
  },
];

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@garpium.ru";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin123456";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: UserRole.ADMIN, name: "GARPIUM Admin" },
    create: {
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      name: "GARPIUM Admin",
    },
  });

  const clientPasswordHash = await bcrypt.hash("client123456", 12);
  const clientUser = await prisma.user.upsert({
    where: { email: "client@garpium.ru" },
    update: {
      passwordHash: clientPasswordHash,
      role: UserRole.CLIENT,
      name: "Иван Клиент",
      phone: "+7 (900) 111-22-33",
      telegram: "@client",
    },
    create: {
      email: "client@garpium.ru",
      passwordHash: clientPasswordHash,
      role: UserRole.CLIENT,
      name: "Иван Клиент",
      phone: "+7 (900) 111-22-33",
      telegram: "@client",
    },
  });

  const client = await prisma.client.upsert({
    where: { userId: clientUser.id },
    update: {
      companyName: "Demo Company",
      notes: "Тестовый клиент для проверки личного кабинета.",
    },
    create: {
      userId: clientUser.id,
      companyName: "Demo Company",
      notes: "Тестовый клиент для проверки личного кабинета.",
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project" },
    update: {
      title: "Корпоративный сайт Demo Company",
      description: "Дизайн, разработка и подключение CRM заявок.",
      stage: "DEVELOPMENT",
      progress: 62,
      budget: 190000,
    },
    create: {
      id: "demo-project",
      clientId: client.id,
      title: "Корпоративный сайт Demo Company",
      description: "Дизайн, разработка и подключение CRM заявок.",
      stage: "DEVELOPMENT",
      progress: 62,
      startDate: new Date("2026-05-10T10:00:00.000Z"),
      dueDate: new Date("2026-06-30T10:00:00.000Z"),
      budget: 190000,
    },
  });

  await prisma.projectEvent.upsert({
    where: { id: "demo-project-event" },
    update: {
      payload: { stage: "DEVELOPMENT", progress: 62 },
      createdByUserId: admin.id,
    },
    create: {
      id: "demo-project-event",
      projectId: project.id,
      type: "project.progress_updated",
      payload: { stage: "DEVELOPMENT", progress: 62 },
      createdByUserId: admin.id,
    },
  });

  await prisma.document.upsert({
    where: { id: "demo-document" },
    update: {
      title: "Коммерческое предложение",
      fileUrl: "/documents/demo-offer.pdf",
      mimeType: "application/pdf",
      size: 128000,
      createdByUserId: admin.id,
    },
    create: {
      id: "demo-document",
      projectId: project.id,
      clientId: client.id,
      title: "Коммерческое предложение",
      fileUrl: "/documents/demo-offer.pdf",
      mimeType: "application/pdf",
      size: 128000,
      createdByUserId: admin.id,
    },
  });

  await prisma.notificationSetting.upsert({
    where: { id: "default" },
    update: {
      emailEnabled: false,
      telegramEnabled: false,
      managerEmail: "hello@garpium.ru",
      telegramChatId: process.env.TELEGRAM_CHAT_ID || null,
      templates: {
        leadCreated: "Новая заявка: {{name}} / {{phone}}",
        projectUpdated: "Проект {{projectTitle}} обновлен: {{stage}}",
        documentAdded: "Добавлен документ: {{documentTitle}}",
      },
    },
    create: {
      id: "default",
      emailEnabled: false,
      telegramEnabled: false,
      managerEmail: "hello@garpium.ru",
      telegramChatId: process.env.TELEGRAM_CHAT_ID || null,
      templates: {
        leadCreated: "Новая заявка: {{name}} / {{phone}}",
        projectUpdated: "Проект {{projectTitle}} обновлен: {{stage}}",
        documentAdded: "Добавлен документ: {{documentTitle}}",
      },
    },
  });

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }

  for (const caseItem of cases) {
    await prisma.caseStudy.upsert({
      where: { slug: caseItem.slug },
      update: caseItem,
      create: caseItem,
    });
  }

  for (const review of reviews) {
    await prisma.review.upsert({
      where: { id: `review-${review.sortOrder}` },
      update: review,
      create: { id: `review-${review.sortOrder}`, ...review },
    });
  }

  await prisma.calculatorConfig.upsert({
    where: { id: "default" },
    update: {
      active: true,
      basePrices: {
        landing: 20000,
        corporate: 50000,
        ecommerce: 80000,
        webapp: 130000,
      },
      multipliers: {
        design: {
          template: 1,
          custom: 1.35,
        },
        pages: [
          { min: 1, max: 3, value: 1 },
          { min: 4, max: 7, value: 1.15 },
          { min: 8, max: 15, value: 1.35 },
          { min: 16, max: 30, value: 1.6 },
          { min: 31, max: null, value: 1.9 },
        ],
        content: {
          client: 1,
          copywriting: 1.2,
        },
      },
      addons: {
        crm: 7000,
        telegram: 3000,
        payment: 7000,
        api: 7000,
        multilingual: 6000,
        cabinet: 7000,
        blog: 5000,
        catalog: 7000,
        booking: 5000,
      },
      roundingStep: 1000,
      rangePercent: 15,
    },
    create: {
      id: "default",
      active: true,
      basePrices: {
        landing: 20000,
        corporate: 50000,
        ecommerce: 80000,
        webapp: 130000,
      },
      multipliers: {
        design: {
          template: 1,
          custom: 1.35,
        },
        pages: [
          { min: 1, max: 3, value: 1 },
          { min: 4, max: 7, value: 1.15 },
          { min: 8, max: 15, value: 1.35 },
          { min: 16, max: 30, value: 1.6 },
          { min: 31, max: null, value: 1.9 },
        ],
        content: {
          client: 1,
          copywriting: 1.2,
        },
      },
      addons: {
        crm: 7000,
        telegram: 3000,
        payment: 7000,
        api: 7000,
        multilingual: 6000,
        cabinet: 7000,
        blog: 5000,
        catalog: 7000,
        booking: 5000,
      },
      roundingStep: 1000,
      rangePercent: 15,
    },
  });

  for (const article of articles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      menuLinks: [
        { href: "/services", label: "Услуги" },
        { href: "/cases", label: "Кейсы" },
        { href: "/blog", label: "Блог" },
        { href: "/news", label: "Новости" },
        { href: "/contacts", label: "Контакты" },
      ],
    },
    create: {
      id: "default",
      heroTitle: "Премиальные сайты и веб-сервисы, которые продают",
      heroSubtitle:
        "Делаем дизайн, разработку, SEO-подготовку и интеграции. Управление контентом - через вашу фирменную CMS.",
      heroOfferA: "Премиальные сайты и веб-сервисы, которые продают",
      heroOfferB:
        "Разрабатываем сайты и CMS/CRM под ключ - быстро, чисто, технологично",
      responseHours: 24,
      contactEmail: "hello@garpium.ru",
      contactPhone: "+7 (900) 000-00-00",
      contactTelegram: "@garpium",
      contactWhatsapp: "+79000000000",
      contactAddress: "Россия, удалённо",
      socialLinks: {
        telegram: "https://t.me/garpium",
        whatsapp: "https://wa.me/79000000000",
      },
      stats: [
        { value: "120+", label: "Проектов" },
        { value: "8", label: "Лет опыта" },
        { value: "24ч", label: "Ответ на заявку" },
        { value: "95+", label: "Lighthouse SEO" },
      ],
      faq: [
        {
          id: "faq-1",
          question: "Сколько длится разработка?",
          answer:
            "Срок зависит от типа проекта: лендинг - от 2 недель, корпоративный сайт - от 4–6 недель, магазин и веб-приложения - от 8 недель.",
        },
        {
          id: "faq-2",
          question: "Можно ли управлять контентом без разработчика?",
          answer:
            "Да. Мы подключаем фирменную CMS: страницы, услуги, кейсы, блог, SEO-поля и заявки.",
        },
        {
          id: "faq-3",
          question: "Делаете ли SEO?",
          answer:
            "Базовая SEO-подготовка входит в проект: мета-теги, sitemap, robots, скорость и семантическая разметка.",
        },
        {
          id: "faq-4",
          question: "Какие технологии используете?",
          answer:
            "Next.js, TypeScript, PostgreSQL, Prisma, Tailwind - стек выбран под скорость, SEO и масштабирование.",
        },
        {
          id: "faq-5",
          question: "Есть ли поддержка после запуска?",
          answer:
            "Да, предлагаем пакеты сопровождения: обновления, мониторинг, доработки и аналитика.",
        },
        {
          id: "faq-6",
          question: "Как начать проект?",
          answer:
            "Оставьте заявку или напишите в Telegram - обсудим задачу и подготовим оценку.",
        },
      ],
      menuLinks: [
        { href: "/services", label: "Услуги" },
        { href: "/cases", label: "Кейсы" },
        { href: "/blog", label: "Блог" },
        { href: "/news", label: "Новости" },
        { href: "/contacts", label: "Контакты" },
      ],
    },
  });

  console.log("Seed completed.");
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
