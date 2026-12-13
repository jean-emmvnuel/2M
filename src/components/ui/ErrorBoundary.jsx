import React from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { Mascot2M } from './Mascot2M';
import { readStorage, STORAGE_KEYS } from '../../services/storage';
import { apiService } from '../../services/api';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Erreur inattendue' };
  }

  handleEmergencyExport = () => {
    const saved = readStorage(STORAGE_KEYS.STATE, null);
    if (saved) {
      apiService.exportSnapshot(saved);
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-primary)] px-4 py-8 text-[var(--text-primary)]">
        <div className="surface-card w-full max-w-md p-6 text-center sm:p-8">
          <Mascot2M mood="error" className="mx-auto h-24 w-24" />
          <h1 className="mt-4 text-xl font-bold tracking-tight">
            Oups, un imprévu est survenu
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Pas d’inquiétude : vos données financières enregistrées localement sont intactes. Vous pouvez recharger l’application ou exporter une sauvegarde immédiate.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary w-full"
            >
              <RefreshCw className="h-4 w-4" />
              Recharger l’application
            </button>
            <button
              type="button"
              onClick={this.handleEmergencyExport}
              className="btn-secondary w-full"
            >
              <Download className="h-4 w-4" />
              Sauvegarder mes données (JSON)
            </button>
          </div>
        </div>
      </div>
    );
  }
}
