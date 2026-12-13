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
      <div className="surface-card mb-4 flex items-center justify-between gap-3 border-[#9810e6]/30 bg-[#9810e6]/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9810e6] text-white">
            <Smartphone className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Installer l’application 2M</p>
            <p className="text-[11px] text-[#a8a3a3]">
              {isIOS
                ? 'Ajoutez 2M à l’écran d’accueil de votre iPhone pour une expérience native.'
                : 'Installez 2M pour un accès hors ligne instantané et en plein écran.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isIOS ? (
            <button
              type="button"
              onClick={() => setIosGuideOpen(true)}
              className="rounded-xl bg-[#9810e6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#a82df0]"
            >
              Guide iOS
            </button>
          ) : (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#9810e6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#a82df0]"
            >
              <Download className="h-3.5 w-3.5" />
              Installer
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-lg p-1 text-[#817d7d] hover:text-white"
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
        <div className="space-y-4 text-sm text-[#a8a3a3]">
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#1a1919] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9810e6]/20 text-[#c084fc]">
              <Share className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-white">1. Touchez le bouton Partager</p>
              <p className="mt-0.5 text-xs text-[#817d7d]">
                Ouvrez 2M dans Safari, puis touchez l’icône Partager en bas de votre écran.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#1a1919] p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9810e6]/20 text-[#c084fc]">
              <PlusSquare className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-white">2. Sélectionnez « Sur l’écran d’accueil »</p>
              <p className="mt-0.5 text-xs text-[#817d7d]">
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
