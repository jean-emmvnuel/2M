import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileHeader } from '../components/layout/MobileHeader';
import { BottomNav } from '../components/layout/BottomNav';
import { InstallPWABanner } from '../components/ui/InstallPWABanner';
import { OfflineBanner } from '../components/ui/OfflineBanner';
import { TransactionFormModal } from '../components/transactions/TransactionFormModal';
import { useFinance } from '../context/FinanceContext';

export function AppLayout() {
  const { quickTxModal, closeQuickTx } = useFinance();

  return (
    <div className="flex min-h-dvh bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-safe-nav sm:px-6 lg:pb-10">
          <OfflineBanner />
          <InstallPWABanner />
          <Outlet />
        </main>
      </div>

      <BottomNav />

      <TransactionFormModal
        open={quickTxModal.open}
        onClose={closeQuickTx}
        defaultType={quickTxModal.defaultType}
        editTx={quickTxModal.editTx}
      />
    </div>
  );
}
