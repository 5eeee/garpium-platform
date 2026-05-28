import { SectionHeader } from "@/components/marketing/section-header";

const ABOUT_SIGNALS = [
  {
    value: "01",
    title: "Стратегия",
    text: "Разбираем продукт, аудиторию и путь клиента до заявки.",
  },
  {
    value: "02",
    title: "Дизайн",
    text: "Собираем интерфейс, который выглядит уверенно и ведёт к действию.",
  },
  {
    value: "03",
    title: "Разработка",
    text: "Делаем быстрый сайт на современной архитектуре с CMS и интеграциями.",
  },
  {
    value: "04",
    title: "Лиды",
    text: "Подключаем формы, аналитику и сценарии обработки обращений.",
  },
] as const;

const ABOUT_HIGHLIGHTS = [
  "Единый процесс: стратегия -> дизайн -> код -> лиды.",
  "Быстрый запуск без перегруженных спецэффектов.",
  "Сразу закладываем CMS, аналитику и SEO-основу.",
] as const;

export function ApproachSection() {
  return (
    <section className="home-section home-section--pair-bottom container-garpium about-section">
      <div className="about-section__grid">
        <SectionHeader
          className="mb-0 lap:mb-0"
          kicker="О нас"
          title="Делаем сайты, которые выглядят сильнее и продают понятнее."
          description="GARPIUM собирает маркетинг, дизайн и разработку в одну систему. Коротко: показываем ценность, запускаем быстрее и ведём клиента к заявке."
        />

        <div className="about-summary" aria-label="Коротко о подходе GARPIUM">
          <ul className="about-summary__list">
            {ABOUT_HIGHLIGHTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="about-visual" aria-label="Как GARPIUM превращает идею в заявки">
          <div className="about-visual__rail" aria-hidden>
            <span className="about-visual__rail-track" />
            <span className="about-visual__rail-glow" />
          </div>

          <div className="about-visual__core">
            <span className="about-visual__eyebrow">GARPIUM</span>
            <strong>идея в систему лидов</strong>
            <p>Сайт, CMS, формы и аналитика работают как единый маршрут клиента.</p>
          </div>

          <ol className="about-flow" aria-hidden>
            {ABOUT_SIGNALS.map((item) => (
              <li key={item.value} className="about-flow__step">
                <span className="about-flow__index">{item.value}</span>
                <span className="about-flow__label">{item.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
