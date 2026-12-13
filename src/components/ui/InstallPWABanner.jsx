import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Modal } from './Modal';

export function InstallPWABanner() {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  if (isInstalled || dismissed) return null;
  if (!canInstall && !isIOS) return null;

  return (
    <>
      <div className="surface-card mb-4 flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)]">
            <Smartphone className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">Installer l’application 2M</p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {isIOS
                ? 'Ajoutez 2M à l’écran d’accueil de votre iPhone.'
                : 'Accès hors ligne instantané en mode application.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isIOS ? (
            <button
              type="button"
              onClick={() => setIosGuideOpen(true)}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              Guide iOS
            </button>
          ) : (
            <button
              type="button"
              onClick={promptInstall}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Installer
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-lg p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Fermer la bannière"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Modal
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        title="Installer 2M sur iPhone & iPad"
        subtitle="Guide d’installation manuel Safari"
      >
        <div className="space-y-4 text-sm text-[var(--text-secondary)]">
          <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-blue-soft)] text-[var(--brand-blue)]">
              <Share className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">1. Touchez le bouton Partager</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Ouvrez 2M dans Safari, puis touchez l’icône Partager en bas de votre écran.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-blue-soft)] text-[var(--brand-blue)]">
              <PlusSquare className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">2. Sélectionnez « Sur l’écran d’accueil »</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Faites défiler le menu et touchez « Sur l’écran d’accueil », puis validez « Ajouter ».
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIosGuideOpen(false)}
            className="btn-primary w-full"
          >
            Compris
          </button>
        </div>
      </Modal>
    </>
  );
}
