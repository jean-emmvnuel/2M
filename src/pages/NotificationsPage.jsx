import React from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Check,
  CheckCheck,
  HandCoins,
  PiggyBank,
  Repeat,
  Sparkles,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeDate } from '../utils/formatters';
import { EmptyState } from '../components/ui/EmptyState';

const TYPE_META = {
  subscription: { icon: Repeat, color: 'text-[var(--brand-blue)] bg-[var(--brand-blue-soft)]' },
  budget: { icon: AlertTriangle, color: 'text-amber-400 bg-amber-500/15' },
  debt: { icon: HandCoins, color: 'text-red-400 bg-red-500/15' },
  milestone: { icon: Sparkles, color: 'text-emerald-400 bg-emerald-500/15' },
  savings: { icon: PiggyBank, color: 'text-cyan-400 bg-cyan-500/15' },
};

export function NotificationsPage() {
  const {
    notifications,
    prefs,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    updatePrefs,
  } = useFinance();
  const { showToast } = useToast();

  const togglePref = (key) => {
    updatePrefs({
      notifications: {
        ...prefs.notifications,
        [key]: !prefs.notifications[key],
      },
    });
    showToast('Préférence de rappel mise à jour', 'info');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Rappels &amp; Alertes</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Anticipez vos renouvellements, échéances de dettes et seuils budgétaires
          </p>
        </div>

        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              showToast('Toutes les notifications marquées comme lues', 'success');
            }}
            className="btn-secondary py-2 text-xs"
          >
            <CheckCheck className="h-4 w-4 text-[var(--brand-blue)]" />
            Tout marquer lu
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Vous êtes à jour"
          description="Aucune notification ou alerte active pour le moment."
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => {
            const meta = TYPE_META[n.type] || TYPE_META.savings;
            const Icon = meta.icon;
            return (
              <div
                key={n.id}
                className={`surface-card flex items-start justify-between gap-3 p-4 transition-colors ${
                  !n.read ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{n.title}</h3>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-[var(--brand-blue)]" />}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{n.message}</p>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{formatRelativeDate(n.date)}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-white/5 hover:text-emerald-400"
                      aria-label="Marquer comme lu"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotification(n.id)}
                    className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-white/5 hover:text-red-400"
                    aria-label="Supprimer la notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="surface-card p-5">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">Préférences de rappels</h3>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Choisissez les alertes financières locales à activer
        </p>

        <div className="mt-4 divide-y divide-[var(--border-subtle)]">
          {[
            { key: 'subscriptions', label: 'Rappels de renouvellement d’abonnements' },
            { key: 'debts', label: 'Rappels d’échéances de dettes' },
            { key: 'savings', label: 'Rappels d’épargne' },
            { key: 'budgets', label: 'Alertes de budgets mensuels' },
            { key: 'milestones', label: 'Paliers et objectifs atteints' },
          ].map((item) => {
            const enabled = Boolean(prefs?.notifications?.[item.key]);
            return (
              <div key={item.key} className="flex items-center justify-between py-3">
                <span className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">{item.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePref(item.key)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    enabled ? 'bg-[var(--brand-blue)]' : 'bg-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
