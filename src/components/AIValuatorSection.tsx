import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gavel,
  Rocket,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type { CategoryId, ConditionGrade, Currency, Lang, Lot } from '../types';
import { CATEGORY_LABELS, formatMoney, GRADE_META, UI_TEXT } from '../data/i18n';
import { CITY_ROUTES } from '../data/marketplaceData';

interface AIValuatorSectionProps {
  lang: Lang;
  currency: Currency;
  onPublishLot: (lot: Lot) => void;
}

const GRADE_MULTIPLIER: Record<ConditionGrade, number> = {
  A: 0.38,
  MIX: 0.30,
  B: 0.25,
  C: 0.14,
};

const CAT_IMAGE: Record<CategoryId, string> = {
  appliances: './images/lot-appliances.jpg',
  electronics: './images/lot-electronics.jpg',
  tools: './images/lot-tools.jpg',
  apparel: './images/lot-apparel.jpg',
  furniture: './images/lot-furniture.jpg',
  beauty: './images/lot-beauty.jpg',
  kids: './images/lot-kids.jpg',
  office: './images/lot-office.jpg',
};

export const AIValuatorSection: React.FC<AIValuatorSectionProps> = ({
  lang,
  currency,
  onPublishLot,
}) => {
  const t = UI_TEXT[lang];
  const [category, setCategory] = useState<CategoryId>('appliances');
  const [title, setTitle] = useState(
    lang === 'ru'
      ? 'Возвраты и остатки мелкой бытовой техники Wildberries FBO'
      : 'Wildberries FBO Small Appliances Overstock & Returns'
  );
  const [brand, setBrand] = useState('Xiaomi, Kitfort, Philips');
  const [qty, setQty] = useState<number>(120);
  const [unitRrpRub, setUnitRrpRub] = useState<number>(7900);
  const [cityId, setCityId] = useState<string>('moscow');
  const [grade, setGrade] = useState<ConditionGrade>('MIX');
  const [hasDocs, setHasDocs] = useState(true);
  const [hasMarking, setHasMarking] = useState(false);

  const valuation = useMemo(() => {
    const totalRrp = Math.max(10000, qty * unitRrpRub);
    const docsBonus = hasDocs ? 1.08 : 0.94;
    const markingBonus = hasMarking ? 1.05 : 1.0;
    const baseRate = GRADE_MULTIPLIER[grade] * docsBonus * markingBonus;

    const instantBuyoutRub = Math.round(totalRrp * baseRate * 0.72);
    const auctionReserveRub = Math.round(totalRrp * baseRate * 0.95);
    const auctionHighRub = Math.round(totalRrp * baseRate * 1.18);
    const directWholesaleRub = Math.round(totalRrp * baseRate * 1.24);
    const storageSaved90d = Math.round(qty * 290);
    const matchedBuyers =
      category === 'appliances' || category === 'electronics'
        ? 418
        : category === 'apparel'
        ? 365
        : 242;

    return {
      totalRrp,
      instantBuyoutRub,
      auctionReserveRub,
      auctionHighRub,
      directWholesaleRub,
      storageSaved90d,
      matchedBuyers,
    };
  }, [qty, unitRrpRub, grade, hasDocs, hasMarking, category]);

  const loadPreset = () => {
    setCategory('electronics');
    setTitle(
      lang === 'ru'
        ? 'Сток беспроводных наушников и умных часов Ozon FBO (Grade A)'
        : 'Ozon FBO Wireless Audio & Smartwatches Surplus (Grade A)'
    );
    setBrand('Xiaomi, JBL, Huawei');
    setQty(160);
    setUnitRrpRub(6500);
    setGrade('A');
    setHasDocs(true);
    setHasMarking(false);
    setCityId('moscow');
  };

  const handlePublish = () => {
    const cityObj = CITY_ROUTES.find((c) => c.id === cityId) ?? CITY_ROUTES[0];
    const cleanTitle =
      title.trim() ||
      (lang === 'ru'
        ? `Оптовая партия: ${CATEGORY_LABELS[category].ru}`
        : `Wholesale Batch: ${CATEGORY_LABELS[category].en}`);
    const lotCode = `CL-${Math.floor(8700 + Math.random() * 1200)}`;
    const unitWholesale = Math.max(100, Math.round(valuation.auctionReserveRub / Math.max(1, qty)));
    const newLot: Lot = {
      id: `lot-user-${Date.now()}`,
      lotCode,
      title: { ru: cleanTitle, en: cleanTitle },
      subtitle: {
        ru: `Опубликовано через AI-оценщик ClearLot · ${qty} ед. · Бренды: ${brand || 'Mix'}`,
        en: `Published via ClearLot AI Valuator · ${qty} units · Brands: ${brand || 'Mix'}`,
      },
      description: {
        ru: `Свежая оптовая партия в категории «${CATEGORY_LABELS[category].ru}» (${brand || 'ассортимент брендов'}). Прошла экспресс-оценку ликвидности AI ClearLot. Оплата защищена номинальным эскроу-счётом с возможностью заказать независимую видео-инспекцию перед отгрузкой.`,
        en: `Fresh wholesale batch in ${CATEGORY_LABELS[category].en} (${brand || 'assorted brands'}). Pre-scored by ClearLot AI Liquidity Engine. Protected by nominee bank escrow with optional warehouse video audit before dispatch.`,
      },
      category,
      originReason: {
        ru: 'Прямая ликвидация со склада продавца',
        en: 'Direct Warehouse Stock Liquidation',
      },
      cityId: cityObj.id,
      city: cityObj.name,
      conditionGrade: grade,
      saleMode: 'partial',
      priceRub: valuation.directWholesaleRub,
      rrpRub: valuation.totalRrp,
      qtyUnits: Math.max(1, qty),
      qtyTolerancePct: 2,
      minPartialUnits: Math.max(10, Math.round(qty * 0.25)),
      pallets: Math.max(1, Math.ceil(qty / 60)),
      weightKg: Math.max(40, Math.round(qty * 2.4)),
      dimensionsCm: `${Math.max(1, Math.ceil(qty / 60))} × 120×80×150 см (Euro)`,
      hasChestnyZnak: hasMarking,
      hasCertificates: hasDocs,
      hasVideoInspection: false,
      escrowProtected: true,
      instantBuyoutEligible: true,
      isNew: true,
      image: CAT_IMAGE[category],
      views: 1,
      favorites: 0,
      seller: {
        id: 'sel-user',
        company: { ru: 'Ваш верифицированный склад (KYC)', en: 'Your Verified Warehouse (KYC)' },
        inn: '7701984321',
        city: cityObj.name,
        verifiedKyc: true,
        dealsCompleted: 1,
        avgDispatchHours: 24,
        rating: 5.0,
        disputeRatePct: 0.0,
        memberSince: '2026',
        entityType: 'company',
      },
      manifest: [
        {
          sku: `${lotCode}-01`,
          name: {
            ru: `${brand || 'Ассортимент'} — основная позиция партии (60%)`,
            en: `${brand || 'Assorted'} — Primary Batch Line (60%)`,
          },
          brand: brand.split(',')[0]?.trim() || 'Mix',
          qty: Math.max(1, Math.round(qty * 0.6)),
          grade,
          rrpRub: unitRrpRub,
          unitWholesaleRub: unitWholesale,
          estResaleRub: Math.round(unitRrpRub * 0.66),
          hasMarking,
        },
        {
          sku: `${lotCode}-02`,
          name: {
            ru: `${brand || 'Ассортимент'} — дополнительная позиция партии (40%)`,
            en: `${brand || 'Assorted'} — Secondary Batch Line (40%)`,
          },
          brand: brand.split(',')[1]?.trim() || brand.split(',')[0]?.trim() || 'Mix',
          qty: Math.max(1, qty - Math.round(qty * 0.6)),
          grade,
          rrpRub: Math.round(unitRrpRub * 0.92),
          unitWholesaleRub: Math.round(unitWholesale * 0.95),
          estResaleRub: Math.round(unitRrpRub * 0.61),
          hasMarking,
        },
      ],
    };
    onPublishLot(newLot);
  };

  return (
    <section>
      <div className="section-head">
        <div>
          <h2 className="section-title">{t.valHeading}</h2>
          <p className="section-sub">{t.valSubheading}</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={loadPreset}>
          <Sparkles size={15} />
          <span>{t.valPresetBtn}</span>
        </button>
      </div>

      <div className="valuator-grid">
        {/* Input Form */}
        <div className="panel-card">
          <h3 style={{ margin: '0 0 18px', fontSize: '17px' }}>{t.valStep1}</h3>

          <div className="field">
            <label htmlFor="val-title">{t.valTitle}</label>
            <input
              id="val-title"
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="val-cat">{t.valCat}</label>
              <select
                id="val-cat"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
              >
                {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c][lang]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="val-brand">{t.valBrand}</label>
              <input
                id="val-brand"
                type="text"
                className="form-input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="val-qty">{t.valQty}</label>
              <input
                id="val-qty"
                type="number"
                min={5}
                max={50000}
                className="form-input mono"
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="field">
              <label htmlFor="val-rrp">{t.valRrp}</label>
              <input
                id="val-rrp"
                type="number"
                min={100}
                className="form-input mono"
                value={unitRrpRub}
                onChange={(e) => setUnitRrpRub(Math.max(100, Number(e.target.value)))}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="val-grade">{t.valGrade}</label>
              <select
                id="val-grade"
                className="form-select"
                value={grade}
                onChange={(e) => setGrade(e.target.value as ConditionGrade)}
              >
                {(['A', 'MIX', 'B', 'C'] as ConditionGrade[]).map((g) => (
                  <option key={g} value={g}>
                    {lang === 'ru' ? GRADE_META[g].labelRu : GRADE_META[g].labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="val-city">{t.valCity}</label>
              <select
                id="val-city"
                className="form-select"
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
              >
                {CITY_ROUTES.filter((c) => !c.isCrossBorder).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', marginTop: '6px' }}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={hasDocs}
                onChange={(e) => setHasDocs(e.target.checked)}
              />
              <span>{t.filterCerts}</span>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={hasMarking}
                onChange={(e) => setHasMarking(e.target.checked)}
              />
              <span>{t.filterMarking}</span>
            </label>
          </div>
        </div>

        {/* AI Output Panel */}
        <div className="panel-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '17px' }}>{t.valStep2}</h3>
            <span className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
              {t.rrpLabel}: {formatMoney(valuation.totalRrp, currency, lang)}
            </span>
          </div>

          <div className="valuation-option instant">
            <div className="val-row">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--emerald-yield)' }}>
                <Zap size={16} /> {t.valInstantTitle}
              </strong>
              <span className="val-amount" style={{ color: 'var(--emerald-yield)' }}>
                {formatMoney(valuation.instantBuyoutRub, currency, lang)}
              </span>
            </div>
            <div className="val-sub">{t.valInstantSub}</div>
          </div>

          <div className="valuation-option auction">
            <div className="val-row">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--signal-cobalt)' }}>
                <Gavel size={16} /> {t.valAuctionTitle}
              </strong>
              <span className="val-amount" style={{ color: 'var(--signal-cobalt)' }}>
                {formatMoney(valuation.auctionReserveRub, currency, lang)} –{' '}
                {formatMoney(valuation.auctionHighRub, currency, lang)}
              </span>
            </div>
            <div className="val-sub">{t.valAuctionSub}</div>
          </div>

          <div className="valuation-option">
            <div className="val-row">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={16} /> {t.valFixedTitle}
              </strong>
              <span className="val-amount">
                {formatMoney(valuation.directWholesaleRub, currency, lang)}
              </span>
            </div>
            <div className="val-sub">{t.valFixedSub}</div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px',
              margin: '16px 0 18px',
            }}
          >
            <div className="kpi-cell" style={{ flexDirection: 'column', gap: '2px' }}>
              <span className="kpi-label">{t.valMatchedBuyers}</span>
              <span className="kpi-value" style={{ color: 'var(--signal-cobalt)' }}>
                {valuation.matchedBuyers}
              </span>
            </div>
            <div className="kpi-cell" style={{ flexDirection: 'column', gap: '2px' }}>
              <span className="kpi-label">{t.valStorageSaved}</span>
              <span className="kpi-value" style={{ color: 'var(--emerald-yield)' }}>
                {formatMoney(valuation.storageSaved90d, currency, lang)}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-full"
            onClick={handlePublish}
          >
            <Rocket size={17} />
            <span>{t.valPublishBtn}</span>
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '10px',
              fontSize: '12px',
              color: 'var(--ink-muted)',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={13} color="var(--emerald-yield)" />
            <span>
              {lang === 'ru'
                ? 'Лот сразу появится в каталоге ClearLot с интерактивным манифестом'
                : 'Your lot immediately appears live in the ClearLot catalog with an interactive manifest'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
