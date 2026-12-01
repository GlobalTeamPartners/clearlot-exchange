import React, { useState } from 'react';
import {
  CheckCircle2,
  Gavel,
  Heart,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Currency, DealRecord, Lang, Lot } from '../types';
import { formatMoney, UI_TEXT } from '../data/i18n';

interface DealsDrawerProps {
  lang: Lang;
  currency: Currency;
  deals: DealRecord[];
  watchlistLots: Lot[];
  onClose: () => void;
  onOpenLot: (lot: Lot) => void;
  onRemoveWatchlist: (lotId: string) => void;
}

export const DealsDrawer: React.FC<DealsDrawerProps> = ({
  lang,
  currency,
  deals,
  watchlistLots,
  onClose,
  onOpenLot,
  onRemoveWatchlist,
}) => {
  const t = UI_TEXT[lang];
  const [tab, setTab] = useState<'deals' | 'watch'>('deals');

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="modal-head">
          <h3 style={{ margin: 0, fontSize: '17px' }}>{t.drawerTitle}</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '12px 20px 0', display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-hairline)' }}>
          <button
            type="button"
            className={`modal-tab ${tab === 'deals' ? 'active' : ''}`}
            onClick={() => setTab('deals')}
          >
            {t.drawerTabDeals} ({deals.length})
          </button>
          <button
            type="button"
            className={`modal-tab ${tab === 'watch' ? 'active' : ''}`}
            onClick={() => setTab('watch')}
          >
            {t.drawerTabWatch} ({watchlistLots.length})
          </button>
        </div>

        <div className="modal-body-scroll" style={{ flex: 1 }}>
          {tab === 'deals' ? (
            deals.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', fontSize: '14px', lineHeight: 1.55 }}>
                {t.drawerEmptyDeals}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {deals.map((d) => (
                  <div
                    key={d.id}
                    style={{
                      border: '1px solid var(--border-hairline)',
                      borderRadius: '10px',
                      padding: '14px',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span className="mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--signal-cobalt)' }}>
                        #{d.refCode}
                      </span>
                      <span
                        className={`grade-tag ${
                          d.type === 'escrow_order'
                            ? 'grade-a'
                            : d.type === 'auction_bid'
                            ? 'grade-c'
                            : 'grade-b'
                        }`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        {d.type === 'escrow_order' && <ShieldCheck size={12} />}
                        {d.type === 'auction_bid' && <Gavel size={12} />}
                        {(d.type === 'counter_offer' || d.type === 'rfq_quote') && <Send size={12} />}
                        {d.type === 'escrow_order'
                          ? lang === 'ru'
                            ? 'Эскроу забронирован'
                            : 'Escrow Locked'
                          : d.type === 'auction_bid'
                          ? lang === 'ru'
                            ? 'Лидирующая ставка'
                            : 'Leading Bid'
                          : lang === 'ru'
                          ? 'Оффер отправлен'
                          : 'Offer Sent'}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>
                      {d.title[lang]}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '13px' }}>
                      <span className="mono" style={{ fontWeight: 700, fontSize: '16px' }}>
                        {formatMoney(d.amountRub, currency, lang)}
                      </span>
                      <span style={{ color: 'var(--ink-muted)', fontSize: '12px' }}>{d.createdAt}</span>
                    </div>

                    {d.type === 'escrow_order' && (
                      <div
                        style={{
                          marginTop: '10px',
                          paddingTop: '10px',
                          borderTop: '1px solid var(--border-hairline)',
                          fontSize: '12px',
                          color: 'var(--ink-secondary)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--emerald-yield)', fontWeight: 600 }}>
                          <CheckCircle2 size={13} />
                          {lang === 'ru'
                            ? 'Шаг 1/3: Сумма защищена на номинальном счёте'
                            : 'Step 1/3: Funds protected in nominee escrow account'}
                        </span>
                        {d.destinationCity && (
                          <span>
                            {lang === 'ru' ? 'Маршрут:' : 'Destination:'} {d.destinationCity[lang]}
                            {d.inspectionAdded
                              ? lang === 'ru'
                                ? ' · + Видео-инспекция'
                                : ' · + Video Audit'
                              : ''}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : watchlistLots.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '14px' }}>{t.drawerEmptyWatch}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {watchlistLots.map((lot) => (
                <div
                  key={lot.id}
                  style={{
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '10px',
                    padding: '12px',
                    display: 'grid',
                    gridTemplateColumns: '72px minmax(0, 1fr)',
                    gap: '12px',
                    alignItems: 'center',
                  }}
                >
                  <img
                    src={lot.image}
                    alt={lot.title[lang]}
                    style={{ width: '72px', height: '56px', objectFit: 'cover', borderRadius: '6px' }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '4px' }}>
                      {lot.title[lang]}
                    </div>
                    <div className="mono" style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>
                      {formatMoney(lot.priceRub, currency, lang)}
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          onClose();
                          onOpenLot(lot);
                        }}
                      >
                        {t.inspectLot}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onRemoveWatchlist(lot.id)}
                        aria-label="Remove"
                      >
                        <Heart size={14} fill="#DC2626" color="#DC2626" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
