# ClearLot Exchange × Global Team Partners — B2B Liquidation & Overstock Platform

[![Live Prototype](https://img.shields.io/badge/Live_Prototype-ClearLot_Exchange-1D4ED8?style=for-the-badge&logo=github)](https://globalteampartners.github.io/clearlot-exchange/)
[![Investor Hub](https://img.shields.io/badge/Investor_%26_Partner_Hub-Interactive-047857?style=for-the-badge&logo=googleanalytics)](https://globalteampartners.github.io/clearlot-exchange/hub.html)
[![Bilingual](https://img.shields.io/badge/Localization-100%25_RU_%2F_EN-0B192C?style=for-the-badge)](https://globalteampartners.github.io/clearlot-exchange/)

**ClearLot Exchange** — B2B-биржа ликвидации складских остатков, возвратов маркетплейсов (Wildberries / Ozon) и корпоративного неликвида нового поколения с банковским эскроу, живыми аукционами, интерактивными SKU-манифестами и 8-потоковой моделью монетизации.

---

## Быстрые ссылки на онлайн-версию (GitHub Pages)

- 🚀 **Интерактивный рабочий прототип платформы ClearLot Exchange:**  
  https://globalteampartners.github.io/clearlot-exchange/
- 💼 **Инвестиционный и Партнёрский Хаб (План инвестиций, 14 модулей, Маркетинг, Калькулятор ROI и LOI):**  
  https://globalteampartners.github.io/clearlot-exchange/hub.html

---

## Документация проекта

1. **[INVESTOR_AND_GROWTH_MASTER_PLAN.md](./INVESTOR_AND_GROWTH_MASTER_PLAN.md)** — Полный план действий по привлечению инвестиций (Pre-Seed, Товарный Пул 48ч, Seed + Гранты, 12-недельная дорожная карта, карта инвесторов) + полный план маркетинга и продвижения (Supply/Demand Engine, Фулфилменты, TMA, SEO, бюджеты и KPI).
2. **[FULL_PLATFORM_ARCHITECTURE.md](./FULL_PLATFORM_ARCHITECTURE.md)** — Подробная спецификация всех **14 функциональных модулей** продакшн-платформы, стек технологий, архитектура Эскроу API и требования 152-ФЗ/115-ФЗ.
3. **[MONETIZATION_STRATEGY.md](./MONETIZATION_STRATEGY.md)** — Живой аудит конкурента (`dopdox.ru/en`), 8 потоков монетизации (Blended Take-Rate `5.8%–7.2%`), защита от обхода площадки и 3-летняя финансовая модель P&L.

---

## Ключевые отличия от DopDox

| Параметр | DopDox (`dopdox.ru`) | ClearLot Exchange |
|---|---|---|
| **Вход для продавца** | Платная подписка от `99 ₽/мес` (лимит `50k ₽`, 1 SKU, 3 отклика) | **`0 ₽/мес`** (до 5 лотов, безлимит SKU и откликов; комиссия только с закрытой сделки) |
| **Эскроу и гарантии** | Противоречие между футером и офертой (полный отказ от ответственности) | Настоящий номинальный банковский эскроу + независимая видео-инспекция паллет |
| **Прозрачность продавца** | Профиль, ИНН и рейтинг скрыты | Открытый KYC-профиль: ИНН, закрытые сделки, SLA отгрузки, рейтинг, % споров |
| **Сделки и аналитика** | Статичные объявления + сырой `.xlsx` | Живые аукционы, дробление лотов частями, интерактивный манифест + AI-калькулятор прибыли WB/Ozon + калькулятор доставки |
| **Локализация и СНГ** | `/en` переведён на ~10%, только `₽`, ошибки роутов | 100% нативный `RU / EN`, мультивалютность (`₽ / $ / €`), коридоры ЕАЭС |

---

## Локальный запуск

```bash
npm install
npm run dev
```

Сборка продакшн-бандла (включая `hub.html`):

```bash
npm run build
npm run preview
```
