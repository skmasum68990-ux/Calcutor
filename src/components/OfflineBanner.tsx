import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 inline-flex items-center gap-2 rounded-xl bg-[#0b4d30] px-3.5 py-2 text-xs font-semibold text-white shadow-lg border border-white/15"
      role="status"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#a9e8c3]" />
      অফলাইন মোড — আপনার সব হিসাব নিরাপদ আছে
    </div>
  );
};
