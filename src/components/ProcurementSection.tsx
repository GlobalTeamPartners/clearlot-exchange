import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  QrCode,
  Send,
  X,
} from 'lucide-react';
import type { CategoryId, ConditionGrade, Currency, Lang, ProcurementRFQ } from '../types';
import { CATEGORY_LABELS, formatMoney, UI_TEXT } from '../data/i18n';

interface ProcurementSectionProps {
  lang: Lang;
  currency: Currency;
  rfqs: ProcurementRFQ[];
  onAddRfq: (rfq: ProcurementRFQ) => void;
  onSubmitRfqOffer: (rfq: ProcurementRFQ, priceRub: number, comment: string) => void;
}

export const ProcurementSection: React.FC<ProcurementSectionProps> = ({
  lang,
  currency,
  rfqs,
  onAddRfq,
  onSubmitRfqOffer,
}) => {
  const t = UI_TEXT[lang];
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [activeOfferRfq, setActiveOfferRfq] = useState<ProcurementRFQ | null>(null);

  // Create RFQ form state
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newCat, setNewCat] = useState<CategoryId>('appliances');
  const [newBudgetMax, setNewBudgetMax] = useState('750000');
  const [newQty, setNewQty] = useState('от 100 ед.');
  const [newCity, setNewCity] = useState('Москва');
  const [newNotes, setNewNotes] = useState('');

  // Seller Offer form state
  const [offerPrice, setOfferPrice] = useState('480000');
  const [offerComment, setOfferComment] = useState('');

  const visibleRfqs =
    catFilter === 'all' ? rfqs : rfqs.filter((r) => r.category === catFilter);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const maxB = Math.max(50000, Number(newBudgetMax) || 500000);
    const created: ProcurementRFQ = {
      id: `rfq-${Date.now()}`,
      code: `RFQ-${Math.floor(400 + Math.random() * 500)}`,
      title: { ru: newTitle.trim(), en: newTitle.trim() },
      buyerCompany: {
        ru: newCompany.trim() || 'Верифицированный байер ClearLot',
        en: newCompany.trim() || 'ClearLot Verified Buyer',
      },
      category: newCat,
      budgetMinRub: Math.round(maxB * 0.4),
      budgetMaxRub: maxB,
      qtyLabel: { ru: newQty.trim() || 'от 50 ед.', en: newQty.trim() || '50+ units' },
      city: { ru: newCity.trim() || 'Москва', en: newCity.trim() || 'Moscow' },
      acceptableGrades: ['A', 'B'] as ConditionGrade[],
      expiresInDays: 14,
      offersCount: 0,
      verifiedBuyer: true,
      postedAgo: { ru: 'Только что', en: 'Just now' },
      notes: {
        ru: newNotes.trim() || 'Готовы рассмотреть предложения с оплатой через Эскроу ClearLot.',
        en: newNotes.trim() || 'Ready to review wholesale quotes with ClearLot Escrow settlement.',
      },
      needsMarking: false,
    };
    onAddRfq(created);
    setShowCreate(false);
    setNewTitle('');
    setNewNotes('');
  };

  return (
    <section>
      <div className="section-head">
        <div>
          <h2 className="section-title">{t.rfqHeading}</h2>
          <p className="section-sub">{t.rfqSubheading}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={16} />
          <span>{t.rfqCreateBtn}</span>
        </button>
      </div>

      <div className="category-strip">
        <button
          type="button"
          className={`cat-chip ${catFilter === 'all' ? 'active' : ''}`}
          onClick={() => setCatFilter('all')}
        >
          {t.allCategories} ({rfqs.length})
        </button>
        {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => {
          const count = rfqs.filter((r) => r.category === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              className={`cat-chip ${catFilter === cat ? 'active' : ''}`}
              onClick={() => setCatFilter(cat)}
            >
              {CATEGORY_LABELS[cat][lang]} ({count})
            </button>
          );
        })}
      </div>

      <div className="rfq-grid">
        {visibleRfqs.map((rfq) => (
          <article key={rfq.id} className="rfq-card">
            <div className="rfq-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--signal-cobalt)' }}>
                  {rfq.code}
                </span>
                <span className="grade-tag grade-mix">
                  {CATEGORY_LABELS[rfq.category][lang]}
                </span>
                {rfq.needsMarking && (
                  <span className="grade-tag grade-b" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <QrCode size={11} /> {lang === 'ru' ? 'КИЗ' : 'Track & Trace'}
                  </span>
                )}
              </div>
              <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                {rfq.postedAgo[lang]}
              </span>
            </div>

            <h3 className="rfq-title">{rfq.title[lang]}</h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--ink-secondary)' }}>
              <CheckCircle2 size={14} color="var(--emerald-yield)" />
              <strong>{rfq.buyerCompany[lang]}</strong>
              <span style={{ color: 'var(--ink-muted)' }}>· {t.rfqVerifiedBadge}</span>
            </div>

            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
              {rfq.notes[lang]}
            </p>

            <div className="rfq-metrics">
              <div>
                <div className="rfq-metric-label">{t.rfqBudget}</div>
                <div className="rfq-metric-val mono">
                  {formatMoney(rfq.budgetMinRub, currency, lang, true)} –{' '}
                  {formatMoney(rfq.budgetMaxRub, currency, lang, true)}
                </div>
              </div>
              <div>
                <div className="rfq-metric-label">{t.rfqQty}</div>
                <div className="rfq-metric-val">{rfq.qtyLabel[lang]}</div>
              </div>
              <div>
                <div className="rfq-metric-label">
                  <MapPin size={11} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  {lang === 'ru' ? 'Локация' : 'Delivery'}
                </div>
                <div className="rfq-metric-val">{rfq.city[lang]}</div>
              </div>
            </div>

            <div className="rfq-footer">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12.5px', color: 'var(--ink-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} /> {t.rfqExpires} {rfq.expiresInDays}{' '}
                  {lang === 'ru' ? 'дн.' : 'd'}
                </span>
                <span className="mono" style={{ fontWeight: 600, color: 'var(--ink-navy)' }}>
                  {rfq.offersCount} {t.rfqOffers}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => {
                  setActiveOfferRfq(rfq);
                  setOfferPrice(String(Math.round((rfq.budgetMinRub + rfq.budgetMaxRub) / 2)));
                  setOfferComment('');
                }}
              >
                <Send size={13} />
                <span>{t.rfqRespondBtn}</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Create RFQ Modal */}
      {showCreate && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreate(false);
          }}
        >
          <div className="modal-shell compact">
            <div className="modal-head">
              <h3 style={{ margin: 0, fontSize: '17px' }}>{t.rfqModalTitle}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowCreate(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="modal-body-scroll" onSubmit={handleCreateSubmit}>
              <div className="field">
                <label>{lang === 'ru' ? 'Что вы хотите купить оптом?' : 'What wholesale stock are you looking for?'}</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Например: Куплю возвраты электроники или бытовой техники от 1 паллеты'
                      : 'e.g. Buying consumer electronics or appliance return pallets (1+ pallet)'
                  }
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>{lang === 'ru' ? 'Категория' : 'Category'}</label>
                  <select
                    className="form-select"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as CategoryId)}
                  >
                    {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c][lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'ru' ? 'Макс. бюджет (₽)' : 'Max Budget (RUB)'}</label>
                  <input
                    type="number"
                    className="form-input mono"
                    value={newBudgetMax}
                    onChange={(e) => setNewBudgetMax(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>{lang === 'ru' ? 'Ваша компания / ИП' : 'Company Name'}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder={lang === 'ru' ? 'ООО «ОптЛидер»' : 'Apex Wholesale LLC'}
                  />
                </div>
                <div className="field">
                  <label>{lang === 'ru' ? 'Город получения' : 'Target City'}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Требования к объёму и состоянию' : 'Volume & condition requirements'}</label>
                <input
                  type="text"
                  className="form-input"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  style={{ marginBottom: '10px' }}
                />
                <textarea
                  rows={3}
                  className="form-input"
                  style={{ height: 'auto', padding: '10px' }}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Укажите желаемый дисконт от РРЦ, нужна ли маркировка «Честный знак» и УПД...'
                      : 'Specify target discount vs RRP, compliance docs, or pickup terms...'
                  }
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-full">
                {t.rfqCreateBtn} (0 ₽)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Respond to RFQ Modal */}
      {activeOfferRfq && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveOfferRfq(null);
          }}
        >
          <div className="modal-shell compact">
            <div className="modal-head">
              <h3 style={{ margin: 0, fontSize: '17px' }}>
                {t.rfqOfferModalTitle} ({activeOfferRfq.code})
              </h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveOfferRfq(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body-scroll">
              <p style={{ margin: '0 0 14px', fontSize: '14px', fontWeight: 700 }}>
                {activeOfferRfq.title[lang]}
              </p>
              <div className="field">
                <label>{lang === 'ru' ? 'Предлагаемая сумма партии (₽)' : 'Proposed Lot Price (RUB)'}</label>
                <input
                  type="number"
                  className="form-input mono"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Комментарий и ссылка на манифест' : 'Offer details & dispatch SLA'}</label>
                <textarea
                  rows={3}
                  className="form-input"
                  style={{ height: 'auto', padding: '10px' }}
                  value={offerComment}
                  onChange={(e) => setOfferComment(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Готовы отгрузить со склада в Москве за 24 часа, полные УПД и видео-осмотр...'
                      : 'Ready to ship from Moscow warehouse within 24h with full manifest & video audit...'
                  }
                />
              </div>
              <button
                type="button"
                className="btn btn-emerald btn-lg btn-full"
                onClick={() => {
                  onSubmitRfqOffer(
                    activeOfferRfq,
                    Math.max(10000, Number(offerPrice) || activeOfferRfq.budgetMinRub),
                    offerComment
                  );
                  setActiveOfferRfq(null);
                }}
              >
                <Send size={15} />
                <span>{t.rfqRespondBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
