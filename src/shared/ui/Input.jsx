import './ui.css';

export default function Input({
  id,
  label,
  helper,
  error,
  icon = null,
  tabular = false,
  multiline = false,
  rows = 3,
  className = '',
  ...props
}) {
  const inputClasses = [
    multiline ? 'ui-textarea' : 'ui-input',
    icon && !multiline ? 'has-icon' : '',
    error ? 'ui-input-error' : '',
    tabular ? 'tabular-nums' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="ui-field">
      {label && (
        <label htmlFor={id} className="ui-label">
          {label}
        </label>
      )}
      <div className="ui-input-wrap">
        {icon && !multiline && (
          <span className="ui-input-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {multiline ? (
          <textarea id={id} rows={rows} className={inputClasses} {...props} />
        ) : (
          <input id={id} className={inputClasses} {...props} />
        )}
      </div>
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
