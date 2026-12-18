import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Icon({ name, className = '', filled }: { name: string; className?: string; filled?: boolean }) {
  return <span aria-hidden="true" className={`material-symbols-outlined ${filled ? 'icon-filled' : ''} ${className}`}>{name}</span>;
}

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-gradient-to-br from-primary-container to-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_20px_-8px_rgba(2, 44, 30,0.6)] hover:brightness-110 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_12px_24px_-8px_rgba(2, 44, 30,0.7)]',
  secondary: 'bg-gradient-to-br from-amber-300 to-amber-400 text-tertiary shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_20px_-10px_rgba(88, 100, 30,0.6)] hover:brightness-105',
  outline: 'border border-white/80 bg-white/65 text-primary shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgba(2, 44, 30,0.1),0_4px_12px_-6px_rgba(2, 44, 30,0.2)] backdrop-blur-md hover:bg-white',
  ghost: 'text-primary hover:bg-primary/5',
  danger: 'border border-error/40 bg-white/70 text-error hover:border-error hover:bg-error-container/60',
};
const BTN = 'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-label-lg transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45';

export function Button({ variant = 'primary', icon, children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: string }) {
  return (
    <button type="button" className={`${BTN} ${VARIANTS[variant]} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant = 'primary', icon, iconEnd, children, className = '' }: { to: string; variant?: Variant; icon?: string; iconEnd?: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`${BTN} ${VARIANTS[variant]} ${className}`}>
      {icon && <Icon name={icon} />}
      {children}
      {iconEnd && <Icon name={iconEnd} />}
    </Link>
  );
}

type IconTone = 'neutral' | 'primary' | 'danger';
const ICON_TONES: Record<IconTone, string> = {
  neutral: 'text-on-surface-variant hover:bg-primary/5 hover:text-primary',
  primary: 'text-primary-container hover:bg-primary-container/10',
  danger: 'text-on-surface-variant hover:bg-error-container hover:text-error',
};
/** Bouton réduit à une icône : le libellé est donné au survol et aux lecteurs d'écran. */
export function IconButton({ icon, label, tone = 'neutral', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; tone?: IconTone }) {
  return (
    <button type="button" aria-label={label} data-tip={label} className={`tip grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-35 ${ICON_TONES[tone]} ${className}`} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

type Tone = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'lime';
const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-container/80 text-on-surface-variant',
  success: 'bg-tint-sage text-success',
  warning: 'bg-tint-sand text-on-secondary-container',
  error: 'bg-error-container text-on-error-container',
  info: 'bg-tint-lavender text-primary',
  lime: 'bg-secondary-container text-on-secondary-container',
};
export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-label-sm ${TONES[tone]}`}>
      {icon && <Icon name={icon} className="!text-[14px]" />}
      {children}
    </span>
  );
}

