import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type { Currency, Lang } from '../types';
import { formatMoney, UI_TEXT } from '../data/i18n';
import { COMPARISON_ROWS, PRICING_TIERS } from '../data/marketplaceData';

interface PricingComparisonSectionProps {
  lang: Lang;
  currency: Currency;
  onStartSelling: () => void;
}

export const PricingComparisonSection: React.FC<PricingComparisonSectionProps> = ({
  lang,
  currency,
  onStartSelling,
}) => {
  const t = UI_TEXT[lang];
  const [yearly, setYearly] = useState(false);

  // Interactive Platform Monetization Simulator (for founders / partners)
  const [monthlyGmvMln, setMonthlyGmvMln] = useState(45);
  const [proSellers, setProSellers] = useState(140);
  const [inspectionsPerMo, setInspectionsPerMo] = useState(95);

  const revenueSim = useMemo(() => {
    const gmvRub = monthlyGmvMln * 1_000_000;
    const escrowTakeRub = Math.round(gmvRub * 0.028); // blended 2.8% escrow success fee
    const saasRub = proSellers * 2990 + Math.round(proSellers * 0.12) * 14900;
    const inspectionRub = inspectionsPerMo * 4900;
    const logisticsMarginRub = Math.round(gmvRub * 0.011); // freight partner rebate/margin
    const factoringSpreadRub = Math.round(gmvRub * 0.18 * 0.022); // 18% deals use B2B Net-30 factoring
    const buyoutSpreadRub = Math.round(gmvRub * 0.08 * 0.12); // 8% GMV via 48h Instant Buyout flip margin
    const totalMonthlyRub =
      escrowTakeRub +
      saasRub +
      inspectionRub +
      logisticsMarginRub +
      factoringSpreadRub +
      buyoutSpreadRub;
    const annualRunRateRub = totalMonthlyRub * 12;
    const blendedTakeRatePct = ((totalMonthlyRub / gmvRub) * 100).toFixed(1);
    return {
      escrowTakeRub,
      saasRub,
      inspectionRub,
      logisticsMarginRub,
      factoringSpreadRub,
      buyoutSpreadRub,
      totalMonthlyRub,
      annualRunRateRub,
      blendedTakeRatePct,
    };
  }, [monthlyGmvMln, proSellers, inspectionsPerMo]);

  return (
    <section>
      <div className="section-head">
        <div>
          <h2 className="section-title">{t.pricingHeading}</h2>
          <p className="section-sub">{t.pricingSubheading}</p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--surface-white)',
            border: '1px solid var(--border-strong)',
            borderRadius: '8px',
            padding: '3px',
          }}
        >
          <button
            type="button"
            className={`pill-toggle ${!yearly ? 'active' : ''}`}
            style={{ border: 'none' }}
            onClick={() => setYearly(false)}
          >
            {t.billingMonthly}
          </button>
          <button
            type="button"
            className={`pill-toggle ${yearly ? 'active' : ''}`}
            style={{ border: 'none' }}
            onClick={() => setYearly(true)}
          >
            {t.billingYearly}
          </button>
        </div>
      </div>

      {/* Pricing Tiers */}
      <div className="pricing-grid">
        {PRICING_TIERS.map((tier) => {
          const displayRub = yearly
            ? Math.round(tier.yearlyRub / 12)
            : tier.monthlyRub;
          return (
            <div
              key={tier.id}
              className={`pricing-card ${tier.highlighted ? 'highlighted' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>
                  {tier.name[lang]}
                </h3>
                <span
                  className={`grade-tag ${
                    tier.highlighted ? 'grade-b' : tier.id === 'starter' ? 'grade-a' : 'grade-mix'
                  }`}
                >
                  {tier.badge[lang]}
                </span>
              </div>

              <div className="pricing-price">
                {displayRub === 0
                  ? lang === 'ru'
                    ? '0 ₽'
                    : '$0'
                  : formatMoney(displayRub, currency, lang)}
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink-muted)' }}>
                  /{lang === 'ru' ? 'мес' : 'mo'}
                </span>
              </div>

              <div
                style={{
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: 'var(--emerald-yield)',
                  marginBottom: '8px',
                }}
              >
                <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                {lang === 'ru'
                  ? `Эскроу-комиссия с закрытой сделки: ${tier.escrowFeePct}`
                  : `Success-only Escrow fee: ${tier.escrowFeePct}`}
              </div>

              <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                {tier.desc[lang]}
              </p>

              <ul className="pricing-list">
                {tier.features[lang].map((feat, i) => (
                  <li key={i}>
                    <Check size={16} color="var(--emerald-yield)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`btn btn-full ${tier.highlighted ? 'btn-primary' : 'btn-outline'}`}
                onClick={onStartSelling}
              >
                {tier.id === 'starter'
                  ? lang === 'ru'
                    ? 'Разместить первый лот за 0 ₽'
                    : 'List Your First Lot Free'
                  : lang === 'ru'
                  ? 'Выбрать тариф и оценить склад'
                  : 'Select Plan & Value Stock'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Honest Comparison Table: DopDox vs ClearLot */}
      <div style={{ marginBottom: '36px' }}>
        <h3 style={{ margin: '0 0 14px', fontSize: '21px', fontWeight: 800 }}>
          {t.compareTitle}
        </h3>
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Критерий' : 'Dimension'}</th>
                <th>DopDox (dopdox.ru)</th>
                <th className="col-clearlot">ClearLot Exchange</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td className="col-feature">{row.feature[lang]}</td>
                  <td className="col-dopdox">
                    <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: '6px' }}>
                      <XCircle size={15} color="#DC2626" style={{ flexShrink: 0, marginTop: '3px' }} />
                      <span>{row.dopdox[lang]}</span>
                    </span>
                  </td>
                  <td className="col-clearlot">
                    <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: '6px' }}>
                      <CheckCircle2 size={15} color="var(--emerald-yield)" style={{ flexShrink: 0, marginTop: '3px' }} />
                      <span>{row.clearlot[lang]}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Monetization & Platform Unit Economics Simulator */}
      <div
        className="panel-card"
        style={{ background: 'var(--ink-navy)', color: '#F8FAFC', border: '1px solid #1E293B' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <div>
            <span
              className="badge"
              style={{ background: 'rgba(52, 211, 153, 0.16)', color: '#34D399', marginBottom: '8px' }}
            >
              <TrendingUp size={13} />{' '}
              {lang === 'ru'
                ? 'Симулятор монетизации проекта ClearLot (6 потоков выручки)'
                : 'ClearLot Multi-Stream Revenue Simulator (6 Revenue Engines)'}
            </span>
            <h3 style={{ margin: 0, fontSize: '21px', color: '#FFFFFF' }}>
              {lang === 'ru'
                ? 'Как платформа зарабатывает без жёсткой абонентской платы за вход'
                : 'How the Exchange Monetizes While Keeping Entry Free for Sellers'}
            </h3>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: '#94A3B8' }}>
              {lang === 'ru' ? 'Годовая выручка (ARR / Run-rate)' : 'Projected Annual Revenue (Run-Rate)'}
            </div>
            <div className="mono" style={{ fontSize: '28px', fontWeight: 600, color: '#34D399' }}>
              {formatMoney(revenueSim.annualRunRateRub, currency, lang)}
            </div>
            <div style={{ fontSize: '12px', color: '#CBD5E1' }}>
              {lang === 'ru' ? 'Эффективный Take-Rate:' : 'Blended Take-Rate:'}{' '}
              <strong className="mono">{revenueSim.blendedTakeRatePct}%</strong> GMV
            </div>
          </div>
        </div>

        <div className="valuator-grid">
          <div>
            <div className="field">
              <label style={{ color: '#E2E8F0' }}>
                {lang === 'ru' ? 'Месячный оборот сделок (GMV):' : 'Monthly Gross Merchandise Volume (GMV):'}{' '}
                <span className="mono" style={{ color: '#34D399' }}>
                  {formatMoney(monthlyGmvMln * 1_000_000, currency, lang)}
                </span>
              </label>
              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={monthlyGmvMln}
                onChange={(e) => setMonthlyGmvMln(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#34D399' }}
              />
            </div>

            <div className="field">
              <label style={{ color: '#E2E8F0' }}>
                {lang === 'ru' ? 'Активные Pro / Enterprise подписчики:' : 'Active Pro & Enterprise Subscribers:'}{' '}
                <span className="mono" style={{ color: '#93C5FD' }}>{proSellers}</span>
              </label>
              <input
                type="range"
                min={20}
                max={800}
                step={10}
                value={proSellers}
                onChange={(e) => setProSellers(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#60A5FA' }}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label style={{ color: '#E2E8F0' }}>
                {lang === 'ru' ? 'Платные видео-инспекции складов в мес.:' : 'Paid Warehouse Inspections / Month:'}{' '}
                <span className="mono" style={{ color: '#FDE68A' }}>{inspectionsPerMo}</span>
              </label>
              <input
                type="range"
                min={10}
                max={500}
                step={5}
                value={inspectionsPerMo}
                onChange={(e) => setInspectionsPerMo(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#F59E0B' }}
              />
            </div>
          </div>

          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              padding: '16px 18px',
            }}
          >
            {[
              {
                label: lang === 'ru' ? '1. Комиссия Эскроу (ср. 2.8%)' : '1. Escrow Success Fee (2.8% avg)',
                val: revenueSim.escrowTakeRub,
              },
              {
                label: lang === 'ru' ? '2. SaaS подписки Pro + Enterprise API' : '2. Pro & Enterprise SaaS + API',
                val: revenueSim.saasRub,
              },
              {
                label: lang === 'ru' ? '3. Логистика (партнёрский ребейт 1.1%)' : '3. Embedded Freight Margin (1.1%)',
                val: revenueSim.logisticsMarginRub,
              },
              {
                label: lang === 'ru' ? '4. Складские видео-инспекции (4 900 ₽)' : '4. On-Demand Video Inspections',
                val: revenueSim.inspectionRub,
              },
              {
                label: lang === 'ru' ? '5. B2B-факторинг / отсрочка Net-30' : '5. B2B Factoring / Net-30 Spread',
                val: revenueSim.factoringSpreadRub,
              },
              {
                label: lang === 'ru' ? '6. Спред пула Экспресс-выкупа (48 ч)' : '6. 48h Instant Buyout Flip Margin',
                val: revenueSim.buyoutSpreadRub,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="summary-line"
                style={{ color: '#CBD5E1', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '7px' }}
              >
                <span>{item.label}</span>
                <span className="mono" style={{ color: '#FFFFFF', fontWeight: 600 }}>
                  {formatMoney(item.val, currency, lang)}/{lang === 'ru' ? 'мес' : 'mo'}
                </span>
              </div>
            ))}
            <div className="summary-line total" style={{ color: '#FFFFFF', borderTopColor: 'rgba(255,255,255,0.18)' }}>
              <span>{lang === 'ru' ? 'Итого выручка в месяц' : 'Total Monthly Platform Revenue'}</span>
              <span className="mono" style={{ color: '#34D399' }}>
                {formatMoney(revenueSim.totalMonthlyRub, currency, lang)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
