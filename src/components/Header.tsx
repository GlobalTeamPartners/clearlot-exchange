import React from 'react';
import {
  Briefcase,
  Calculator,
  FileSpreadsheet,
  Gavel,
  Layers,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import type { ActiveTab, Currency, Lang } from '../types';
import { formatMoney, UI_TEXT } from '../data/i18n';

interface HeaderProps {
  lang: Lang;
  setLang: (l: Lang) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  activeTab: ActiveTab;
  setActiveTab: (t: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  totalLots: number;
  liveAuctionsCount: number;
  rfqsCount: number;
  dealsCount: number;
  watchlistCount: number;
  onOpenDrawer: () => void;
  onQuickList: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  setLang,
  currency,
  setCurrency,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  totalLots,
  liveAuctionsCount,
  rfqsCount,
  dealsCount,
  watchlistCount,
  onOpenDrawer,
  onQuickList,
}) => {
  const t = UI_TEXT[lang];

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-bar-inner">
          <div className="utility-status">
            <span className="utility-pill">
              <span className="live-dot" />
              {lang === 'ru'
                ? `Банковский эскроу активен · Защита сделок до ${formatMoney(50_000_000, currency, lang, true)}`
                : `Bank-Grade Escrow Active · Deals protected up to ${formatMoney(50_000_000, currency, lang, true)}`}
            </span>
            <span className="utility-pill hide-mobile">
              <ShieldCheck size={14} color="#34D399" />
              {t.utilityZeroFee}
            </span>
          </div>

          <div className="utility-controls">
            <a
              href="./hub.html"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '6px',
                background: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                color: '#6EE7B7',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {lang === 'ru' ? 'Инвест-Хаб & План' : 'Investor Hub'}
            </a>
            <div className="segmented-dark" role="group" aria-label="Currency">
              {(['RUB', 'USD', 'EUR'] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  className={currency === cur ? 'active' : ''}
                  onClick={() => setCurrency(cur)}
                >
                  {cur === 'RUB' ? '₽ RUB' : cur === 'USD' ? '$ USD' : '€ EUR'}
                </button>
              ))}
            </div>
            <div className="segmented-dark" role="group" aria-label="Language">
              <button
                type="button"
                className={lang === 'ru' ? 'active' : ''}
                onClick={() => setLang('ru')}
              >
                RU
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      <header className="main-header">
        <div className="container">
          <div className="header-row">
            <button
              type="button"
              className="brand-lockup"
              onClick={() => setActiveTab('marketplace')}
            >
              <span className="brand-mark">
                <Layers size={19} strokeWidth={2.3} />
              </span>
              <span>
                <span className="brand-name">ClearLot</span>
                <span className="brand-sub">
                  {lang === 'ru' ? 'B2B Биржа Ликвидации' : 'B2B Liquidation Exchange'}
                </span>
              </span>
            </button>

            <div className="header-search">
              <Search size={16} className="header-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'marketplace' && activeTab !== 'auctions') {
                    setActiveTab('marketplace');
                  }
                }}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="header-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onOpenDrawer}
              >
                <Briefcase size={15} />
                <span>{t.dealsButton}</span>
                {(dealsCount + watchlistCount > 0) && (
                  <span className="nav-badge">
                    {dealsCount + watchlistCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onQuickList}
              >
                <Plus size={15} />
                <span>{t.listLotCta}</span>
              </button>
            </div>
          </div>
        </div>

        <nav className="nav-strip" aria-label="Main navigation">
          <div className="container">
            <div className="nav-tabs">
              <button
                type="button"
                className={`nav-tab ${activeTab === 'marketplace' ? 'active' : ''}`}
                onClick={() => setActiveTab('marketplace')}
              >
                <Store size={15} />
                <span>{t.navMarketplace}</span>
                <span className="nav-badge">{totalLots}</span>
              </button>

              <button
                type="button"
                className={`nav-tab ${activeTab === 'auctions' ? 'active' : ''}`}
                onClick={() => setActiveTab('auctions')}
              >
                <Gavel size={15} />
                <span>{t.navAuctions}</span>
                <span className="nav-badge live">{liveAuctionsCount}</span>
              </button>

              <button
                type="button"
                className={`nav-tab ${activeTab === 'rfqs' ? 'active' : ''}`}
                onClick={() => setActiveTab('rfqs')}
              >
                <FileSpreadsheet size={15} />
                <span>{t.navRfqs}</span>
                <span className="nav-badge">{rfqsCount}</span>
              </button>

              <button
                type="button"
                className={`nav-tab ${activeTab === 'valuator' ? 'active' : ''}`}
                onClick={() => setActiveTab('valuator')}
              >
                <Calculator size={15} />
                <span>{t.navValuator}</span>
              </button>

              <button
                type="button"
                className={`nav-tab ${activeTab === 'pricing' ? 'active' : ''}`}
                onClick={() => setActiveTab('pricing')}
              >
                <Scale size={15} />
                <span>{t.navPricing}</span>
              </button>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
};
