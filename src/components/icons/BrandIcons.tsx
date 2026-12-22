import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  duotone?: boolean;
  'aria-hidden'?: boolean;
}

const baseProps = (size: number, className?: string, style?: React.CSSProperties) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  className,
  style,
  'aria-hidden': true as const,
});

/* ---- Domain Duotone Icons (Flaticon-inspired outline + warm peach tint) ---- */

export const IconHome: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 10.5 12 4l7.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z" fill={duotone ? '#FFB88C55' : 'none'} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="M9.5 20.5v-5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5" stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const IconTeam: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="9" cy="7.6" r="3.1" fill={duotone ? '#FFB88C66' : 'none'} stroke="currentColor" strokeWidth="1.65" />
    <path d="M3.5 19v-1.4a4.2 4.2 0 0 1 4.2-4.2h2.6a4.2 4.2 0 0 1 4.2 4.2V19z" fill={duotone ? '#FFB88C55' : 'none'} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="M15.9 5.3a2.9 2.9 0 1 1 0 5.8m2 2.3a3.6 3.6 0 0 1 3.6 3.6v2h-4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconChat: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-6L7 21v-3.5H6A2.5 2.5 0 0 1 3.5 15V7A2.5 2.5 0 0 1 6 4.5Z" fill={duotone ? '#FFB88C55' : 'none'} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="M8 9h8m-8 3.5h5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const IconBusinessConsultancy: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <rect x="3" y="7" width="18" height="13" rx="3" fill="#FFB88C" fillOpacity="0.34" />
    )}
    <rect x="3" y="7" width="18" height="13" rx="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="M8.5 7V5.5A2 2 0 0 1 10.5 3.5h3a2 2 0 0 1 2 2V7" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M3 12.5h18" stroke="currentColor" strokeWidth="1.5" />
    <rect x="10.25" y="11" width="3.5" height="3" rx="0.8" fill={duotone ? '#F07816' : 'none'} stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const IconCorporateGifts: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <>
        <rect x="4" y="10.5" width="16" height="10" rx="2" fill="#FFB88C" fillOpacity="0.38" />
        <rect x="2.75" y="7.5" width="18.5" height="3.2" rx="1.2" fill="#F07816" fillOpacity="0.22" />
      </>
    )}
    <rect x="4" y="10.5" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.65" />
    <rect x="2.75" y="7.2" width="18.5" height="3.3" rx="1.2" stroke="currentColor" strokeWidth="1.65" />
    <path d="M12 7.2v13.3" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 7.2c-1.8 0-4.2-.8-4.2-2.6A1.8 1.8 0 0 1 9.6 2.8c1.5 0 2.4 2.1 2.4 4.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 7.2c1.8 0 4.2-.8 4.2-2.6a1.8 1.8 0 0 0-1.8-1.8c-1.5 0-2.4 2.1-2.4 4.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const IconArtistManagement: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <rect x="9" y="3" width="6" height="10.5" rx="3" fill="#FFB88C" fillOpacity="0.45" />
    )}
    <rect x="9" y="3" width="6" height="10.5" rx="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M12 18v3M8.5 21h7" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M18.5 4.2l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55.55-1.35Z" fill="#F07816" />
  </svg>
);

export const IconBrandPromotions: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M4.5 9.8h4l8.8-4.5v13.4l-8.8-4.5h-4a1.5 1.5 0 0 1-1.5-1.5v-1.4a1.5 1.5 0 0 1 1.5-1.5Z" fill="#FFB88C" fillOpacity="0.38" />
    )}
    <path d="M4.5 9.8h4l8.8-4.5v13.4l-8.8-4.5h-4a1.5 1.5 0 0 1-1.5-1.5v-1.4a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="M8.5 9.8v4.4M7.2 14.2l1.2 4.3a1 1 0 0 0 1.25.7l1-.3a1 1 0 0 0 .68-1.22l-.93-3.18" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 9.2c.9.9.9 4.7 0 5.6" stroke="#F07816" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const IconEventManagement: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M4 9.5h16V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9.5Z" fill="#FFB88C" fillOpacity="0.32" />
    )}
    <rect x="3.5" y="5" width="17" height="16" rx="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="M3.5 9.8h17M8 3v3.5M16 3v3.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="m12 12.2 1.05 2.13 2.35.34-1.7 1.66.4 2.34L12 17.56l-2.1 1.11.4-2.34-1.7-1.66 2.35-.34L12 12.2Z" fill={duotone ? '#F07816' : 'none'} fillOpacity={duotone ? '0.28' : '0'} stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
  </svg>
);

