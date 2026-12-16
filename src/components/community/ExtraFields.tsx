'use client';

import { format } from 'date-fns';
import { Field, inputClass } from '@/components/community/form';
import type { ExtraDetail, ExtraField } from '@/types/community';

/** Answers while typing, by field key. Yes/no is 'true' / 'false'. */
export type ExtraValues = Record<string, string>;

/** The owner's saved answers, ready to edit. */
export const toExtraValues = (details?: ExtraDetail[] | null): ExtraValues =>
  Object.fromEntries((details ?? []).map((d) => [d.key, String(d.value)]));

/**
 * What to send. Undefined when this type has no extra fields, which also
 * keeps the form working with an API that does not know them.
 */
export function extraPayload(
  fields: ExtraField[] | undefined,
  values: ExtraValues
): ExtraValues | undefined {
  if (!fields?.length) return undefined;
  return Object.fromEntries(
    fields.map((f) => [f.key, usable(f, values[f.key])]).filter(([, v]) => v)
  );
}

/** Drops an answer that is no longer one of the choices. */
function usable(field: ExtraField, value = '') {
  if (field.type === 'SELECT' && !field.options.includes(value)) return '';
  if (field.type === 'YES_NO' && !['true', 'false'].includes(value)) return '';
  return value.trim() ? value : '';
}

/** Inputs for the fields an admin added to this type. */
export function ExtraFieldInputs({
  fields,
  values,
  onChange,
}: {
  fields?: ExtraField[];
  values: ExtraValues;
  onChange: (values: ExtraValues) => void;
}) {
  if (!fields?.length) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {fields.map((field) => {
        const shared = {
          className: inputClass,
          required: field.required,
          value: values[field.key] ?? '',
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
          ) => onChange({ ...values, [field.key]: e.target.value }),
        };
        const choices =
          field.type === 'YES_NO'
            ? [
                { value: 'true', label: 'Yes' },
                { value: 'false', label: 'No' },
              ]
            : field.options.map((o) => ({ value: o, label: o }));
        return (
          <Field
            key={field.key}
            label={field.required ? field.label : `${field.label} (optional)`}
          >
            {field.type === 'SELECT' || field.type === 'YES_NO' ? (
              <select {...shared} value={usable(field, values[field.key])}>
                <option value="">Choose…</option>
                {choices.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'NUMBER' ? (
              <input {...shared} type="number" step="any" />
            ) : field.type === 'DATE' ? (
              <input {...shared} type="date" />
            ) : (
              <input {...shared} type="text" maxLength={200} />
            )}
          </Field>
        );
      })}
    </div>
  );
}

function displayValue({ type, value }: ExtraDetail) {
  if (type === 'YES_NO') return value ? 'Yes' : 'No';
  // A plain date; the time keeps it on that day in every time zone.
  if (type === 'DATE')
    return format(new Date(`${value}T00:00:00`), 'd MMMM yyyy');
  return typeof value === 'number' ? value.toLocaleString() : value;
}

/** The answers on a post page. */
export function ExtraDetailsList({
  details,
}: {
  details?: ExtraDetail[] | null;
}) {
  if (!details?.length) return null;
  return (
    <dl className="rounded-xl border border-border-custom p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
      {details.map((detail) => (
        <div key={detail.key} className="min-w-0">
          <dt className="text-xs text-text-gray">{detail.label}</dt>
          <dd className="font-semibold break-words">{displayValue(detail)}</dd>
        </div>
      ))}
    </dl>
  );
}
