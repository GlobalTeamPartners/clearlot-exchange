import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  ActiveTab,
  Currency,
  DealRecord,
  Lang,
  Lot,
  ProcurementRFQ,
} from './types';
import { INITIAL_LOTS, INITIAL_RFQS } from './data/marketplaceData';
import { formatMoney } from './data/i18n';
import { Header } from './components/Header';
import { HeroExchange } from './components/HeroExchange';
import { CatalogSection } from './components/CatalogSection';
import { LotDetailModal } from './components/LotDetailModal';
import { ProcurementSection } from './components/ProcurementSection';
import { AIValuatorSection } from './components/AIValuatorSection';
import { PricingComparisonSection } from './components/PricingComparisonSection';
import { DealsDrawer } from './components/DealsDrawer';
import { Footer } from './components/Footer';

export function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [currency, setCurrency] = useState<Currency>('RUB');
  const [activeTab, setActiveTab] = useState<ActiveTab>('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [lots, setLots] = useState<Lot[]>(INITIAL_LOTS);
  const [rfqs, setRfqs] = useState<ProcurementRFQ[]>(INITIAL_RFQS);
  const [watchlist, setWatchlist] = useState<string[]>(['lot-cl-8492']);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Live 1-second auction timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4200);
  };

  const featuredAuctionLot = useMemo(
    () => lots.find((l) => l.saleMode === 'auction') ?? lots[0],
    [lots]
  );

  const selectedLot = useMemo(
    () => lots.find((l) => l.id === selectedLotId) ?? null,
    [lots, selectedLotId]
  );

  const liveAuctionsCount = useMemo(
    () => lots.filter((l) => l.saleMode === 'auction').length,
    [lots]
  );

  const watchlistLots = useMemo(
    () => lots.filter((l) => watchlist.includes(l.id)),
    [lots, watchlist]
  );

  const handleToggleWatchlist = (lotId: string) => {
    setWatchlist((prev) =>
      prev.includes(lotId) ? prev.filter((id) => id !== lotId) : [...prev, lotId]
    );
  };

  const handlePlaceBid = (lot: Lot, bidAmountRub: number) => {
    setLots((prev) =>
      prev.map((item) =>
        item.id === lot.id
          ? {
              ...item,
              priceRub: bidAmountRub,
              bidCount: (item.bidCount ?? 1) + 1,
              highestBidder: lang === 'ru' ? 'Вы (KYC-аккаунт)' : 'You (KYC Account)',
            }
          : item
      )
    );
    const nowTime = new Date().toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setDeals((prev) => [
      {
        id: `deal-${Date.now()}`,
        type: 'auction_bid',
        refCode: lot.lotCode,
        title: lot.title,
        amountRub: bidAmountRub,
        status: 'leading_bid',
        createdAt: nowTime,
      },
      ...prev,
    ]);
    showToast(
      lang === 'ru'
        ? `Ставка ${formatMoney(bidAmountRub, currency, lang)} по лоту #${lot.lotCode} принята — вы лидируете!`
        : `Bid ${formatMoney(bidAmountRub, currency, lang)} placed on #${lot.lotCode} — you are leading!`
    );
  };

  const handleConfirmEscrow = (payload: {
    lot: Lot;
    units: number;
    subtotalRub: number;
    totalRub: number;
    destinationCity: { ru: string; en: string };
    inspectionAdded: boolean;
  }) => {
    const nowTime = new Date().toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setDeals((prev) => [
      {
        id: `escrow-${Date.now()}`,
        type: 'escrow_order',
        refCode: payload.lot.lotCode,
        title: payload.lot.title,
        amountRub: payload.totalRub,
        units: payload.units,
        destinationCity: payload.destinationCity,
        inspectionAdded: payload.inspectionAdded,
        status: 'escrow_locked',
        createdAt: nowTime,
      },
      ...prev,
    ]);
    setSelectedLotId(null);
    setDrawerOpen(true);
    showToast(
      lang === 'ru'
        ? `Сделка по #${payload.lot.lotCode} забронирована через Банковский Эскроу`
        : `Lot #${payload.lot.lotCode} reserved via Bank-Grade Escrow`
    );
  };

  const handleSendCounterOffer = (lot: Lot, offerRub: number) => {
    const nowTime = new Date().toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setDeals((prev) => [
      {
        id: `offer-${Date.now()}`,
        type: 'counter_offer',
        refCode: lot.lotCode,
        title: lot.title,
        amountRub: offerRub,
        status: 'sent',
        createdAt: nowTime,
      },
      ...prev,
    ]);
    showToast(
      lang === 'ru'
        ? `Встречный оффер ${formatMoney(offerRub, currency, lang)} отправлен продавцу ${lot.seller.company.ru}`
        : `Counter-offer ${formatMoney(offerRub, currency, lang)} sent to ${lot.seller.company.en}`
    );
  };

  const handleAddRfq = (rfq: ProcurementRFQ) => {
    setRfqs((prev) => [rfq, ...prev]);
    showToast(
      lang === 'ru'
        ? `Запрос ${rfq.code} опубликован на бирже закупок`
        : `Buying request ${rfq.code} published to RFQ board`
    );
  };

  const handleSubmitRfqOffer = (
    rfq: ProcurementRFQ,
    priceRub: number,
    _comment: string
  ) => {
    setRfqs((prev) =>
      prev.map((item) =>
        item.id === rfq.id ? { ...item, offersCount: item.offersCount + 1 } : item
      )
    );
    const nowTime = new Date().toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setDeals((prev) => [
      {
        id: `rfq-offer-${Date.now()}`,
        type: 'rfq_quote',
        refCode: rfq.code,
        title: rfq.title,
        amountRub: priceRub,
        status: 'sent',
        createdAt: nowTime,
      },
      ...prev,
    ]);
    showToast(
      lang === 'ru'
        ? `Предложение по ${rfq.code} отправлено байеру ${rfq.buyerCompany.ru}`
        : `Wholesale quote for ${rfq.code} sent to ${rfq.buyerCompany.en}`
    );
  };

  const handlePublishLot = (newLot: Lot) => {
    setLots((prev) => [newLot, ...prev]);
    setActiveTab('marketplace');
    setSelectedLotId(newLot.id);
    showToast(
      lang === 'ru'
        ? `Лот #${newLot.lotCode} опубликован на витрине ClearLot за 0 ₽!`
        : `Lot #${newLot.lotCode} published live on ClearLot for $0!`
    );
  };

  const scrollToCatalog = () => {
    setActiveTab('marketplace');
    window.setTimeout(() => {
      document.getElementById('catalog-anchor')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        lang={lang}
        setLang={setLang}
        currency={currency}
        setCurrency={setCurrency}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        totalLots={lots.length}
        liveAuctionsCount={liveAuctionsCount}
        rfqsCount={rfqs.length}
        dealsCount={deals.length}
        watchlistCount={watchlist.length}
        onOpenDrawer={() => setDrawerOpen(true)}
        onQuickList={() => setActiveTab('valuator')}
      />

      {activeTab === 'marketplace' && featuredAuctionLot && (
        <HeroExchange
          lang={lang}
          currency={currency}
          featuredLot={featuredAuctionLot}
          secondsElapsed={secondsElapsed}
          totalLots={lots.length}
          onBrowseLots={scrollToCatalog}
          onOpenValuator={() => setActiveTab('valuator')}
          onInspectFeatured={(lot) => setSelectedLotId(lot.id)}
          onQuickBidFeatured={(lot) =>
            handlePlaceBid(lot, lot.priceRub + (lot.bidStepRub ?? 10000))
          }
        />
      )}

      <main className="main-stage" style={{ flex: 1 }}>
        <div className="container">
          {activeTab === 'marketplace' && (
            <CatalogSection
              lang={lang}
              currency={currency}
              lots={lots}
              searchQuery={searchQuery}
              secondsElapsed={secondsElapsed}
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectLot={(lot) => setSelectedLotId(lot.id)}
              onGoToRfqs={() => setActiveTab('rfqs')}
            />
          )}

          {activeTab === 'auctions' && (
            <CatalogSection
              lang={lang}
              currency={currency}
              lots={lots}
              onlyAuctions
              searchQuery={searchQuery}
              secondsElapsed={secondsElapsed}
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectLot={(lot) => setSelectedLotId(lot.id)}
              onGoToRfqs={() => setActiveTab('rfqs')}
            />
          )}

          {activeTab === 'rfqs' && (
            <ProcurementSection
              lang={lang}
              currency={currency}
              rfqs={rfqs}
              onAddRfq={handleAddRfq}
              onSubmitRfqOffer={handleSubmitRfqOffer}
            />
          )}

          {activeTab === 'valuator' && (
            <AIValuatorSection
              lang={lang}
              currency={currency}
              onPublishLot={handlePublishLot}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingComparisonSection
              lang={lang}
              currency={currency}
              onStartSelling={() => setActiveTab('valuator')}
            />
          )}
        </div>
      </main>

      <Footer lang={lang} onNavigate={setActiveTab} />

      {selectedLot && (
        <LotDetailModal
          lot={selectedLot}
          lang={lang}
          currency={currency}
          secondsElapsed={secondsElapsed}
          onClose={() => setSelectedLotId(null)}
          onPlaceBid={handlePlaceBid}
          onConfirmEscrow={handleConfirmEscrow}
          onSendCounterOffer={handleSendCounterOffer}
        />
      )}

      {drawerOpen && (
        <DealsDrawer
          lang={lang}
          currency={currency}
          deals={deals}
          watchlistLots={watchlistLots}
          onClose={() => setDrawerOpen(false)}
          onOpenLot={(lot) => setSelectedLotId(lot.id)}
          onRemoveWatchlist={handleToggleWatchlist}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={18} color="#34D399" style={{ flexShrink: 0 }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
