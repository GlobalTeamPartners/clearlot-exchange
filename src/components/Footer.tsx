import React from 'react';
import { Layers, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import type { ActiveTab, Lang } from '../types';
import { UI_TEXT } from '../data/i18n';

interface FooterProps {
  lang: Lang;
  onNavigate: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, onNavigate }) => {
  const t = UI_TEXT[lang];

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#1D4ED8',
                  color: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Layers size={18} />
              </span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF' }}>
                ClearLot Exchange
              </span>
            </div>
            <p style={{ fontSize: '13.5px', lineHeight: 1.55, margin: '0 0 14px', maxWidth: '38ch' }}>
              {t.footerLegalNote}
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '13px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#E2E8F0' }}>
                <Mail size={14} /> desk@clearlot.exchange
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#E2E8F0' }}>
                <MessageSquare size={14} /> Telegram Mini App
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h4>{lang === 'ru' ? 'Площадка' : 'Exchange'}</h4>
            <ul>
              <li>
                <button type="button" onClick={() => onNavigate('marketplace')}>
                  {t.navMarketplace}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('auctions')}>
                  {t.navAuctions}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('rfqs')}>
                  {t.navRfqs}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('valuator')}>
                  {t.navValuator}
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{lang === 'ru' ? 'Гарантии и Инфраструктура' : 'Trust & Infrastructure'}</h4>
            <ul>
              <li>
                <button type="button" onClick={() => onNavigate('pricing')}>
                  {lang === 'ru' ? 'Номинальный Банковский Эскроу' : 'Bank-Grade Nominee Escrow'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('pricing')}>
                  {lang === 'ru' ? 'Независимая видео-инспекция' : 'On-Demand Warehouse Video Audit'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('valuator')}>
                  {lang === 'ru' ? 'Экспресс-выкуп за 48 часов' : '48-Hour Instant Liquidity Buyout'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('pricing')}>
                  {lang === 'ru' ? 'Сравнение ClearLot vs DopDox' : 'ClearLot vs DopDox Comparison'}
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{lang === 'ru' ? 'География отгрузок' : 'Logistics Corridors'}</h4>
            <ul>
              <li>{lang === 'ru' ? 'Москва и МО (хаб 24ч)' : 'Moscow & Region (24h hub)'}</li>
              <li>{lang === 'ru' ? 'Санкт-Петербург · Казань · Екб' : 'Saint Petersburg · Kazan · Ekb'}</li>
              <li>{lang === 'ru' ? 'Краснодар · КМВ · Новосибирск' : 'Krasnodar · South RU · Novosibirsk'}</li>
              <li>{lang === 'ru' ? 'Экспорт ЕАЭС: Минск · Алматы' : 'EAEU Export: Minsk · Almaty'}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 ClearLot Exchange ·{' '}
            {lang === 'ru'
              ? 'B2B-биржа ликвидации остатков с защитой Эскроу'
              : 'Escrow-Protected B2B Liquidation Exchange'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#34D399' }}>
            <ShieldCheck size={14} />
            {lang === 'ru'
              ? '100% соответствие публичной оферты и сервисных гарантий'
              : '100% alignment between platform guarantees & legal escrow terms'}
          </span>
        </div>
      </div>
    </footer>
  );
};
