import React, { useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Filter,
  Gavel,
  Heart,
  MapPin,
  Package,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import type {
  CategoryId,
  ConditionGrade,
  Currency,
  Lang,
  Lot,
  SaleMode,
} from '../types';
import {
  CATEGORY_LABELS,
  formatCountdown,
  formatMoney,
  GRADE_META,
  UI_TEXT,
} from '../data/i18n';
import { CITY_ROUTES } from '../data/marketplaceData';

interface CatalogSectionProps {
  lang: Lang;
  currency: Currency;
  lots: Lot[];
  onlyAuctions?: boolean;
  searchQuery: string;
  secondsElapsed: number;
  watchlist: string[];
  onToggleWatchlist: (lotId: string) => void;
  onSelectLot: (lot: Lot) => void;
  onGoToRfqs: () => void;
}

type SortKey = 'discount' | 'ending' | 'priceAsc' | 'priceDesc' | 'roi';

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  lang,
  currency,
  lots,
  onlyAuctions = false,
  searchQuery,
  secondsElapsed,
  watchlist,
  onToggleWatchlist,
  onSelectLot,
  onGoToRfqs,
}) => {
  const t = UI_TEXT[lang];
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [saleMode, setSaleMode] = useState<SaleMode | 'all'>('all');
  const [gradeFilter, setGradeFilter] = useState<ConditionGrade | 'all'>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [maxPriceRub, setMaxPriceRub] = useState<number>(2000000);
  const [minDiscountPct, setMinDiscountPct] = useState<number>(0);
  const [onlyMarking, setOnlyMarking] = useState(false);
  const [onlyVideo, setOnlyVideo] = useState(false);
  const [onlyCerts, setOnlyCerts] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>(onlyAuctions ? 'ending' : 'discount');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const calcEstRoi = (lot: Lot) => {
    const gross = lot.manifest.reduce((s, m) => s + m.estResaleRub * m.qty, 0);
    if (!lot.priceRub) return 0;
    return Math.round(((gross * 0.78 - lot.priceRub) / lot.priceRub) * 100);
  };

  const categoryCounts = useMemo(() => {
    const base = onlyAuctions ? lots.filter((l) => l.saleMode === 'auction') : lots;
    const map: Record<string, number> = { all: base.length };
    (Object.keys(CATEGORY_LABELS) as CategoryId[]).forEach((c) => {
      map[c] = base.filter((l) => l.category === c).length;
    });
    return map;
  }, [lots, onlyAuctions]);

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lots
      .filter((lot) => {
        if (onlyAuctions && lot.saleMode !== 'auction') return false;
        if (selectedCategory !== 'all' && lot.category !== selectedCategory) return false;
        if (!onlyAuctions && saleMode !== 'all' && lot.saleMode !== saleMode) return false;
        if (gradeFilter !== 'all' && lot.conditionGrade !== gradeFilter) return false;
        if (cityFilter !== 'all' && lot.cityId !== cityFilter) return false;
        if (lot.priceRub > maxPriceRub) return false;
        const disc = Math.round((1 - lot.priceRub / lot.rrpRub) * 100);
        if (disc < minDiscountPct) return false;
        if (onlyMarking && !lot.hasChestnyZnak) return false;
        if (onlyVideo && !lot.hasVideoInspection) return false;
        if (onlyCerts && !lot.hasCertificates) return false;
        if (q) {
          const hay = [
            lot.lotCode,
            lot.title.ru,
            lot.title.en,
            lot.city.ru,
            lot.city.en,
            lot.seller.company.ru,
            lot.seller.company.en,
            ...lot.manifest.map((m) => `${m.brand} ${m.sku} ${m.name.ru} ${m.name.en}`),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'discount') {
          const da = 1 - a.priceRub / a.rrpRub;
          const db = 1 - b.priceRub / b.rrpRub;
          return db - da;
        }
        if (sortBy === 'ending') {
          const ea = a.saleMode === 'auction' ? (a.auctionEndsInSec ?? 999999) : 999999;
          const eb = b.saleMode === 'auction' ? (b.auctionEndsInSec ?? 999999) : 999999;
          return ea - eb;
        }
        if (sortBy === 'priceAsc') return a.priceRub - b.priceRub;
        if (sortBy === 'priceDesc') return b.priceRub - a.priceRub;
        return calcEstRoi(b) - calcEstRoi(a);
      });
  }, [
    lots,
    onlyAuctions,
    selectedCategory,
    saleMode,
    gradeFilter,
    cityFilter,
    maxPriceRub,
    minDiscountPct,
    onlyMarking,
    onlyVideo,
    onlyCerts,
    searchQuery,
    sortBy,
  ]);

  const resetAll = () => {
    setSelectedCategory('all');
    setSaleMode('all');
    setGradeFilter('all');
    setCityFilter('all');
    setMaxPriceRub(2000000);
    setMinDiscountPct(0);
    setOnlyMarking(false);
    setOnlyVideo(false);
    setOnlyCerts(false);
  };

  return (
    <section id="catalog-anchor">
      {/* Deduplicated Clean 8-Category Taxonomy Bar */}
      <div className="category-strip" role="tablist" aria-label="Categories">
        <button
          type="button"
          className={`cat-chip ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          <span>{t.allCategories}</span>
          <span className="cat-count">{categoryCounts.all}</span>
        </button>
        {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((catId) => (
          <button
            key={catId}
            type="button"
            className={`cat-chip ${selectedCategory === catId ? 'active' : ''}`}
            onClick={() => setSelectedCategory(catId)}
          >
            <span>{CATEGORY_LABELS[catId][lang]}</span>
            <span className="cat-count">{categoryCounts[catId]}</span>
          </button>
        ))}
      </div>

      <div className="catalog-layout">
        {/* Left Filter Sidebar */}
        <aside className={`filter-panel ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
          <div className="filter-header">
            <h3>
              <Filter size={15} />
              {t.filtersTitle}
            </h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
              {t.resetFilters}
            </button>
          </div>

          {!onlyAuctions && (
            <div className="filter-group">
              <span className="filter-label">{t.filterSaleMode}</span>
              <div className="filter-pills">
                {(
                  [
                    ['all', t.modeAll],
                    ['auction', t.modeAuction],
                    ['partial', t.modePartial],
                    ['fixed', t.modeFixed],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`pill-toggle ${saleMode === val ? 'active' : ''}`}
                    onClick={() => setSaleMode(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="filter-group">
            <span className="filter-label">{t.filterGrade}</span>
            <div className="filter-pills">
              <button
                type="button"
                className={`pill-toggle ${gradeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setGradeFilter('all')}
              >
                {lang === 'ru' ? 'Любой' : 'Any'}
              </button>
              {(['A', 'B', 'C', 'MIX'] as ConditionGrade[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`pill-toggle ${gradeFilter === g ? 'active' : ''}`}
                  onClick={() => setGradeFilter(g)}
                >
                  {g === 'MIX' ? 'MIX' : `Grade ${g}`}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="city-filter">
              {t.filterCity}
            </label>
            <select
              id="city-filter"
              className="form-select"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              <option value="all">{t.allCities}</option>
              {CITY_ROUTES.filter((c) => !c.isCrossBorder).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="max-price-range">
              {t.filterMaxPrice}:{' '}
              <span className="mono">{formatMoney(maxPriceRub, currency, lang)}</span>
            </label>
            <input
              id="max-price-range"
              type="range"
              min={150000}
              max={2000000}
              step={50000}
              value={maxPriceRub}
              onChange={(e) => setMaxPriceRub(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--signal-cobalt)' }}
            />
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="min-disc-range">
              {t.filterMinDiscount}: <span className="mono">{minDiscountPct}%+</span>
            </label>
            <input
              id="min-disc-range"
              type="range"
              min={0}
              max={80}
              step={10}
              value={minDiscountPct}
              onChange={(e) => setMinDiscountPct(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--emerald-yield)' }}
            />
          </div>

          <div className="filter-group">
            <span className="filter-label">{t.filterCompliance}</span>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={onlyVideo}
                onChange={(e) => setOnlyVideo(e.target.checked)}
              />
              <span>{t.filterVideo}</span>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={onlyMarking}
                onChange={(e) => setOnlyMarking(e.target.checked)}
              />
              <span>{t.filterMarking}</span>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={onlyCerts}
                onChange={(e) => setOnlyCerts(e.target.checked)}
              />
              <span>{t.filterCerts}</span>
            </label>
          </div>
        </aside>

        {/* Main Lots Area */}
        <div>
          <div className="catalog-toolbar">
            <div className="catalog-count">
              {t.foundLots}: <strong>{filteredLots.length}</strong>
            </div>
            <div className="toolbar-right">
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-filter-btn"
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={14} />
                {t.filtersTitle}
              </button>
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: '190px', height: '36px' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label={t.sortLabel}
              >
                <option value="discount">{t.sortDiscount}</option>
                <option value="roi">{t.sortRoi}</option>
                <option value="ending">{t.sortEndingSoon}</option>
                <option value="priceAsc">{t.sortPriceAsc}</option>
                <option value="priceDesc">{t.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          {filteredLots.length === 0 ? (
            <div className="panel-card" style={{ textAlign: 'center', padding: '44px 20px' }}>
              <h3 style={{ margin: '0 0 8px' }}>{t.noLotsTitle}</h3>
              <p style={{ color: 'var(--ink-secondary)', margin: '0 auto 18px', maxWidth: '48ch' }}>
                {t.noLotsSub}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline" onClick={resetAll}>
                  {t.resetFilters}
                </button>
                <button type="button" className="btn btn-primary" onClick={onGoToRfqs}>
                  {t.postRfqQuick}
                </button>
              </div>
            </div>
          ) : (
            <div className="lots-grid">
              {filteredLots.map((lot) => {
                const discountPct = Math.round((1 - lot.priceRub / lot.rrpRub) * 100);
                const unitPriceRub = Math.round(lot.priceRub / lot.qtyUnits);
                const estRoi = calcEstRoi(lot);
                const isSaved = watchlist.includes(lot.id);
                const gradeMeta = GRADE_META[lot.conditionGrade];
                const remSec = Math.max(
                  60,
                  (lot.auctionEndsInSec ?? 7200) - secondsElapsed
                );

                return (
                  <article key={lot.id} className="lot-card">
                    <div className="lot-media">
                      <img src={lot.image} alt={lot.title[lang]} loading="lazy" />

                      <div className="lot-badges-top">
                        <span className="badge badge-discount">-{discountPct}%</span>
                        {lot.saleMode === 'auction' && (
                          <span className="badge badge-auction">
                            <Clock size={11} />
                            {formatCountdown(remSec)}
                          </span>
                        )}
                        {lot.saleMode === 'partial' && (
                          <span className="badge badge-partial">
                            {t.partialTag} {lot.minPartialUnits} {t.unitsShort}
                          </span>
                        )}
                        {lot.saleMode === 'fixed' && (
                          <span className="badge badge-fixed">{t.fixedTag}</span>
                        )}
                        {lot.isNew && <span className="badge badge-new">NEW</span>}
                      </div>

                      <button
                        type="button"
                        className={`fav-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => onToggleWatchlist(lot.id)}
                        aria-label={t.watchlist}
                      >
                        <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>

                      <div className="lot-badges-bottom">
                        {lot.escrowProtected && (
                          <span className="trust-micro">
                            <ShieldCheck size={11} color="#34D399" />
                            {t.escrowTag}
                          </span>
                        )}
                        {lot.hasVideoInspection && (
                          <span className="trust-micro">
                            <Camera size={11} color="#93C5FD" />
                            {t.videoTag}
                          </span>
                        )}
                        {lot.hasChestnyZnak && (
                          <span className="trust-micro">
                            <QrCode size={11} color="#FDE68A" />
                            {t.markingTag}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="lot-body">
                      <div className="lot-top-meta">
                        <span className="lot-code">#{lot.lotCode}</span>
                        <span className={`grade-tag ${gradeMeta.colorClass}`}>
                          {lang === 'ru'
                            ? gradeMeta.labelRu.split(' · ')[0]
                            : gradeMeta.labelEn.split(' · ')[0]}
                        </span>
                      </div>

                      <h3 className="lot-title">{lot.title[lang]}</h3>

                      <div className="lot-specs-mini">
                        <span className="lot-spec-item">
                          <Package size={13} color="var(--ink-muted)" />
                          {lot.qtyUnits} {t.unitsShort} ({lot.pallets}{' '}
                          {lang === 'en' && lot.pallets === 1 ? 'pallet' : t.palletsShort})
                        </span>
                        <span className="lot-spec-item">
                          <MapPin size={13} color="var(--ink-muted)" />
                          {lot.city[lang]}
                        </span>
                      </div>

                      {/* Transparent Verified Seller Info (Absent on DopDox!) */}
                      <div className="lot-seller-line">
                        <span className="seller-inline">
                          <Building2 size={13} color="var(--signal-cobalt)" />
                          <span>{lot.seller.company[lang]}</span>
                          {lot.seller.verifiedKyc && (
                            <CheckCircle2 size={13} color="var(--emerald-yield)" />
                          )}
                        </span>
                        <span className="seller-rating-pill">
                          <Star size={12} fill="#F59E0B" color="#F59E0B" />
                          {lot.seller.rating.toFixed(2)}
                        </span>
                      </div>

                      <div className="lot-price-block">
                        <div className="lot-price-row">
                          <span className="lot-price-main">
                            {formatMoney(lot.priceRub, currency, lang)}
                          </span>
                          <span className="lot-rrp-strike">
                            {formatMoney(lot.rrpRub, currency, lang)}
                          </span>
                        </div>
                        <div className="lot-unit-row">
                          <span className="mono">
                            {formatMoney(unitPriceRub, currency, lang)} {t.unitPrice}
                          </span>
                          <span className="roi-pill">ROI ~+{estRoi}%</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-full btn-sm ${
                          lot.saleMode === 'auction' ? 'btn-navy' : 'btn-primary'
                        }`}
                        onClick={() => onSelectLot(lot)}
                      >
                        {lot.saleMode === 'auction' ? (
                          <>
                            <Gavel size={14} />
                            <span>
                              {t.placeBid} ({lot.bidCount ?? 1})
                            </span>
                          </>
                        ) : (
                          <span>{t.inspectLot}</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
