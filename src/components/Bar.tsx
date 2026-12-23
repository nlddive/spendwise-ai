export default function Bar({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  return (
    <div className="bar">
      <span>{label}</span><span>{text}</span>
      <progress aria-label={label} className={value > max ? "over" : ""} value={Math.min(value, max)} max={max || 1} />
    </div>
  );
}
