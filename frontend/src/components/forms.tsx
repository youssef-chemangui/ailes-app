import { useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { depuisIso, depuisIsoHeure, masqueDate, masqueDateHeure, masqueTelephone, tailleLisible, versIso, versIsoHeure } from './masques';
import { Glisse, Icon, IconButton, useGlisse } from './ui';

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & { icon?: string; suffix?: ReactNode; onValue?: (v: string) => void; onChange?: InputHTMLAttributes<HTMLInputElement>['onChange'] };

/** Champ texte avec icône à gauche et, au besoin, une unité ou un bouton à droite. */
export function Input({ icon, suffix, className = '', onValue, onChange, ...rest }: InputProps) {
  return (
    <div className="relative">
      {icon && <Icon name={icon} className="input-icon" />}
      <input
        className={`input ${icon ? 'pl-10' : ''} ${suffix ? 'pr-12' : ''} ${className}`}
        onChange={e => { onChange?.(e); onValue?.(e.target.value); }}
        {...rest}
      />
      {suffix && <span className="absolute inset-y-0 right-1 flex items-center pr-2 text-label-md text-on-surface-variant">{suffix}</span>}
    </div>
  );
}

export function Select({ icon, className = '', children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { icon?: string }) {
  return (
    <div className="relative">
      {icon && <Icon name={icon} className="input-icon" />}
      <select className={`input ${icon ? 'pl-10' : ''} ${className}`} {...rest}>{children}</select>
    </div>
  );
}

/** Zone de texte avec compteur de caractères. */
export function Textarea({ maxLength = 500, value, className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  return (
    <div>
      <textarea className={`input resize-y ${className}`} maxLength={maxLength} value={value} {...rest} />
      <p className="mt-0.5 text-right text-label-sm font-normal text-on-surface-variant">{value.length} / {maxLength}</p>
    </div>
  );
}

/** Ouvre le sélecteur natif du navigateur (calendrier). */
function ouvrir(el: HTMLInputElement | null) {
  if (!el) return;
  try { el.showPicker(); } catch { el.focus(); el.click(); }
}

/**
 * Date au format JJ/MM/AAAA : les « / » s'ajoutent pendant la frappe,
 * et l'icône calendrier ouvre un sélecteur de date.
 */
export function DateInput({ id, value, onChange, min, max, label = 'Ouvrir le calendrier' }: { id: string; value: string; onChange: (v: string) => void; min?: string; max?: string; label?: string }) {
  const natif = useRef<HTMLInputElement>(null);
  return (
    <div className="relative">
      <Icon name="event" className="input-icon" />
      <input
        id={id} className="input pl-10 pr-12 tabular tracking-wide" inputMode="numeric" autoComplete="bday" placeholder="JJ/MM/AAAA" maxLength={10}
        value={value}
        onChange={e => onChange(masqueDate(e.target.value, e.target.value.length > value.length))}
      />
      <input ref={natif} type="date" tabIndex={-1} aria-hidden="true" className="native-picker" min={min} max={max}
        value={versIso(value)} onChange={e => onChange(depuisIso(e.target.value))} />
      <IconButton icon="calendar_month" label={label} tone="primary" className="!absolute right-1 top-1/2 -translate-y-1/2" onClick={() => ouvrir(natif.current)} />
    </div>
  );
}

/** Date et heure au format JJ/MM/AAAA HH:MM, avec sélecteur. */
export function DateTimeInput({ id, value, onChange, placeholder = 'JJ/MM/AAAA HH:MM' }: { id: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const natif = useRef<HTMLInputElement>(null);
  return (
    <div className="relative">
      <Icon name="schedule" className="input-icon" />
      <input
        id={id} className="input pl-10 pr-12 tabular tracking-wide" inputMode="numeric" placeholder={placeholder} maxLength={16}
        value={value}
        onChange={e => onChange(masqueDateHeure(e.target.value, e.target.value.length > value.length))}
      />
      <input ref={natif} type="datetime-local" tabIndex={-1} aria-hidden="true" className="native-picker"
        value={versIsoHeure(value)} onChange={e => onChange(depuisIsoHeure(e.target.value))} />
      <IconButton icon="calendar_month" label="Choisir la date et l’heure" tone="primary" className="!absolute right-1 top-1/2 -translate-y-1/2" onClick={() => ouvrir(natif.current)} />
    </div>
  );
}

/** Téléphone : indicatif + numéro regroupé par paires. */
export function PhoneInput({ id, indicatif, numero, indicatifs, onIndicatif, onNumero }: { id: string; indicatif: string; numero: string; indicatifs: { code: string; pays: string }[]; onIndicatif: (v: string) => void; onNumero: (v: string) => void }) {
  return (
    <div className="flex gap-2">
      <div className="w-40 shrink-0 sm:w-48">
        <Select aria-label="Indicatif" icon="public" value={indicatif} onChange={e => onIndicatif(e.target.value)}>
          {indicatifs.map(i => <option key={i.code} value={i.code}>{i.pays} ({i.code})</option>)}
        </Select>
      </div>
      <div className="min-w-0 flex-1">
        <Input id={id} type="tel" icon="call" autoComplete="tel-national" inputMode="tel" placeholder="06 12 34 56 78" className="tabular tracking-wide"
          value={numero} onValue={v => onNumero(masqueTelephone(v))} />
      </div>
    </div>
  );
}

const CRITERES: { label: string; ok: (v: string) => boolean }[] = [
  { label: '12 caractères', ok: v => v.length >= 12 },
  { label: 'une majuscule', ok: v => /[A-Z]/.test(v) },
  { label: 'une minuscule', ok: v => /[a-z]/.test(v) },
  { label: 'un chiffre', ok: v => /\d/.test(v) },
  { label: 'un caractère spécial', ok: v => /[^A-Za-z0-9]/.test(v) },
];

/** Mot de passe avec bouton « afficher » et, pour un nouveau mot de passe, les règles cochées en direct. */
export function PasswordInput({ id, value, onChange, nouveau, autoComplete }: { id: string; value: string; onChange: (v: string) => void; nouveau?: boolean; autoComplete?: string }) {
  const [voir, setVoir] = useState(false);
  const ok = CRITERES.filter(c => c.ok(value)).length;
  return (
    <div>
      <div className="relative">
        <Icon name="lock" className="input-icon" />
        <input id={id} type={voir ? 'text' : 'password'} className="input pl-10 pr-12" autoComplete={autoComplete ?? (nouveau ? 'new-password' : 'current-password')} value={value} onChange={e => onChange(e.target.value)} />
        <IconButton icon={voir ? 'visibility_off' : 'visibility'} label={voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="!absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setVoir(!voir)} />
      </div>
      {nouveau && (
        <>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {CRITERES.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < ok ? (ok === CRITERES.length ? 'bg-success' : 'bg-amber-400') : 'bg-outline-variant/60'}`} />)}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-body-sm">
            {CRITERES.map(c => {
              const v = c.ok(value);
              return <li key={c.label} className={`flex items-center gap-1 ${v ? 'text-success' : 'text-on-surface-variant'}`}><Icon name={v ? 'check_circle' : 'radio_button_unchecked'} className="!text-[15px]" />{c.label}</li>;
            })}
          </ul>
        </>
      )}
    </div>
  );
}

/** Dépôt de fichier : glisser-déposer ou parcourir, puis aperçu avec poubelle pour retirer. */
export function FileDrop({ id, accept, file, onFile, formats }: { id: string; accept: string; file?: File | null; onFile: (f: File | undefined) => void; formats: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);
  const ext = file?.name.split('.').pop()?.toLowerCase();
  const icone = ext === 'zip' ? 'folder_zip' : ext === 'pdf' ? 'picture_as_pdf' : 'image';
  return (
    <div>
      <input ref={ref} id={id} type="file" accept={accept} className="sr-only" onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
      {file ? (
        <div className="flex items-center gap-3 rounded-md border border-primary-container/20 bg-tint-lavender/60 px-3 py-2.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white/80 text-primary-container"><Icon name={icone} /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-label-lg text-primary">{file.name}</p>
            <p className="text-body-sm text-on-surface-variant">{tailleLisible(file.size)}</p>
          </div>
          <IconButton icon="swap_horiz" label="Remplacer le fichier" onClick={() => ref.current?.click()} />
          <IconButton icon="delete" label="Retirer le fichier" tone="danger" onClick={() => onFile(undefined)} />
        </div>
      ) : (
        <label htmlFor={id}
          onDragOver={e => { e.preventDefault(); setSurvol(true); }}
          onDragLeave={() => setSurvol(false)}
          onDrop={e => { e.preventDefault(); setSurvol(false); onFile(e.dataTransfer.files?.[0]); }}
          className={`flex cursor-pointer items-center gap-4 rounded-md border-2 border-dashed px-4 py-4 transition-colors ${survol ? 'border-primary-container bg-tint-lavender/70' : 'border-outline-variant bg-white/50 hover:border-primary/50 hover:bg-white/80'}`}>
          <span className="icon-tile h-10 w-10 rounded-full"><Icon name="upload_file" /></span>
          <span className="text-body-md">
            <span className="text-primary"><strong className="underline decoration-amber-400 decoration-2 underline-offset-2">Choisir un fichier</strong> ou le glisser ici</span>
            <span className="block text-body-sm text-on-surface-variant">{formats}</span>
          </span>
        </label>
      )}
    </div>
  );
}

/** Interrupteur oui / non. */
export function Switch({ checked, onChange, disabled, label, description }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string; description?: ReactNode }) {
  return (
    <label className={`flex items-start justify-between gap-4 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <span>
        <span className="text-label-lg">{label}</span>
        {description && <span className="block text-body-sm text-on-surface-variant">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={e => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-outline-variant transition-colors peer-checked:bg-primary-container peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-container peer-disabled:opacity-60" />
        <span className="absolute left-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-white shadow transition-transform peer-checked:translate-x-5">
          {checked && <Icon name="check" className="!text-[14px] text-primary" />}
        </span>
      </span>
    </label>
  );
}

/** Choix exclusif présenté en boutons collés (ex. Mensuelle / Annuelle). */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: string; badge?: string }[]; label: string }) {
  const [ref, pos] = useGlisse<HTMLDivElement>(value);
  return (
    <div ref={ref} role="radiogroup" aria-label={label} className="liquid inline-flex max-w-full rounded-full p-1">
      <Glisse pos={pos} />
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} data-actif={on} onClick={() => onChange(o.value)}
            className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-label-lg transition-colors duration-300 ${on ? 'text-on-primary' : 'text-on-surface-variant hover:text-primary'}`}>
            {o.icon && <Icon name={o.icon} className="!text-[18px]" />}{o.label}
            {o.badge && <span className={`rounded-full px-1.5 py-px text-label-sm transition-colors ${on ? 'bg-amber-300 text-tertiary' : 'bg-secondary-container text-on-secondary-container'}`}>{o.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Cartes de choix exclusif avec icône (ex. statut). */
export function ChoiceCards<T extends string>({ name, value, onChange, options }: { name: string; value: T; onChange: (v: T) => void; options: { value: T; label: string; icon: string; detail?: string }[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {options.map(o => {
        const on = o.value === value;
        return (
          <label key={o.value} className={`relative flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-all ${on ? 'border-primary-container bg-tint-lavender/80 shadow-[0_6px_16px_-8px_rgba(28, 66, 51,0.5)]' : 'border-outline-variant bg-white/60 hover:border-primary-container/40 hover:bg-white'}`}>
            <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${on ? 'bg-gradient-to-br from-primary-container to-primary text-on-primary' : 'bg-surface-container text-primary'}`}><Icon name={o.icon} /></span>
            <span className="min-w-0">
              <span className="block text-label-lg text-primary">{o.label}</span>
              {o.detail && <span className="block text-body-sm text-on-surface-variant">{o.detail}</span>}
            </span>
            {on && <Icon name="check_circle" filled className="absolute right-2 top-2 !text-[18px] text-primary-container" />}
          </label>
        );
      })}
    </div>
  );
}

/** Code à 6 chiffres affiché en cases. Un seul vrai champ, pour garder le collage et la saisie automatique. */
export function CodeInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [focus, setFocus] = useState(false);
  return (
    <div className="relative">
      <div className="grid grid-cols-6 gap-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => {
          const actif = focus && (i === Math.min(value.length, 5));
          return (
            <span key={i} className={`grid h-14 place-items-center rounded-md border bg-white/80 font-mono text-headline-sm text-primary transition-all ${actif ? 'border-primary-container ring-4 ring-primary-container/15' : 'border-outline-variant'}`}>
              {value[i] ?? ''}
            </span>
          );
        })}
      </div>
      <input id={id} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0" />
    </div>
  );
}
