import './ui.css';

export default function Select({
  id,
  label,
  options = [],
  helper,
  error,
  className = '',
  children,
  ...props
}) {
  const classes = ['ui-select', error ? 'ui-input-error' : '', className].filter(Boolean).join(' ');

  return (
    <div className="ui-field">
      {label && (
        <label htmlFor={id} className="ui-label">
          {label}
        </label>
      )}
      <select id={id} className={classes} {...props}>
        {options.length > 0
          ? options.map((opt) =>
              typeof opt === 'string' ? (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ) : (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              )
            )
          : children}
      </select>
      {error ? (
        <span className="ui-field-error" role="alert">
          {error}
        </span>
      ) : helper ? (
        <span className="ui-field-helper">{helper}</span>
      ) : null}
    </div>
  );
}