export const IconTableBooking: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M5 13.5a7 7 0 0 1 14 0H5Z" fill="#FFB88C" fillOpacity="0.4" />
    )}
    <path d="M5 13.5a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M3 13.5h18M4.5 17.5h15M12 4.5v2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const IconCalendar: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && <path d="M3.5 9.5h17V7a3 3 0 0 0-3-3h-11a3 3 0 0 0-3 3v2.5Z" fill="#FFB88C" fillOpacity="0.42" />}
    <rect x="3.5" y="4.5" width="17" height="16" rx="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <circle cx="8.5" cy="13.8" r="1.1" fill="#F07816" />
    <circle cx="12" cy="13.8" r="1.1" fill="currentColor" opacity="0.5" />
    <circle cx="15.5" cy="13.8" r="1.1" fill="currentColor" opacity="0.5" />
  </svg>
);

export const IconLocation: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M12 21s6.5-5.7 6.5-10.7a6.5 6.5 0 1 0-13 0C5.5 15.3 12 21 12 21Z" fill="#FFB88C" fillOpacity="0.38" />
    )}
    <path d="M12 21s6.5-5.7 6.5-10.7a6.5 6.5 0 1 0-13 0C5.5 15.3 12 21 12 21Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <circle cx="12" cy="10.2" r="2.5" fill={duotone ? '#F07816' : 'none'} fillOpacity={duotone ? '0.25' : '0'} stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const IconBusinessGrowth: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M4 19.5V14h3.8v5.5H4Zm6.1 0V10.5H14v9h-3.9Zm6.1 0V6.5H20v13h-3.8Z" fill="#FFB88C" fillOpacity="0.38" />
    )}
    <path d="M3.5 19.5h17" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M5 19.5v-5h3v5M10.5 19.5v-8.5h3v8.5M16 19.5v-12h3v12" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
    <path d="M4.5 11.2 9.8 7l3.2 2.4L19 4" stroke="#F07816" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.8 4H19v3.2" stroke="#F07816" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconStrategy: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && <circle cx="12" cy="12" r="8.5" fill="#FFB88C" fillOpacity="0.3" />}
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.65" />
    <circle cx="12" cy="12" r="4.6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.2" />
    <circle cx="12" cy="12" r="1.8" fill="#F07816" />
    <path d="M16.5 7.5 20.5 3.5M18 3.5h2.5V6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconContact: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && <rect x="3" y="5.5" width="18" height="13" rx="3" fill="#FFB88C" fillOpacity="0.34" />}
    <rect x="3" y="5.5" width="18" height="13" rx="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="m4.5 7.5 6.4 4.8a1.9 1.9 0 0 0 2.2 0l6.4-4.8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconAppointment: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && <circle cx="16.8" cy="16.2" r="4.5" fill="#FFB88C" fillOpacity="0.48" />}
    <path d="M11.5 20H6.5a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M3.5 9.2h16M7.8 2.8v3M15.2 2.8v3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <circle cx="16.8" cy="16.2" r="4.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M16.8 14v2.3l1.6 1" stroke="#F07816" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const IconVision: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && (
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z" fill="#FFB88C" fillOpacity="0.34" />
    )}
    <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" fill={duotone ? '#F07816' : 'none'} fillOpacity={duotone ? '0.28' : '0'} stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const IconMission: React.FC<IconProps> = ({ size = 24, className, duotone = true }) => (
  <svg {...baseProps(size, className)}>
    {duotone && <path d="M5 4h11l-1.8 4 1.8 4H5V4Z" fill="#FFB88C" fillOpacity="0.45" />}
    <path d="M5 20.5V4h12l-2 4.2 2 4.2H5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="5" cy="20.5" r="0.8" fill="#F07816" />
  </svg>
);

