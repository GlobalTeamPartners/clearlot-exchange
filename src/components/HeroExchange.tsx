import React from 'react';
import {
  Camera,
  Clock,
  Gavel,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { Currency, Lang, Lot } from '../types';
import { formatCountdown, formatMoney, UI_TEXT } from '../data/i18n';

interface HeroExchangeProps {
  lang: Lang;
  currency: Currency;
  featuredLot: Lot;
  secondsElapsed: number;
  totalLots: number;
  onBrowseLots: () => void;
  onOpenValuator: () => void;
  onInspectFeatured: (lot: Lot) => void;
  onQuickBidFeatured: (lot: Lot) => void;
}

export const HeroExchange: React.FC<HeroExchangeProps> = ({
  lang,
  currency,
  featuredLot,
  secondsElapsed,
  totalLots,
  onBrowseLots,
  onOpenValuator,
  onInspectFeatured,
  onQuickBidFeatured,
}) => {
  const t = UI_TEXT[lang];
  const remainingSec = Math.max(
    60,
    (featuredLot.auctionEndsInSec ?? 7200) - secondsElapsed
  );
  const discountPct = Math.round(
    (1 - featuredLot.priceRub / featuredLot.rrpRub) * 100
  );
  const estResaleGross = featuredLot.manifest.reduce(
    (acc, item) => acc + item.estResaleRub * item.qty,
    0
  );
  const estNetMarginPct = Math.round(
    ((estResaleGross * 0.78 - featuredLot.priceRub) / featuredLot.priceRub) * 100
  );
  const nextBidRub = featuredLot.priceRub + (featuredLot.bidStepRub ?? 10000);

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-tag">
              <ShieldCheck size={15} />
              {t.heroBadge}
            </span>
            <h1 className="hero-title">{t.heroTitle}</h1>
            <p className="hero-subtitle">{t.heroSubtitle}</p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={onBrowseLots}
              >
                {t.heroPrimaryCta}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={onOpenValuator}
              >
                {t.heroSecondaryCta}
              </button>
            </div>

            <div className="hero-trust-grid">
              <div className="trust-item">
                <ShieldCheck size={18} className="trust-icon" />
                <div>
                  <div className="trust-title">{t.heroTrust1Title}</div>
                  <div className="trust-sub">{t.heroTrust1Sub}</div>
                </div>
              </div>
              <div className="trust-item">
                <Camera size={18} className="trust-icon" />
                <div>
                  <div className="trust-title">{t.heroTrust2Title}</div>
                  <div className="trust-sub">{t.heroTrust2Sub}</div>
                </div>
              </div>
              <div className="trust-item">
                <TrendingUp size={18} className="trust-icon" />
                <div>
                  <div className="trust-title">{t.heroTrust3Title}</div>
                  <div className="trust-sub">{t.heroTrust3Sub}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Live Functional Auction Terminal */}
          <div className="auction-terminal">
            <div className="terminal-top">
              <span className="terminal-live-pill">
                <span className="live-dot" />
                {t.heroAuctionLive} · #{featuredLot.lotCode}
              </span>
              <span className="terminal-timer">
                <Clock size={14} />
                {formatCountdown(remainingSec)}
              </span>
            </div>

            <div className="terminal-body">
              <div className="terminal-media-row">
                <img
                  src={featuredLot.image}
                  alt={featuredLot.title[lang]}
                  className="terminal-thumb"
                />
                <div>
                  <h2 className="terminal-lot-title">{featuredLot.title[lang]}</h2>
                  <div className="terminal-meta-chips">
                    <span>{featuredLot.qtyUnits} {t.unitsShort}</span>
                    <span>•</span>
                    <span>{featuredLot.pallets} {t.palletsShort}</span>
                    <span>•</span>
                    <span>{featuredLot.city[lang]}</span>
                  </div>
                </div>
              </div>

              <div className="terminal-stats">
                <div className="terminal-stat-box">
                  <div className="terminal-stat-label">{t.heroCurrentBid}</div>
                  <div className="terminal-stat-val">
                    {formatMoney(featuredLot.priceRub, currency, lang)}
                  </div>
                  <div className="terminal-stat-sub">
                    -{discountPct}% {t.rrpLabel} · {featuredLot.bidCount ?? 1} {t.heroBidsCount}
                  </div>
                </div>

                <div className="terminal-stat-box">
                  <div className="terminal-stat-label">{t.heroEstRoi}</div>
                  <div className="terminal-stat-val emerald">+{estNetMarginPct}%</div>
                  <div className="terminal-stat-sub">
                    {featuredLot.seller.company[lang]} ({featuredLot.seller.rating}★)
                  </div>
                </div>
              </div>

              <div className="terminal-actions">
                <button
                  type="button"
                  className="btn btn-terminal-bid"
                  onClick={() => onQuickBidFeatured(featuredLot)}
                >
                  <Gavel size={15} />
                  <span>
                    {t.heroBidNow} ({formatMoney(nextBidRub, currency, lang)})
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-terminal-inspect"
                  onClick={() => onInspectFeatured(featuredLot)}
                >
                  {t.heroOpenDealRoom}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="kpi-ribbon">
          <div className="kpi-cell">
            <span className="kpi-label">{t.metricGmv}</span>
            <span className="kpi-value">{totalLots}</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">{t.metricAvgDiscount}</span>
            <span className="kpi-value" style={{ color: 'var(--emerald-yield)' }}>
              -71%
            </span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">{t.metricDispatch}</span>
            <span className="kpi-value">{lang === 'ru' ? '22 ч' : '22 h'}</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">{t.metricDispute}</span>
            <span className="kpi-value">0.4%</span>
          </div>
        </div>
      </div>
    </section>
  );
};
