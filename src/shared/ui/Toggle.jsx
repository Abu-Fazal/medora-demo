import './ui.css';

export default function Toggle({
  checked = false,
  onChange,
  label,
  ariaLabel,
  disabled = false,
  className = ''
}) {
  return (
    <label className={`ui-toggle-wrap ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        aria-label={ariaLabel || label || 'Toggle switch'}
        disabled={disabled}
        className="ui-toggle"
        onClick={() => !disabled && onChange?.(!checked)}
      >
        <span className="ui-toggle-knob" />
      </button>
      {label && <span className="label-sm">{label}</span>}
    </label>
  );
}
