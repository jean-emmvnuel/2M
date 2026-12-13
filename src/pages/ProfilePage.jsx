import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  ChevronRight,
  Download,
  HandCoins,
  LogOut,
  PieChart,
  RotateCcw,
  Shield,
  Split,
  Target,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { CURRENCY_LIST } from '../constants/currencies';
import { apiService } from '../services/api';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const QUICK_MODULES = [
  { to: '/accounts', label: 'Comptes & Wallets', icon: Wallet },
  { to: '/allocation', label: 'Répartition revenus', icon: Split },
  { to: '/budgets', label: 'Budgets mensuels', icon: Target },
  { to: '/debts', label: 'Dettes & Prêts', icon: HandCoins },
  { to: '/analytics', label: 'Analytique', icon: PieChart },
  { to: '/notifications', label: 'Rappels & Alertes', icon: Bell },
];

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateAuthUser, logout } = useAuth();
  const {
    accounts,
    transactions,
    vaults,
    allocationRules,
    debts,
    subscriptions,
    budgets,
    notifications,
    prefs,
    updatePrefs,
    resetAllData,
  } = useFinance();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    country: user?.country || 'Côte d’Ivoire',
  });

  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      showToast('Le nom complet est requis', 'error');
      return;
    }
    updateAuthUser(profileForm);
    showToast('Profil mis à jour', 'success');
  };

  const handleExport = () => {
    apiService.exportSnapshot({
      user,
      accounts,
      transactions,
      vaults,
      allocationRules,
      debts,
      subscriptions,
      budgets,
      notifications,
      prefs,
    });
    showToast('Données financières exportées en JSON', 'success');
  };

  const handleLogout = () => {
    logout();
    showToast('Déconnexion effectuée', 'info');
    navigate('/', { replace: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="surface-card flex items-center gap-4 p-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#9810e6]/20 text-xl font-extrabold text-[#c084fc]">
          {(user?.fullName || 'JM')
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-white">{user?.fullName || 'Utilisateur 2M'}</h2>
          <p className="truncate text-xs text-[#817d7d]">{user?.email}</p>
        </div>
      </div>

      {/* Raccourcis modules sur mobile PWA */}
      <div className="surface-card p-4 lg:hidden">
        <h3 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-[#817d7d]">
          Tous les modules
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.to}
                to={m.to}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#1a1919] px-3 py-2.5 text-xs font-medium text-white hover:border-[#9810e6]/40"
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="h-4 w-4 shrink-0 text-[#c084fc]" />
                  <span className="truncate">{m.label}</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#817d7d]" />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form onSubmit={handleSaveProfile} className="surface-card space-y-4 p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#c084fc]" />
            <h3 className="text-sm font-bold text-white">Informations personnelles</h3>
          </div>

          <div>
            <label className="label-text">Nom complet</label>
            <input
              type="text"
              className="input-field"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
            />
          </div>

          <div>
            <label className="label-text">Adresse e-mail</label>
            <input
              type="email"
              className="input-field"
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Téléphone</label>
              <input
                type="text"
                className="input-field"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div>
              <label className="label-text">Pays</label>
              <input
                type="text"
                className="input-field"
                value={profileForm.country}
                onChange={(e) => setProfileForm((p) => ({ ...p, country: e.target.value }))}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            Enregistrer le profil
          </button>
        </form>

        <div className="space-y-5 lg:col-span-6">
          <div className="surface-card space-y-4 p-5">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#c084fc]" />
              <h3 className="text-sm font-bold text-white">Devise &amp; Sécurité</h3>
            </div>

            <div>
              <label className="label-text">Devise d’affichage préférée</label>
              <select
                className="input-field"
                value={prefs?.currency || 'XOF'}
                onChange={(e) => {
                  updatePrefs({ currency: e.target.value });
                  showToast(`Devise changée en ${e.target.value}`, 'success');
                }}
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol}) — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-white/[0.06] pt-1">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-xs font-medium text-white">Mode confidentialité (Masquer les soldes)</p>
                  <p className="text-[11px] text-[#817d7d]">Masque les montants sensibles sur tous les écrans</p>
                </div>
                <button
                  type="button"
                  onClick={() => updatePrefs({ hideBalance: !prefs?.hideBalance })}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    prefs?.hideBalance ? 'bg-[#9810e6]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      prefs?.hideBalance ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-xs font-medium text-white">Simulation verrouillage PIN</p>
                  <p className="text-[11px] text-[#817d7d]">Confirmation requise sur les actions sensibles</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updatePrefs({
                      security: { ...prefs.security, pinEnabled: !prefs?.security?.pinEnabled },
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    prefs?.security?.pinEnabled ? 'bg-[#9810e6]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      prefs?.security?.pinEnabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="surface-card space-y-3 p-5">
            <h3 className="text-sm font-bold text-white">Données &amp; Session</h3>

            <button type="button" onClick={handleExport} className="btn-secondary w-full justify-start">
              <Download className="h-4 w-4 text-[#c084fc]" />
              Exporter mes données financières (JSON)
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-secondary w-full justify-start"
            >
              <RotateCcw className="h-4 w-4 text-amber-400" />
              Réinitialiser les données de démo
            </button>

            <button type="button" onClick={handleLogout} className="btn-danger w-full justify-start">
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAllData();
          showToast('Données de démo restaurées', 'success');
        }}
        title="Réinitialiser les données"
        message="Cette action restaurera tous les comptes, transactions, coffres, dettes et abonnements aux valeurs initiales."
        confirmLabel="Réinitialiser"
        cancelLabel="Annuler"
      />
    </motion.div>
  );
}