export function Field({ label, hint, error, htmlFor, children, required, aside }: { label: string; hint?: ReactNode; error?: string | null; htmlFor?: string; children: ReactNode; required?: boolean; aside?: ReactNode }) {
  return (
    <div className={error ? 'field-error' : ''}>
      <div className="flex items-baseline justify-between gap-2">
        <label className="label" htmlFor={htmlFor}>
          {label}
          {required && <span className="text-error"> *</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p className="msg-error" role="alert"><Icon name="error" className="!text-[16px]" />«&nbsp;{error}&nbsp;»</p>
      ) : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

/** Message d'erreur ou d'information, entre guillemets comme dans les exigences. */
export function Message({ tone = 'error', children }: { tone?: 'error' | 'info' | 'success'; children: ReactNode }) {
  const cls = { error: 'border-error/20 bg-error-container/70 text-on-error-container', info: 'border-primary/10 bg-tint-lavender/80 text-primary', success: 'border-success/15 bg-tint-sage/90 text-success' }[tone];
  const icon = { error: 'error', info: 'info', success: 'check_circle' }[tone];
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-md border px-3 py-2.5 text-body-md ${cls}`}>
      <Icon name={icon} className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow, icon }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: string; icon?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        {icon && <span className="liquid-dark hidden h-12 w-12 shrink-0 place-items-center rounded-[14px] sm:grid"><Icon name={icon} className="!text-[24px]" /></span>}
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="text-headline-lg">{title}</h1>
          {subtitle && <p className="mt-1 max-w-3xl text-body-lg text-on-surface-variant">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, icon, actions, children, className = '' }: { title?: ReactNode; icon?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card p-5 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {title && (
            <h2 className="flex min-w-0 items-center gap-2.5 text-headline-sm">
              {icon && <span className="icon-tile h-8 w-8"><Icon name={icon} className="!text-[18px]" /></span>}
              {title}
            </h2>
          )}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Modal({ open, title, icon, onClose, children, size = 'md' }: { open: boolean; title: string; icon?: string; onClose: () => void; children: ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const largeur = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }[size];
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()} className={`modal w-[calc(100%-2rem)] ${largeur} rounded-xl p-0`}>
      <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-3.5">
        <h2 className="flex items-center gap-2.5 text-headline-sm">{icon && <span className="icon-tile h-8 w-8"><Icon name={icon} className="!text-[18px]" /></span>}{title}</h2>
        <IconButton icon="close" label="Fermer" onClick={onClose} />
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-5">{open && children}</div>
    </dialog>
  );
}

/** Demande de confirmation avant une action qu'on ne peut pas annuler. */
export function Confirm({ open, title, children, confirmLabel, icon = 'delete', onConfirm, onCancel }: { open: boolean; title: string; children: ReactNode; confirmLabel: string; icon?: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} size="sm">
      <div className="flex gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-error-container text-error"><Icon name={icon} /></span>
        <div className="text-body-md text-on-surface-variant">{children}</div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button variant="danger" icon={icon} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

export function Stat({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: ReactNode; icon?: string }) {
  return (
    <div className="card card-hover p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-label-md text-on-surface-variant">{label}</p>
        {icon && <span className="icon-tile h-9 w-9"><Icon name={icon} /></span>}
      </div>
      <p className="tabular mt-1 font-display text-headline-md text-tertiary">{value}</p>
      {sub && <p className="text-body-sm text-on-surface-variant">{sub}</p>}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: string; icon?: string }[] }) {
  const [ref, pos] = useGlisse<HTMLDivElement>(value);
  return (
    <div ref={ref} role="tablist" className="liquid mb-6 inline-flex max-w-full flex-wrap gap-1 rounded-full p-1">
      <Glisse pos={pos} />
      {items.map(i => (
        <button key={i.value} type="button" role="tab" aria-selected={value === i.value} data-actif={value === i.value} onClick={() => onChange(i.value)} className={`tab ${value === i.value ? 'tab-active' : ''}`}>
          {i.icon && <Icon name={i.icon} className="!text-[18px]" />}
          {i.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon = 'inbox', children }: { icon?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-outline-variant bg-white/40 px-4 py-10 text-center text-body-md text-on-surface-variant">
      <span className="icon-tile h-14 w-14 rounded-full"><Icon name={icon} className="!text-[28px]" /></span>
      {children}
    </div>
  );
}

/**
 * Indicateur qui glisse sous l'élément actif d'un groupe (onglets, choix, menu).
 * L'élément actif porte data-actif="true" ou aria-current="page" ; le conteneur doit être en position relative.
 */
export function useGlisse<T extends HTMLElement>(cle: unknown) {
  const ref = useRef<T>(null);
  const [pos, setPos] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesurer = () => {
      const actif = el.querySelector<HTMLElement>('[data-actif="true"], [aria-current="page"]');
      setPos(actif && actif.offsetWidth ? { x: actif.offsetLeft, y: actif.offsetTop, w: actif.offsetWidth, h: actif.offsetHeight } : null);
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    document.fonts?.ready.then(mesurer);
    return () => ro.disconnect();
  }, [cle]);
  return [ref, pos] as const;
}

export function Glisse({ pos, clair }: { pos: { x: number; y: number; w: number; h: number } | null; clair?: boolean }) {
  if (!pos) return null;
  return <span aria-hidden="true" className={`glisse-pill ${clair ? 'glisse-pill-clair' : ''}`} style={{ width: pos.w, height: pos.h, transform: `translate(${pos.x}px, ${pos.y}px)` }} />;
}

/** Pastille avec les initiales d'une personne. */
export function Avatar({ nom, petit }: { nom: string; petit?: boolean }) {
  const init = nom.split(' ').map(x => x[0]).slice(0, 2).join('');
  const teintes = ['from-indigo-500 to-indigo-800', 'from-amber-400 to-orange-600', 'from-sky-400 to-cyan-700', 'from-violet-400 to-purple-700'];
  const t = teintes[nom.length % teintes.length];
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br ${t} font-bold text-white ${petit ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-label-md'}`}>{init}</span>;
}

/* Notifications passagères (« toasts ») après une action réussie. */
interface Toast { id: number; texte: string; tone: 'success' | 'info' | 'error' }
const ToastCtx = createContext<(texte: string, tone?: Toast['tone']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const fermer = useCallback((id: number) => setToasts(t => t.filter(x => x.id !== id)), []);
  const afficher = useCallback((texte: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, texte, tone }]);
    setTimeout(() => fermer(id), 4000);
  }, [fermer]);
  const icone = { success: 'check_circle', info: 'info', error: 'error' };
  return (
    <ToastCtx.Provider value={afficher}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map(t => (
          <div key={t.id} role="status" className="toast glass-strong pointer-events-auto flex items-start gap-3 rounded-lg px-4 py-3 text-body-md text-on-surface">
            <Icon name={icone[t.tone]} filled className={{ success: 'text-success', info: 'text-primary-container', error: 'text-error' }[t.tone]} />
            <span className="flex-1">{t.texte}</span>
            <button type="button" aria-label="Fermer la notification" onClick={() => fermer(t.id)} className="text-on-surface-variant hover:text-primary"><Icon name="close" className="!text-[18px]" /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
