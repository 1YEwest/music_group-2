import type { SpecializationChoiceItem } from '../types';

export interface TextFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'url';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  disabled?: boolean;
}

export function TextField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required,
  autoComplete,
  disabled,
}: TextFieldProps) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        className={`form-control${error ? ' input-invalid' : ''}`}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        disabled={disabled}
      />
      <span className="field-error">{error ?? ''}</span>
    </div>
  );
}

export interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SpecializationChoiceItem[];
  error?: string;
  placeholder?: string;
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  placeholder = '— Выберите специализацию —',
}: SelectFieldProps) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={id}
        className={`form-control${error ? ' input-invalid' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className="field-error">{error ?? ''}</span>
    </div>
  );
}
