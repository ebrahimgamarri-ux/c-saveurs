import { useState } from 'react';
import { MonitorDown, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded border border-[#14532D] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#14532D] hover:text-[#FBF9F5] whitespace-nowrap shrink-0"
      >
        <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isIOS ? 'Installer sur iOS' : 'Installer sur Windows'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4"
        >
          <div className="w-full max-w-md border border-[#DFD8CA] bg-[#FBF9F5] p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4 border-b border-[#DFD8CA] pb-3">
              <h2
                id="install-guide-title"
                className="font-serif text-2xl font-semibold text-[#1C1917]"
              >
                {isIOS
                  ? 'Installer Saveurs Antique sur iPhone / iPad'
                  : 'Installer Saveurs Antique sur Windows'}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer la fenêtre"
                className="cursor-pointer p-1 text-[#57534E] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[#57534E]">
                <li>1. Ouvrez le bouton Partager dans la barre Safari.</li>
                <li>2. Sélectionnez « Sur l’écran d’accueil ».</li>
                <li>3. Confirmez pour lancer Saveurs Antique en plein écran.</li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#57534E]">
                <p>
                  Pour installer l’application directement sur votre Bureau Windows en 10
                  secondes :
                </p>
                <ol className="space-y-1.5 text-[#1C1917]">
                  <li>1. Ouvrez l’application dans Microsoft Edge ou Google Chrome (hors cadre d’aperçu).</li>
                  <li>2. Cliquez sur le menu ⋮ (ou ⋯) en haut à droite.</li>
                  <li>3. Choisissez « Applications » → « Installer ce site en tant qu’application ».</li>
                </ol>
                <p className="text-xs text-[#57534E]">
                  L’application fonctionnera ensuite dans sa propre fenêtre Windows et même sans
                  connexion Internet, avec votre Carnet conservé localement.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[38px] cursor-pointer rounded bg-[#14532D] px-4 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#0F3F22]"
              >
                Compris
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex items-center gap-2 border border-[#78350F] bg-[#F3EFE6] px-3.5 py-2 text-xs font-medium text-[#78350F] shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Mode hors ligne — Données locales actives</span>
    </div>
  );
}
