interface Props {
  assetKey: string;
  name: string;
  subtitle?: string;
  themeColor?: string;
  compact?: boolean;
}

/**
 * 未放置真人剧照时的定制仙侠水墨金线意象画（替代简陋单字圆圈，含太古真龙、九尾狐、黑蛟与人物剪影）
 */
export function XianxiaFallbackArt({
  assetKey,
  name,
  subtitle,
  themeColor = '#d8ad58',
  compact = false,
}: Props) {
  const isDragon = assetKey.includes('dragon');
  const isFox = assetKey.includes('fox');
  const isBeast = assetKey.includes('abyss') || assetKey.includes('beast');

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 32%, ${themeColor}33 0%, rgba(10, 15, 28, 0.92) 72%)`,
      }}
    >
      {/* 古风星轨背景环 */}
      <svg
        viewBox="0 0 240 280"
        className="h-full w-full opacity-95"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`halo_${assetKey}`} cx="50%" cy="38%" r="48%">
            <stop offset="0%" stopColor={themeColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={themeColor} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="112" r="88" fill={`url(#halo_${assetKey})`} />
        <circle
          cx="120"
          cy="112"
          r="72"
          fill="none"
          stroke={themeColor}
          strokeOpacity="0.32"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="120"
          cy="112"
          r="56"
          fill="none"
          stroke={themeColor}
          strokeOpacity="0.22"
          strokeWidth="0.8"
        />

        {isDragon ? (
          /* 盘云太古东方苍龙剪影与炽目 */
          <g fill="none" stroke={themeColor} strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M42 208 C56 164, 92 174, 108 144 C124 114, 72 106, 86 78 C98 54, 148 52, 166 76 C182 96, 154 128, 178 156 C198 178, 174 214, 144 226"
              strokeWidth="9"
              strokeOpacity="0.85"
            />
            <path
              d="M114 58 L104 34 M134 56 L142 32 M156 68 L184 56 M166 84 L196 80"
              strokeWidth="3"
              strokeOpacity="0.9"
            />
            <circle cx="132" cy="76" r="4.5" fill="#fef08a" stroke="none" />
            <circle cx="148" cy="78" r="3.5" fill="#38bdf8" stroke="none" />
          </g>
        ) : isFox ? (
          /* 九尾赤狐妖尾焰剪影 */
          <g fill="none" stroke={themeColor} strokeLinecap="round">
            {[-45, -30, -15, 0, 15, 30, 45].map((deg, idx) => (
              <path
                key={idx}
                d="M120 190 Q120 120 120 62"
                strokeWidth="4.5"
                strokeOpacity={0.35 + (idx % 3) * 0.2}
                transform={`rotate(${deg} 120 190)`}
              />
            ))}
            <path
              d="M92 118 L104 82 L116 106 L124 106 L136 82 L148 118 Q120 146 92 118 Z"
              fill={themeColor}
              fillOpacity="0.32"
              strokeWidth="2.5"
            />
            <circle cx="109" cy="116" r="3" fill="#fef08a" stroke="none" />
            <circle cx="131" cy="116" r="3" fill="#fef08a" stroke="none" />
          </g>
        ) : isBeast ? (
          /* 玄冥黑蛟/荒冢大妖剪影 */
          <g fill="none" stroke={themeColor} strokeLinecap="round">
            <path
              d="M52 214 Q96 150 120 120 Q144 90 188 148 Q154 188 192 222"
              strokeWidth="10"
              strokeOpacity="0.72"
            />
            <path d="M98 102 L82 68 M142 102 L158 68" strokeWidth="4" />
            <circle cx="110" cy="112" r="4" fill="#38bdf8" stroke="none" />
            <circle cx="130" cy="112" r="4" fill="#38bdf8" stroke="none" />
          </g>
        ) : (
          /* 仙侠古装人物水墨意象剪影（飘带 + 冠笄 + 佩剑/法器） */
          <g>
            {/* 头部与发髻 */}
            <circle cx="120" cy="86" r="21" fill="#0f172a" stroke={themeColor} strokeWidth="2" />
            <path
              d="M98 76 Q120 50 142 76"
              fill="none"
              stroke={themeColor}
              strokeWidth="2.5"
              strokeOpacity="0.85"
            />
            <line x1="94" y1="68" x2="146" y2="68" stroke={themeColor} strokeWidth="1.8" strokeOpacity="0.7" />
            {/* 广袖道袍肩线 */}
            <path
              d="M56 265 Q68 158 104 128 L120 142 L136 128 Q172 158 184 265 Z"
              fill="#0b1222"
              fillOpacity="0.92"
              stroke={themeColor}
              strokeWidth="1.8"
            />
            {/* 飘逸仙带 */}
            <path
              d="M68 174 Q36 146 52 104 M172 174 Q204 146 188 104"
              fill="none"
              stroke={themeColor}
              strokeWidth="2"
              strokeOpacity="0.55"
            />
            {/* 斜背灵剑 */}
            <line
              x1="78"
              y1="210"
              x2="164"
              y2="92"
              stroke={themeColor}
              strokeWidth="2.4"
              strokeOpacity="0.7"
            />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="pointer-events-none absolute bottom-12 left-3 right-3 text-center">
          <p className="font-serif-cn text-xs tracking-widest text-amber-200/75">
            {subtitle || name} · 水墨意象（可在顶部「立绘工坊」拖入真人剧照）
          </p>
        </div>
      )}
    </div>
  );
}
