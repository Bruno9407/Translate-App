export default function BrandMark(props) {
  return (
    <svg
      className="brand-mark"
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        className="brand-mark__bubble brand-mark__bubble--back"
        d="M6 8a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-8l-6 5v-5a4 4 0 0 1-4-4V8Z"
      />
      <path
        className="brand-mark__bubble brand-mark__bubble--front"
        d="M16 18a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4v5l-6-5h-6a4 4 0 0 1-4-4v-8Z"
      />
    </svg>
  )
}
