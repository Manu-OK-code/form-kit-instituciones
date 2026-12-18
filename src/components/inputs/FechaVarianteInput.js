import { buildRules } from '../../utils/buildRules';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

const LEGACY_MONTHS = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

const getDropdownOptions = (config) => {
  if (Array.isArray(config.opcionesFechaVariable)) {
    return config.opcionesFechaVariable
      .filter((option) => (
        typeof (option?.id ?? option?.value) === 'string' &&
        (option.id ?? option.value).length > 0 &&
        typeof option.label === 'string' &&
        option.label.trim().length > 0
      ))
      .map((option) => ({
        ...option,
        dropdownValue: option.id ?? option.value,
      }));
  }

  if (!config.multaPorMes || typeof config.multaPorMes !== 'object') return [];

  return LEGACY_MONTHS.filter((month) => Object.hasOwn(config.multaPorMes, month.value));
};

const FechaVarianteInput = ({
  config,
  register,
  errors,
  disabled,
  labelColor,
  inputTextColor,
  inputBgColor,
}) => {
  const hasError = !!errors?.[config.nombre];
  const options = getDropdownOptions(config);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={config.nombre} className="text-sm font-medium" style={{ color: labelColor }}>
        {config.customLabel || config.label}
      </label>

      <div className="relative">
        <select
          id={config.nombre}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${config.nombre}-error` : undefined}
          disabled={disabled}
          {...register(config.nombre, buildRules(config))}
          style={{
            color: inputTextColor,
            backgroundColor: disabled ? '#F3F4F6' : inputBgColor,
          }}
          className={`
            w-full min-h-11 px-3 py-2 rounded-lg border text-sm transition
            focus:outline-none focus:ring-2 focus:ring-[#30A5E9] focus:ring-offset-1
            ${disabled ? 'cursor-not-allowed' : ''}
            ${hasError ? 'border-red-500 pr-10' : 'border-gray-300'}
            letraTipoLight
          `}
        >
          <option value="">{config.holder || 'Seleccioná una opción'}</option>
          {options.map((option) => (
            <option key={option.dropdownValue} value={option.dropdownValue}>
              {option.label}
            </option>
          ))}
        </select>

        {hasError && (
          <ExclamationCircleIcon
            aria-hidden="true"
            className="absolute right-8 top-2 h-6 w-6 text-red-500 pointer-events-none"
          />
        )}
      </div>

      {hasError && (
        <span
          id={`${config.nombre}-error`}
          role="alert"
          className="text-xs text-red-500 letraTipoRegular"
        >
          {errors[config.nombre].message}
        </span>
      )}
    </div>
  );
};

export default FechaVarianteInput;
