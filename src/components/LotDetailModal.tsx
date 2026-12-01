import React, { useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Gavel,
  MapPin,
  Package,
  QrCode,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import type { Currency, Lang, Lot } from '../types';
import {
  formatCountdown,
  formatMoney,
  GRADE_META,
  UI_TEXT,
} from '../data/i18n';
import { CITY_ROUTES } from '../data/marketplaceData';

interface LotDetailModalProps {
  lot: Lot;
  lang: Lang;
  currency: Currency;
  secondsElapsed: number;
  onClose: () => void;
  onPlaceBid: (lot: Lot, bidAmountRub: number) => void;
  onConfirmEscrow: (payload: {
    lot: Lot;
    units: number;
    subtotalRub: number;
    totalRub: number;
    destinationCity: { ru: string; en: string };
    inspectionAdded: boolean;
  }) => void;
  onSendCounterOffer: (lot: Lot, offerRub: number) => void;
}

type ModalTab = 'overview' | 'manifest' | 'margin' | 'freight';
type ResaleChannel = 'wb' | 'ozon' | 'avito' | 'export';

const CHANNEL_FEES: Record<
  ResaleChannel,
  { commissionPct: number; fulfillmentPct: number; priceFactor: number }
> = {
  wb: { commissionPct: 19, fulfillmentPct: 6.5, priceFactor: 1.0 },
  ozon: { commissionPct: 17.5, fulfillmentPct: 7.5, priceFactor: 1.02 },
  avito: { commissionPct: 4, fulfillmentPct: 2.5, priceFactor: 0.86 },
  export: { commissionPct: 2.5, fulfillmentPct: 4, priceFactor: 0.82 },
};

const CARRIERS = [
  { id: 'clearlot', name: { ru: 'ClearLot Express (паллетный пул)', en: 'ClearLot Express (Pallet Pool)' }, mult: 0.92 },
  { id: 'dl', name: { ru: 'Деловые Линии', en: 'Delovye Linii Freight' }, mult: 1.0 },
  { id: 'pek', name: { ru: 'ПЭК Логистика', en: 'PEC Logistics' }, mult: 0.96 },
  { id: 'cdek', name: { ru: 'СДЭК Карго', en: 'CDEK Cargo' }, mult: 1.12 },
];

export const LotDetailModal: React.FC<LotDetailModalProps> = ({
  lot,
  lang,
  currency,
  secondsElapsed,
  onClose,
  onPlaceBid,
  onConfirmEscrow,
  onSendCounterOffer,
}) => {
  const t = UI_TEXT[lang];
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [channel, setChannel] = useState<ResaleChannel>('wb');
  const [destCityId, setDestCityId] = useState<string>('moscow');
  const [carrierId, setCarrierId] = useState<string>('clearlot');
  const [addInspection, setAddInspection] = useState<boolean>(!lot.hasVideoInspection);
  const [selectedUnits, setSelectedUnits] = useState<number>(lot.qtyUnits);
  const [customBidRub, setCustomBidRub] = useState<number>(
    lot.priceRub + (lot.bidStepRub ?? 10000)
  );
  const [showCounterOffer, setShowCounterOffer] = useState(false);
  const [counterOfferRub, setCounterOfferRub] = useState<string>(
    String(Math.round(lot.priceRub * 0.9))
  );

  const unitRatio = selectedUnits / lot.qtyUnits;
  const activeSubtotalRub =
    lot.saleMode === 'partial'
      ? Math.round(lot.priceRub * unitRatio)
      : lot.priceRub;

  const destCity = useMemo(
    () => CITY_ROUTES.find((c) => c.id === destCityId) ?? CITY_ROUTES[0],
    [destCityId]
  );

  const carrier = useMemo(
    () => CARRIERS.find((c) => c.id === carrierId) ?? CARRIERS[0],
    [carrierId]
  );

  const estFreightRub = useMemo(() => {
    const sameCity = destCity.id === lot.cityId;
    const effectivePallets = Math.max(1, Math.ceil(lot.pallets * unitRatio));
    const effectiveWeight = Math.max(25, Math.round(lot.weightKg * unitRatio));
    const raw = sameCity
      ? effectivePallets * 2600
      : effectivePallets * destCity.baseRatePerPalletRub +
        effectiveWeight * destCity.baseRatePerKgRub;
    return Math.round(raw * carrier.mult);
  }, [destCity, carrier, lot, unitRatio]);

  const inspectionFeeRub = addInspection ? 4900 : 0;
  const escrowFeeRub = Math.round(activeSubtotalRub * 0.025);
  const totalEscrowDepositRub = activeSubtotalRub + inspectionFeeRub + estFreightRub;

  const marginStats = useMemo(() => {
    const cfg = CHANNEL_FEES[channel];
    const baseGross = lot.manifest.reduce(
      (sum, item) => sum + item.estResaleRub * item.qty,
      0
    );
    const gross = Math.round(baseGross * unitRatio * cfg.priceFactor);
    const channelFees = Math.round(
      gross * ((cfg.commissionPct + cfg.fulfillmentPct) / 100)
    );
    const tax = Math.round(gross * 0.06);
    const totalCost = activeSubtotalRub + estFreightRub + inspectionFeeRub;
    const netProfit = gross - channelFees - tax - totalCost;
    const roiPct = totalCost > 0 ? Math.round((netProfit / totalCost) * 100) : 0;
    return { gross, channelFees, tax, totalCost, netProfit, roiPct };
  }, [channel, lot.manifest, unitRatio, activeSubtotalRub, estFreightRub, inspectionFeeRub]);

  const handleExportCsv = () => {
    const headers = [
      'SKU',
      'Brand',
      'Product_RU',
      'Product_EN',
      'Qty',
      'Grade',
      'Unit_Cost_RUB',
      'RRP_RUB',
      'Est_Resale_RUB',
      'Chestny_Znak',
    ];
    const rows = lot.manifest.map((m) =>
      [
        m.sku,
        m.brand,
        `"${m.name.ru.replace(/"/g, '""')}"`,
        `"${m.name.en.replace(/"/g, '""')}"`,
        m.qty,
        m.grade,
        m.unitWholesaleRub,
        m.rrpRub,
        m.estResaleRub,
        m.hasMarking ? 'YES' : 'NO',
      ].join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ClearLot_${lot.lotCode}_Manifest.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const discountPct = Math.round((1 - lot.priceRub / lot.rrpRub) * 100);
  const gradeMeta = GRADE_META[lot.conditionGrade];
  const remainingSec = Math.max(
    60,
    (lot.auctionEndsInSec ?? 7200) - secondsElapsed
  );
  const minNextBid = lot.priceRub + (lot.bidStepRub ?? 10000);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={lot.title[lang]}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-shell">
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontWeight: 700, color: 'var(--signal-cobalt)' }}>
              #{lot.lotCode}
            </span>
            <span className="badge badge-discount">-{discountPct}% {t.rrpLabel}</span>
            <span className={`grade-tag ${gradeMeta.colorClass}`}>
              {lang === 'ru' ? gradeMeta.labelRu : gradeMeta.labelEn}
            </span>
            {lot.saleMode === 'auction' && (
              <span className="badge badge-auction">
                <Clock size={12} /> {formatCountdown(remainingSec)}
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body-scroll">
          <div className="deal-room-grid">
            {/* Left Detail Column */}
            <div>
              <h2 style={{ margin: '0 0 8px', fontSize: '21px', lineHeight: 1.25 }}>
                {lot.title[lang]}
              </h2>
              <p style={{ margin: '0 0 16px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
                {lot.subtitle[lang]}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                  gap: '14px',
                  marginBottom: '16px',
                }}
              >
                <img
                  src={lot.image}
                  alt={lot.title[lang]}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                {/* Open Verified Seller Profile Card */}
                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '10px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: 'var(--signal-cobalt)',
                        marginBottom: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <CheckCircle2 size={13} color="var(--emerald-yield)" />
                      {t.sellerCardTitle}
                    </div>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '15px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Building2 size={15} />
                      {lot.seller.company[lang]}
                    </div>
                    <div className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '3px' }}>
                      {t.sellerInn}: {lot.seller.inn} · {lot.seller.city[lang]}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '8px',
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid var(--border-hairline)',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--ink-muted)' }}>{t.sellerRating}</div>
                      <div className="mono" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Star size={12} fill="#F59E0B" color="#F59E0B" />
                        {lot.seller.rating.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--ink-muted)' }}>{t.dealsShort}</div>
                      <div className="mono" style={{ fontWeight: 700 }}>{lot.seller.dealsCompleted}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--ink-muted)' }}>{t.sellerDisputes}</div>
                      <div className="mono" style={{ fontWeight: 700, color: 'var(--emerald-yield)' }}>
                        {lot.seller.disputeRatePct}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inner Deal Room Tabs */}
              <div className="modal-tabs" role="tablist">
                {(
                  [
                    ['overview', t.tabOverview],
                    ['manifest', `${t.tabManifest} (${lot.manifest.length})`],
                    ['margin', t.tabMargin],
                    ['freight', t.tabFreight],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`modal-tab ${activeTab === key ? 'active' : ''}`}
                    onClick={() => setActiveTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div>
                  <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                    {lot.description[lang]}
                  </p>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '10px',
                    }}
                  >
                    {[
                      { icon: FileCheck2, label: t.specOrigin, value: lot.originReason[lang] },
                      {
                        icon: Package,
                        label: t.specQty,
                        value: `${lot.qtyUnits} ${t.unitsShort} (±${lot.qtyTolerancePct}%)`,
                      },
                      {
                        icon: Package,
                        label: t.specPallets,
                        value: `${lot.pallets} ${lang === 'en' && lot.pallets === 1 ? 'pallet' : t.palletsShort} · ${
                          lang === 'en' ? lot.dimensionsCm.replace(/см/g, 'cm') : lot.dimensionsCm
                        }`,
                      },
                      {
                        icon: Truck,
                        label: t.specWeight,
                        value: `${lot.weightKg} kg`,
                      },
                      { icon: MapPin, label: t.specWarehouse, value: lot.city[lang] },
                      {
                        icon: QrCode,
                        label: t.specDocs,
                        value: `${lot.hasCertificates ? t.docsYes : t.docsNo} · ${
                          lot.hasChestnyZnak ? t.markingYes : t.markingNo
                        }`,
                      },
                    ].map((row, idx) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={idx}
                          style={{
                            background: 'var(--bg-canvas)',
                            border: '1px solid var(--border-hairline)',
                            borderRadius: '8px',
                            padding: '10px 12px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '11.5px',
                              color: 'var(--ink-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              marginBottom: '3px',
                            }}
                          >
                            <Icon size={13} /> {row.label}
                          </div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-navy)' }}>
                            {row.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'manifest' && (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                      {lang === 'ru'
                        ? 'Интерактивная спецификация — больше не нужно скачивать слепые Excel-файлы'
                        : 'Live in-browser SKU breakdown — inspect unit margins before committing'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={handleExportCsv}
                    >
                      <Download size={14} />
                      <span>{t.exportCsv}</span>
                    </button>
                  </div>

                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{t.manifestSku}</th>
                          <th>{t.manifestProduct}</th>
                          <th>{t.manifestQty}</th>
                          <th>{t.manifestGrade}</th>
                          <th>{t.manifestUnit}</th>
                          <th>{t.manifestRrp}</th>
                          <th>{t.manifestEstResale}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lot.manifest.map((item) => (
                          <tr key={item.sku}>
                            <td className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                              {item.sku}
                            </td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{item.name[lang]}</div>
                              <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>
                                {item.brand} {item.hasMarking ? (lang === 'ru' ? '· КИЗ' : '· Track & Trace') : ''}
                              </div>
                            </td>
                            <td className="mono">{item.qty}</td>
                            <td>
                              <span className={`grade-tag ${GRADE_META[item.grade].colorClass}`}>
                                {item.grade}
                              </span>
                            </td>
                            <td className="mono" style={{ fontWeight: 700 }}>
                              {formatMoney(item.unitWholesaleRub, currency, lang)}
                            </td>
                            <td className="mono" style={{ color: 'var(--ink-muted)' }}>
                              {formatMoney(item.rrpRub, currency, lang)}
                            </td>
                            <td className="mono" style={{ color: 'var(--emerald-yield)', fontWeight: 700 }}>
                              {formatMoney(item.estResaleRub, currency, lang)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'margin' && (
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '16px' }}>{t.marginTitle}</h3>
                  <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                    {t.marginSubtitle}
                  </p>

                  <div className="filter-pills" style={{ marginBottom: '16px' }}>
                    {(
                      [
                        ['wb', t.marginChannelWb],
                        ['ozon', t.marginChannelOzon],
                        ['avito', t.marginChannelAvito],
                        ['export', t.marginChannelExport],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className={`pill-toggle ${channel === id ? 'active' : ''}`}
                        onClick={() => setChannel(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: '10px',
                      padding: '16px',
                    }}
                  >
                    <div className="summary-line">
                      <span>{t.marginGross}</span>
                      <span className="mono" style={{ fontWeight: 700 }}>
                        {formatMoney(marginStats.gross, currency, lang)}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span>{t.marginPurchase}</span>
                      <span className="mono">
                        -{formatMoney(marginStats.totalCost, currency, lang)}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span>{t.marginFees}</span>
                      <span className="mono">
                        -{formatMoney(marginStats.channelFees, currency, lang)}
                      </span>
                    </div>
                    <div className="summary-line">
                      <span>{t.marginTax}</span>
                      <span className="mono">
                        -{formatMoney(marginStats.tax, currency, lang)}
                      </span>
                    </div>
                    <div className="summary-line total">
                      <span>{t.marginNetProfit}</span>
                      <span
                        className="mono"
                        style={{
                          color:
                            marginStats.netProfit >= 0
                              ? 'var(--emerald-yield)'
                              : 'var(--danger-red)',
                        }}
                      >
                        {marginStats.netProfit >= 0 ? '+' : ''}
                        {formatMoney(marginStats.netProfit, currency, lang)} ({marginStats.roiPct}% ROI)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'freight' && (
                <div>
                  <h3 style={{ margin: '0 0 12px', fontSize: '16px' }}>{t.freightTitle}</h3>
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="freight-dest">{t.freightDest}</label>
                      <select
                        id="freight-dest"
                        className="form-select"
                        value={destCityId}
                        onChange={(e) => setDestCityId(e.target.value)}
                      >
                        {CITY_ROUTES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name[lang]} ({c.country[lang]})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="freight-carrier">{t.freightCarrier}</label>
                      <select
                        id="freight-carrier"
                        className="form-select"
                        value={carrierId}
                        onChange={(e) => setCarrierId(e.target.value)}
                      >
                        {CARRIERS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label
                    className="checkbox-row"
                    style={{
                      background: 'var(--signal-cobalt-soft)',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      border: '1px solid #BFDBFE',
                      alignItems: 'flex-start',
                      marginBottom: '14px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={addInspection}
                      onChange={(e) => setAddInspection(e.target.checked)}
                      style={{ marginTop: '3px' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--ink-navy)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Camera size={14} color="var(--signal-cobalt)" />
                        {lang === 'ru'
                          ? `Добавить независимую фото/видео-инспекцию на складе (+${formatMoney(4900, currency, lang)})`
                          : `Add Independent Warehouse Photo/Video Inspection (+${formatMoney(4900, currency, lang)})`}
                      </div>
                      <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                        {t.freightInspectionDesc}
                      </div>
                    </div>
                  </label>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <div className="kpi-cell" style={{ flexDirection: 'column', gap: '2px' }}>
                      <span className="kpi-label">{t.freightTransit}</span>
                      <span className="kpi-value">
                        {destCity.transitDaysMin}–{destCity.transitDaysMax} {t.freightDays}
                      </span>
                    </div>
                    <div className="kpi-cell" style={{ flexDirection: 'column', gap: '2px' }}>
                      <span className="kpi-label">{t.freightCost}</span>
                      <span className="kpi-value">{formatMoney(estFreightRub, currency, lang)}</span>
                    </div>
                    <div className="kpi-cell" style={{ flexDirection: 'column', gap: '2px' }}>
                      <span className="kpi-label">{t.freightLanded}</span>
                      <span className="kpi-value" style={{ color: 'var(--signal-cobalt)' }}>
                        {formatMoney(totalEscrowDepositRub, currency, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Escrow Execution Box */}
            <div className="escrow-box">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontWeight: 800, fontSize: '15px' }}>
                  {lot.saleMode === 'auction'
                    ? t.dealPanelAuction
                    : lot.saleMode === 'partial'
                    ? t.dealPanelPartial
                    : t.dealPanelFixed}
                </span>
                <ShieldCheck size={18} color="var(--emerald-yield)" />
              </div>

              {lot.saleMode === 'partial' && lot.minPartialUnits && (
                <div
                  style={{
                    background: 'var(--surface-white)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '8px',
                    padding: '12px',
                    marginBottom: '14px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                    <span>{t.selectUnits}</span>
                    <span className="mono" style={{ color: 'var(--signal-cobalt)' }}>
                      {selectedUnits} / {lot.qtyUnits} {t.unitsShort} ({Math.round(unitRatio * 100)}%)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={lot.minPartialUnits}
                    max={lot.qtyUnits}
                    step={5}
                    value={selectedUnits}
                    onChange={(e) => setSelectedUnits(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--signal-cobalt)' }}
                  />
                </div>
              )}

              {lot.saleMode === 'auction' ? (
                <div style={{ marginBottom: '14px' }}>
                  <div
                    style={{
                      background: 'var(--ink-navy)',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                      {t.heroCurrentBid} ({lot.bidCount ?? 1} {t.heroBidsCount})
                    </div>
                    <div className="mono" style={{ fontSize: '24px', fontWeight: 600 }}>
                      {formatMoney(lot.priceRub, currency, lang)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#FDE68A', marginTop: '2px' }}>
                      {lang === 'ru' ? 'Лидер торгов:' : 'Leading bidder:'} {lot.highestBidder}
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="custom-bid-input">
                      {lang === 'ru'
                        ? `Ваша ставка (мин. ${formatMoney(minNextBid, currency, lang)})`
                        : `Your Bid (min ${formatMoney(minNextBid, currency, lang)})`}
                    </label>
                    <input
                      id="custom-bid-input"
                      type="number"
                      className="form-input mono"
                      min={minNextBid}
                      step={lot.bidStepRub ?? 10000}
                      value={customBidRub}
                      onChange={(e) => setCustomBidRub(Number(e.target.value))}
                    />
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-lg btn-full"
                    onClick={() => onPlaceBid(lot, Math.max(minNextBid, customBidRub))}
                  >
                    <Gavel size={16} />
                    <span>
                      {t.placeBidBtn} ({formatMoney(Math.max(minNextBid, customBidRub), currency, lang)})
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="summary-line">
                    <span>{t.subtotalGoods}</span>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--ink-navy)' }}>
                      {formatMoney(activeSubtotalRub, currency, lang)}
                    </span>
                  </div>
                  <div className="summary-line">
                    <span>{t.escrowFeeLabel}</span>
                    <span className="mono" style={{ color: 'var(--emerald-yield)', fontWeight: 700 }}>
                      {formatMoney(0, currency, lang)}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--emerald-yield)', marginTop: '-5px', marginBottom: '8px', textAlign: 'right' }}>
                    {t.escrowZeroPromo} ({lang === 'ru' ? 'обычно' : 'std.'}{' '}
                    {formatMoney(escrowFeeRub, currency, lang)})
                  </div>
                  <div className="summary-line">
                    <span>{t.estimatedFreight} ({destCity.name[lang]})</span>
                    <span className="mono">{formatMoney(estFreightRub, currency, lang)}</span>
                  </div>
                  {addInspection && (
                    <div className="summary-line">
                      <span>{t.inspectionAddOn}</span>
                      <span className="mono">{formatMoney(inspectionFeeRub, currency, lang)}</span>
                    </div>
                  )}
                  <div className="summary-line total">
                    <span>{t.totalProtected}</span>
                    <span className="mono">{formatMoney(totalEscrowDepositRub, currency, lang)}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-emerald btn-lg btn-full"
                    style={{ marginTop: '14px' }}
                    onClick={() =>
                      onConfirmEscrow({
                        lot,
                        units: selectedUnits,
                        subtotalRub: activeSubtotalRub,
                        totalRub: totalEscrowDepositRub,
                        destinationCity: destCity.name,
                        inspectionAdded: addInspection,
                      })
                    }
                  >
                    <ShieldCheck size={17} />
                    <span>{t.lockEscrowBtn}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm btn-full"
                    style={{ marginTop: '8px' }}
                    onClick={() => setShowCounterOffer((v) => !v)}
                  >
                    {t.makeOfferToggle}
                  </button>

                  {showCounterOffer && (
                    <div
                      style={{
                        marginTop: '10px',
                        padding: '10px',
                        background: 'var(--surface-white)',
                        borderRadius: '8px',
                        border: '1px solid var(--border-hairline)',
                        display: 'flex',
                        gap: '8px',
                      }}
                    >
                      <input
                        type="number"
                        className="form-input mono"
                        value={counterOfferRub}
                        onChange={(e) => setCounterOfferRub(e.target.value)}
                        placeholder={t.yourOfferPlaceholder}
                      />
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        onClick={() => {
                          const val = Number(counterOfferRub);
                          if (val > 0) {
                            onSendCounterOffer(lot, val);
                            setShowCounterOffer(false);
                          }
                        }}
                      >
                        {t.sendOfferBtn}
                      </button>
                    </div>
                  )}
                </>
              )}

              <p
                style={{
                  margin: '14px 0 0',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-hairline)',
                  fontSize: '12px',
                  color: 'var(--ink-muted)',
                  lineHeight: 1.45,
                }}
              >
                {t.escrowGuaranteeNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
