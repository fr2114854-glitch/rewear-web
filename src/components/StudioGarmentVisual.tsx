import { useState } from 'react';

interface StudioGarmentVisualProps {
  imageUrl?: string;
  illustrationKey?: 'polo' | 'corduroy' | 'culottes' | 'bomber' | 'totebag';
  alt: string;
  className?: string;
}

function GarmentSvg({
  variant = 'polo',
}: {
  variant?: 'polo' | 'corduroy' | 'culottes' | 'bomber' | 'totebag';
}) {
  if (variant === 'totebag') {
    return (
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        role="img"
        aria-label="Ilustrasi studio tote bag kanvas sage earth"
      >
        <defs>
          <linearGradient id="toteBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F3EC" />
            <stop offset="100%" stopColor="#E9E4D8" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="url(#toteBg)" />
        <g transform="translate(55, 58)">
          <path
            d="M60 90 C60 12, 130 12, 130 90"
            fill="none"
            stroke="#4A5D4F"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M24 90 L166 90 L176 266 L14 266 Z"
            fill="#667A6B"
            stroke="#3C4E40"
            strokeWidth="2.5"
          />
          <rect
            x="50"
            y="138"
            width="90"
            height="68"
            rx="2"
            fill="#5B6E60"
            stroke="#3C4E40"
            strokeWidth="1.5"
          />
          <line
            x1="28"
            y1="104"
            x2="162"
            y2="104"
            stroke="#415346"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        </g>
      </svg>
    );
  }

  if (variant === 'corduroy') {
    return (
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        role="img"
        aria-label="Ilustrasi studio overshirt corduroy"
      >
        <defs>
          <linearGradient id="cordBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4F0E8" />
            <stop offset="100%" stopColor="#E9E3D7" />
          </linearGradient>
          <pattern
            id="ribTexture"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="#684E3B"
              strokeOpacity="0.16"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <rect width="300" height="400" fill="url(#cordBg)" />
        <g transform="translate(30, 72)">
          <path
            d="M84 18 L120 8 L156 18 L206 42 L228 148 L194 156 L178 86 L178 232 L62 232 L62 86 L46 156 L12 148 L34 42 Z"
            fill="#7D5E47"
            stroke="#59402E"
            strokeWidth="2"
          />
          <path
            d="M84 18 L120 8 L156 18 L206 42 L228 148 L194 156 L178 86 L178 232 L62 232 L62 86 L46 156 L12 148 L34 42 Z"
            fill="url(#ribTexture)"
          />
          <path d="M90 18 L120 42 L150 18 L120 8 Z" fill="#634834" />
          <line
            x1="120"
            y1="40"
            x2="120"
            y2="232"
            stroke="#523A28"
            strokeWidth="2"
          />
          <rect
            x="74"
            y="78"
            width="32"
            height="36"
            rx="3"
            fill="#72543E"
            stroke="#523A28"
            strokeWidth="1.5"
          />
          <rect
            x="134"
            y="78"
            width="32"
            height="36"
            rx="3"
            fill="#72543E"
            stroke="#523A28"
            strokeWidth="1.5"
          />
          {[56, 94, 134, 174, 212].map((y) => (
            <circle key={y} cx="120" cy={y} r="3.5" fill="#D9C5A8" />
          ))}
        </g>
      </svg>
    );
  }

  if (variant === 'culottes') {
    return (
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        role="img"
        aria-label="Ilustrasi studio kulot linen warm oat"
      >
        <defs>
          <linearGradient id="culBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F3EE" />
            <stop offset="100%" stopColor="#EAE5DA" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="url(#culBg)" />
        <g transform="translate(55, 76)">
          <rect
            x="45"
            y="8"
            width="100"
            height="18"
            rx="3"
            fill="#C7B9A1"
            stroke="#9C8D74"
            strokeWidth="1.5"
          />
          <path
            d="M45 26 L145 26 L168 236 L104 236 L95 104 L86 236 L22 236 Z"
            fill="#D7CCB8"
            stroke="#A5967E"
            strokeWidth="2"
          />
          <line
            x1="66"
            y1="26"
            x2="52"
            y2="234"
            stroke="#B4A58D"
            strokeWidth="1.5"
          />
          <line
            x1="124"
            y1="26"
            x2="138"
            y2="234"
            stroke="#B4A58D"
            strokeWidth="1.5"
          />
          <circle cx="95" cy="17" r="3" fill="#6F6049" />
        </g>
      </svg>
    );
  }

  if (variant === 'bomber') {
    return (
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        role="img"
        aria-label="Ilustrasi studio jaket bomber forest moss"
      >
        <defs>
          <linearGradient id="bomBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3F2EC" />
            <stop offset="100%" stopColor="#E5E6DF" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="url(#bomBg)" />
        <g transform="translate(30, 72)">
          <path
            d="M86 22 Q120 34 154 22 L204 44 L224 152 L190 160 L176 92 L176 226 L64 226 L64 92 L50 160 L16 152 L36 44 Z"
            fill="#465A4B"
            stroke="#2E3D32"
            strokeWidth="2"
          />
          <path
            d="M86 22 Q120 34 154 22 L148 34 Q120 44 92 34 Z"
            fill="#324136"
          />
          <rect x="64" y="212" width="112" height="14" rx="2" fill="#324136" />
          <line
            x1="120"
            y1="38"
            x2="120"
            y2="226"
            stroke="#CBD3CC"
            strokeWidth="2.5"
            strokeDasharray="4 2"
          />
          <path
            d="M76 146 L98 176"
            stroke="#2E3D32"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M164 146 L142 176"
            stroke="#2E3D32"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Ilustrasi studio kaos polo garis olive"
    >
      <defs>
        <linearGradient id="poloBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5F3EC" />
          <stop offset="100%" stopColor="#EAE7DD" />
        </linearGradient>
        <pattern
          id="poloStripe"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="8" fill="#59705D" />
          <rect y="8" width="16" height="8" fill="#F0ECE1" />
        </pattern>
      </defs>
      <rect width="300" height="400" fill="url(#poloBg)" />
      <g transform="translate(30, 76)">
        <path
          d="M86 18 L120 12 L154 18 L208 48 L194 102 L168 92 L168 224 L72 224 L72 92 L46 102 L32 48 Z"
          fill="url(#poloStripe)"
          stroke="#3E5042"
          strokeWidth="2"
        />
        <path d="M88 18 L120 44 L152 18 L120 12 Z" fill="#415545" />
        <rect x="114" y="34" width="12" height="36" rx="2" fill="#415545" />
        <circle cx="120" cy="45" r="2.5" fill="#F3EFE4" />
        <circle cx="120" cy="59" r="2.5" fill="#F3EFE4" />
      </g>
    </svg>
  );
}

export function StudioGarmentVisual({
  imageUrl,
  illustrationKey = 'polo',
  alt,
  className = '',
}: StudioGarmentVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`h-full w-full overflow-hidden bg-[#F2EFE8] ${className}`}>
      <GarmentSvg variant={illustrationKey} />
    </div>
  );
}
