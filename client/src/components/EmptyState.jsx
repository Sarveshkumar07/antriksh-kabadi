export default function EmptyState({ title, text, children }) {
  return (
    <div className="empty">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="64" r="34" fill="none" stroke="#10131F" strokeWidth="3" strokeDasharray="6 7" />
        <circle cx="60" cy="64" r="14" fill="#FFD23F" stroke="#10131F" strokeWidth="3" />
        <circle cx="94" cy="34" r="8" fill="#FF6A2B" stroke="#10131F" strokeWidth="3" />
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