/* ---- Minimal Consistent UI Glyphs ---- */

export const IconArrowRight: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 12h15M13.5 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19.5 12h-15M10.5 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconChevronDown: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconMenu: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 7h16M4 12h16M4 17h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 12.5 9.5 17 19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconClock: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.65" />
    <path d="M12 7.5v4.8l3.2 1.8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

export const IconPhone: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6.6 3.5h2.7l1.3 4-2 1.8a12.5 12.5 0 0 0 6.1 6.1l1.8-2 4 1.3v2.7A2.1 2.1 0 0 1 18.4 19.5C10.5 19.5 4.5 13.5 4.5 5.6A2.1 2.1 0 0 1 6.6 3.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
  </svg>
);

export const IconShield: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3 5 6v5.5c0 4.6 3 8.1 7 9.5 4-1.4 7-4.9 7-9.5V6l-7-3Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="m9 12 2.2 2.2L15.5 10" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSearch: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
    <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const IconEdit: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="m13.5 8.5 3 3" stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const IconTrash: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 7h15M9 7V4.5h6V7M7.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h4.4a1.5 1.5 0 0 0 1.5-1.4l.8-12" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconUpload: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M4.5 16v2.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V16" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconRefresh: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSettings: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.65" />
    <path d="M19.4 15a1.6 1.6 0 0 0 .32 1.76l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.6 1.6 0 0 0 15 19.4a1.6 1.6 0 0 0-1 .57 1.6 1.6 0 0 0-.38 1.03V21a2 2 0 1 1-4 0v-.09a1.6 1.6 0 0 0-1.08-1.51 1.6 1.6 0 0 0-1.76.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.6 1.6 0 0 0 4.6 15a1.6 1.6 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.6 1.6 0 0 0 4.6 8.92a1.6 1.6 0 0 0-.32-1.76l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.6 1.6 0 0 0 1.76.32H9a1.6 1.6 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.6 1.6 0 0 0 1 1.51 1.6 1.6 0 0 0 1.76-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.32 1.76V9c.15.6.68 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.6 1.6 0 0 0-1.51 1Z" stroke="currentColor" strokeWidth="1.45" />
  </svg>
);

export const IconDashboard: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.65" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.65" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.65" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const IconInbox: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 13h4l1.5 2.5h4L15.5 13h4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.6 5h12.8a2 2 0 0 1 1.9 1.4L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l.7-6.6A2 2 0 0 1 5.6 5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
  </svg>
);

export const IconLogOut: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M9.5 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3.5M14.5 16.5 19 12l-4.5-4.5M19 12H9" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconImage: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.65" />
    <circle cx="8.8" cy="9.3" r="1.4" fill="currentColor" />
    <path d="m4.5 16.8 4.8-4.5 3.6 3.2 2.8-2.6 4 3.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconAlert: React.FC<IconProps> = ({ size = 18, className, style }) => (
  <svg {...baseProps(size, className, style)}>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.65" />
    <path d="M12 8v4.5M12 16h.01" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const IconExternal: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M14 4.5h5.5V10M19.5 4.5 10.5 13.5M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ServiceIcon: React.FC<{ iconKey: string; size?: number; className?: string }> = ({
  iconKey,
  size = 24,
  className,
}) => {
  switch (iconKey) {
    case 'gifts':
      return <IconCorporateGifts size={size} className={className} />;
    case 'artist':
      return <IconArtistManagement size={size} className={className} />;
    case 'promotions':
      return <IconBrandPromotions size={size} className={className} />;
    case 'table_booking':
      return <IconTableBooking size={size} className={className} />;
    case 'events':
      return <IconEventManagement size={size} className={className} />;
    case 'strategy':
      return <IconStrategy size={size} className={className} />;
    case 'growth':
      return <IconBusinessGrowth size={size} className={className} />;
    case 'consultancy':
    default:
      return <IconBusinessConsultancy size={size} className={className} />;
  }
};
