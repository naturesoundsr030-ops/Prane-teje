import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:right-auto sm:max-w-sm z-40 flex items-center gap-2.5 rounded-xl border border-clay/40 bg-canvas/95 px-3.5 py-2.5 text-xs font-medium text-ink shadow-md backdrop-blur-md"
    >
      <WifiOff className="size-4 shrink-0 text-sagedeep" aria-hidden="true" />
      <span>
        Modaliteti Offline — Ushtrimet dhe shënimet ruhen lokalisht.
      </span>
    </div>
  );
};
