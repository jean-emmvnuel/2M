/**
 * NestJS-ready API client boundary.
 *
 * When connecting to a real NestJS backend, replace the localStorage mock
 * handlers below with `fetch(`${API_BASE_URL}/...`)` calls using the same
 * method signatures and response contracts.
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function simulateLatency(ms = 120) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const apiService = {
  async healthCheck() {
    await simulateLatency(50);
    return { status: 'ok', mode: 'local-persistence', targetApi: API_BASE_URL };
  },

  exportSnapshot(state) {
    const payload = {
      app: '2M — Money Management',
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `2m-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};
