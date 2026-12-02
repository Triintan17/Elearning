import React, { useState, useEffect } from 'react';
import { UserRole } from '../types/index.ts';

interface UserAvatarProps {
  src?: string;
  name: string;
  role?: UserRole;
  className?: string;
  sizeClass?: string;
  roundedClass?: string;
}

const ROLE_GRADIENTS: Record<UserRole, string> = {
  siswa: 'from-orange-500 to-amber-500 text-white',
  guru: 'from-emerald-600 to-teal-600 text-white',
  wali: 'from-indigo-600 to-violet-600 text-white',
};

function extractInitials(name: string): string {
  const cleaned = (name || 'NE')
    .replace(/^(dra\.|dr\.|bpk\.|ibu|ust\.|drs\.)\s*/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  role = 'siswa',
  className = '',
  sizeClass = 'w-10 h-10',
  roundedClass = 'rounded-xl',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`${sizeClass} ${roundedClass} bg-gradient-to-br ${ROLE_GRADIENTS[role]} flex items-center justify-center font-display font-bold text-xs tracking-tight shrink-0 select-none ${className}`}
      >
        {extractInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} ${roundedClass} object-cover shrink-0 ${className}`}
    />
  );
};
