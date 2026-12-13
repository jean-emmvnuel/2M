import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, Wallet, PieChart } from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const HIGHLIGHTS = [
  { icon: Wallet, title: 'Portefeuilles unifiés', desc: 'Banque, Espèces, Wave, Orange & MTN MoMo au même endroit.' },
  { icon: PieChart, title: 'Répartition intelligente', desc: 'Divisez automatiquement chaque revenu vers vos coffres et budgets.' },
  { icon: ShieldCheck, title: 'Privé & Hors ligne', desc: 'PWA installable avec persistance locale instantanée.' },
];

export function WelcomePage() {
  const navigate = useNavigate();
  const { enterDemo } = useAuth();
  const { showToast } = useToast();

  const handleDemo = () => {
    enterDemo();
    showToast('Bienvenue dans l’espace démo 2M', 'success');
    navigate('/dashboard', { replace: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <Logo size="lg" showSubtitle />
        <Link
          to="/login"
          className="rounded-xl border border-white/10 bg-[#222020] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#292727]"
        >
          Connexion
        </Link>
      </div>

      <div className="surface-card p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#9810e6]/30 bg-[#9810e6]/15 px-3 py-1 text-xs font-medium text-[#d8b4fe]">
          <Sparkles className="h-3.5 w-3.5" />
          FinTech Personnelle Nouvelle Génération
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Maîtrisez chaque franc avec <span className="text-[#9810e6]">clarté.</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#a8a3a3]">
          Organisez vos revenus, contrôlez vos budgets mensuels, développez vos coffres d’épargne, suivez vos dettes et anticipez vos abonnements.
        </p>

        <div className="mt-6 space-y-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-[#1a1919] p-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9810e6]/15 text-[#c084fc]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                  <p className="mt-0.5 text-xs text-[#817d7d]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <button type="button" onClick={handleDemo} className="btn-primary w-full">
            Lancer l’espace démo
            <ArrowRight className="h-4 w-4" />
          </button>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/register" className="btn-secondary text-center">
              Créer un compte
            </Link>
            <Link to="/login" className="btn-secondary text-center">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
