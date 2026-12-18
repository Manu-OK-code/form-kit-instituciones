import { buildRules } from '../../utils/buildRules';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const getCurrentMonth = () => new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  timeZone: 'America/Guatemala',
}).format(new Date());

const getCurrentMonthRule = (config) => {
  const month = getCurrentMonth();
  const rules = config.reglasMoraPorMes;

  if (Array.isArray(rules)) {
    return rules.find((rule) => String(rule?.mes || '').padStart(2, '0') === month);
  }

  return rules && typeof rules === 'object' ? rules[month] : null;
};

const formatQuetzales = (amount) => `Q${new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(amount)}`;

const getDisplayLabel = (option, monthRule) => {
  const baseCost = Number(option.value);
  if (!Number.isFinite(baseCost) || baseCost <= 0) return option.label;

  const labelWithoutPrice = option.label.replace(/\s*\(Q\s*[\d,.]+\)\s*$/i, '').trim();
  const label = labelWithoutPrice || option.label.trim();
  const baseAmountMinor = Math.round(baseCost * 100);
  const baseAmount = formatQuetzales(baseAmountMinor / 100);
  const hasMora = monthRule?.tieneMora === true || monthRule?.tieneMora === 'si';
  const configuredMultiplier = Number(monthRule?.multiplicador ?? monthRule?.factor ?? 2);
  const multiplier = Number.isSafeInteger(configuredMultiplier) && configuredMultiplier >= 1
    ? configuredMultiplier
    : 2;
  const moraAmountMinor = hasMora ? baseAmountMinor * (multiplier - 1) : 0;
  const moraAmount = Number.isSafeInteger(moraAmountMinor) && moraAmountMinor > 0
    ? ` + Mora ${formatQuetzales(moraAmountMinor / 100)}`
    : '';

  return `${label} (${baseAmount})${moraAmount}`;
};

const getDropdownOptions = (config) => {
  if (!Array.isArray(config.opcionesFechaVariable)) return [];

  const monthRule = getCurrentMonthRule(config);

  return config.opcionesFechaVariable
    .filter((option) => (
      typeof option?.id === 'string' &&
      UUID_PATTERN.test(option.id) &&
      typeof option.label === 'string' &&
      option.label.trim().length > 0
    ))
    .map((option) => ({
      ...option,
      dropdownValue: option.id,
      displayLabel: getDisplayLabel(option, monthRule),
    }));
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
              {option.displayLabel}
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
