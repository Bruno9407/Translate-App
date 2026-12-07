function Svg({ children, ...props }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function SwapIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4 8h15" />
      <path d="m15.5 4.5 3.5 3.5-3.5 3.5" />
      <path d="M20 16H5" />
      <path d="M8.5 12.5 5 16l3.5 3.5" />
    </Svg>
  )
}

export function CopyIcon(props) {
  return (
    <Svg {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </Svg>
  )
}

export function CheckIcon(props) {
  return (
    <Svg className="check-icon" {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" strokeDasharray="1" />
    </Svg>
  )
}

export function SpeakerIcon(props) {
  return (
    <Svg {...props}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
      <path className="speaker-wave speaker-wave--1" d="M15.5 9a4 4 0 0 1 0 6" />
      <path className="speaker-wave speaker-wave--2" d="M18 6.5a7.5 7.5 0 0 1 0 11" />
    </Svg>
  )
}

export function SunIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </Svg>
  )
}

export function MoonIcon(props) {
  return (
    <Svg {...props}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </Svg>
  )
}

export function ChevronIcon(props) {
  return (
    <Svg width="16" height="16" {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  )
}
