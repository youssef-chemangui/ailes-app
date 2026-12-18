import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api, MODE_API, type MoiApi } from '../data/api';
import { DEMO_COMPTES, useStore } from '../data/store';
import { can, ROLE_LABEL, type Permission, type Role } from '../domain/roles';
import { Glisse, Icon, IconButton, useGlisse } from './ui';
import { accueilModule, dansModule, MODULE, ROLES_MODULE, TITRE_MODULE } from '../demo/module';

/**
 * Bandeau de démonstration : choisir le rôle affiché.
 * Maquette : on change seulement de rôle. Démo d'un module branchée sur le backend (profil demo) : connexion rapide
 * au compte de démonstration du rôle. Absent de l'application complète en mode API, où l'on se connecte vraiment.
 */
export function DemoBar() {
  const { role, setRole, connecte } = useStore();
  const navigate = useNavigate();
  const [erreur, setErreur] = useState<string | null>(null);
  async function choisir(r: Role) {
    if (!MODE_API) return setRole(r);
    try {
      if (r === 'visiteur') {
        await api('/auth/deconnexion', { method: 'POST' });
        connecte(null);
      } else connecte(await api<MoiApi>('/auth/demo', { method: 'POST', corps: { role: r } }));
      setErreur(null);
    } catch (x) {
      setErreur((x as Error).message);
    }
  }
  if (MODE_API && !MODULE) return null;
  return (
    <div className="no-print flex flex-wrap items-center justify-center gap-2 bg-gradient-to-r from-tertiary via-primary to-tertiary px-4 py-1.5 text-body-sm text-white/90">
      <Icon name="science" />
      <span>{TITRE_MODULE ? `Démo « ${TITRE_MODULE} » — voir en tant que :` : 'Maquette — voir l’application en tant que :'}</span>
      <select
        aria-label="Rôle de démonstration"
        value={role}
        onChange={async e => {
          const r = e.target.value as Role;
          await choisir(r);
          navigate(accueilModule(r));
        }}
        className="rounded-full border-0 bg-white/15 py-0.5 pl-3 pr-8 text-body-sm text-white focus:ring-amber-300"
      >
        {(ROLES_MODULE ?? (Object.keys(ROLE_LABEL) as Role[])).map(r => (
          <option key={r} value={r} className="text-on-surface">{ROLE_LABEL[r]}</option>
        ))}
      </select>
      {erreur && <span role="alert" className="rounded-full bg-white/90 px-3 py-0.5 text-error">{erreur}</span>}
    </div>
  );
}

const CTA = 'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-primary-container to-primary px-5 py-2 text-label-lg text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_20px_-8px_rgba(2, 44, 30,0.6)] transition-all hover:brightness-110';

const PUBLIC_NAV_TOUS = [
  { to: '/', label: 'L’association', end: true },
  { to: '/actions', label: 'Nos actions' },
  { to: '/engager', label: 'S’engager' },
  { to: '/tarifs', label: 'Tarifs' },
  { to: '/contact', label: 'Nous contacter' },
];
const PUBLIC_NAV = PUBLIC_NAV_TOUS.filter(n => dansModule(n.to));

export function PublicLayout() {
  const { role } = useStore();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [navRef, pos] = useGlisse<HTMLElement>(pathname);
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <header className="sticky top-3 z-40 mx-3 mt-3 md:mx-6">
        <div className="liquid mx-auto flex max-w-site items-center justify-between gap-4 rounded-full py-2.5 pl-5 pr-2.5">
          <Logo />
          <nav ref={navRef} aria-label="Navigation principale" className="relative hidden gap-1 md:flex">
            <Glisse pos={pos} clair />
            {PUBLIC_NAV.map(n => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `relative z-10 rounded-full px-3.5 py-1.5 text-label-lg transition-colors ${isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {role === 'visiteur' ? (
              <>
                {dansModule('/connexion') && <Link to="/connexion" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-label-lg text-primary transition-colors hover:bg-white/70"><Icon name="login" />Se connecter</Link>}
                <Link to="/adhesion" className={CTA}><Icon name="how_to_reg" />Devenir adhérent</Link>
              </>
            ) : (
              <Link to={accueilModule(role)} className={CTA}><Icon name="dashboard" />Mon espace</Link>
            )}
          </div>
          <IconButton icon={open ? 'close' : 'menu'} label="Menu" aria-expanded={open} className="md:hidden" onClick={() => setOpen(!open)} />
        </div>
        {open && (
          <nav className="liquid mx-auto mt-2 flex max-w-site flex-col gap-1 rounded-lg px-5 py-3 md:hidden" onClick={() => setOpen(false)}>
            {PUBLIC_NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end} className="py-2 text-body-lg">{n.label}</NavLink>)}
            {role === 'visiteur' ? (
              <>
                {dansModule('/connexion') && <Link to="/connexion" className="py-2 text-body-lg">Se connecter</Link>}
                <Link to="/adhesion" className={`${CTA} mt-2 justify-center`}>Devenir adhérent</Link>
              </>
            ) : <Link to={accueilModule(role)} className={`${CTA} mt-2 justify-center`}>Mon espace</Link>}
          </nav>
        )}
      </header>
      <main key={pathname} className="page flex-1"><Outlet /></main>
      <footer className="mx-3 mb-3 md:mx-6">
        <div className="liquid mx-auto flex max-w-site flex-wrap items-end justify-between gap-4 rounded-xl px-6 py-7">
          <div>
            <Logo />
            <p className="mt-1 text-body-sm text-on-surface-variant">Apprendre. Partager. Grandir. — Association éducative loi 1901, Brest.</p>
          </div>
          <div className="flex gap-6 text-body-sm text-on-surface-variant">
            <Link to="/contact" className="hover:text-primary">Contact</Link>
            <Link to="/mentions" className="hover:text-primary">Mentions légales</Link>
            <Link to="/confidentialite" className="hover:text-primary">Confidentialité</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface NavItem { to: string; label: string; icon: string; perm: Permission; end?: boolean }
const ESPACE_NAV: { titre?: string; items: NavItem[] }[] = [
  {
    items: [
      { to: '/espace', label: 'Tableau de bord', icon: 'dashboard', perm: 'espace', end: true },
      { to: '/espace/agenda', label: 'Agenda', icon: 'calendar_month', perm: 'espace' },
      { to: '/espace/documents', label: 'Documents', icon: 'folder', perm: 'espace' },
      { to: '/espace/groupes', label: 'Groupes de travail', icon: 'groups', perm: 'espace' },
      { to: '/espace/votes', label: 'Votes', icon: 'how_to_vote', perm: 'espace' },
      { to: '/espace/profil', label: 'Mon profil', icon: 'person', perm: 'espace' },
      { to: '/espace/devenir-formateur', label: 'Devenir formateur', icon: 'school', perm: 'formateur.candidater' },
    ],
  },
  {
    titre: 'Bureau',
    items: [
      { to: '/admin/adhesions', label: 'Demandes d’adhésion', icon: 'how_to_reg', perm: 'admin' },
      { to: '/admin/candidatures', label: 'Candidatures formateurs', icon: 'badge', perm: 'admin' },
      { to: '/admin/cotisations', label: 'Cotisations', icon: 'payments', perm: 'admin' },
      { to: '/admin/groupes', label: 'Demandes de groupes', icon: 'group_add', perm: 'admin' },
      { to: '/admin/documents', label: 'Documents officiels', icon: 'verified', perm: 'admin' },
    ],
  },
  {
    titre: 'Configuration',
    items: [
      { to: '/config/tarifs', label: 'Tarifs', icon: 'sell', perm: 'config' },
      { to: '/config/limites', label: 'Quotas et limites', icon: 'tune', perm: 'config' },
      { to: '/config/listes', label: 'Listes', icon: 'list', perm: 'config' },
      { to: '/config/roles', label: 'Rôles et droits', icon: 'admin_panel_settings', perm: 'config' },
      { to: '/config/rgpd', label: 'Conservation (RGPD)', icon: 'shield', perm: 'config' },
      { to: '/config/journal', label: 'Journal', icon: 'history', perm: 'config' },
    ],
  },
];

function EspaceNav({ onNavigate }: { onNavigate: () => void }) {
  const { role } = useStore();
  const { pathname } = useLocation();
  const [ref, pos] = useGlisse<HTMLElement>(pathname);
  const sections = ESPACE_NAV.map(s => ({ ...s, items: s.items.filter(i => can(role, i.perm) && dansModule(i.to)) })).filter(s => s.items.length);
  return (
    <nav ref={ref} aria-label="Espace" className="relative flex flex-col gap-5" onClick={onNavigate}>
      <Glisse pos={pos} />
      {sections.map((s, i) => (
        <div key={i}>
          {s.titre && <p className="mb-1 px-3 text-label-sm uppercase text-outline">{s.titre}</p>}
          <ul className="flex flex-col gap-0.5">
            {s.items.map(it => (
              <li key={it.to}>
                <NavLink to={it.to} end={it.end} className={({ isActive }) => `relative z-10 flex items-center gap-3 rounded-full px-3 py-2 text-label-lg transition-colors duration-300 ${isActive ? 'text-on-primary' : 'text-on-surface-variant hover:bg-white/60 hover:text-primary'}`}>
                  <Icon name={it.icon} />
                  {it.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function EspaceLayout() {
  const { role, moi, setRole, connecte } = useStore();
  const [open, setOpen] = useState(false);
  const deconnexion = async () => {
    if (MODE_API) {
      await api('/auth/deconnexion', { method: 'POST' }).catch(() => undefined);
      connecte(null);
    } else setRole('visiteur');
    navigate('/');
  };
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <div className="flex flex-1">
        <aside className="no-print sticky top-0 hidden h-screen w-[17rem] shrink-0 p-3 lg:block">
          <div className="liquid flex h-full flex-col justify-between overflow-y-auto rounded-xl p-4">
          <div>
            <div className="mb-6 flex flex-wrap items-center gap-2 px-2">
              <Logo />
              <span className="rounded-full bg-secondary-container px-2 py-0.5 text-label-sm text-on-secondary-container">{ROLE_LABEL[role]}</span>
            </div>
            <EspaceNav onNavigate={() => setOpen(false)} />
          </div>
          <UserBox onLogout={deconnexion} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-2 z-40 mx-2 mt-2 lg:hidden">
            <div className="liquid flex items-center justify-between rounded-full py-2 pl-4 pr-2">
              <Logo />
              <IconButton icon={open ? 'close' : 'menu'} label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} />
            </div>
            {open && <div className="glass-strong mt-2 max-h-[70vh] overflow-y-auto rounded-lg p-4">{<EspaceNav onNavigate={() => setOpen(false)} />}</div>}
          </header>
          <main key={pathname} className="page mx-auto w-full max-w-site flex-1 px-4 py-8 md:px-8">
            {moi && <Outlet />}
          </main>
        </div>
      </div>
    </div>
  );
}

function UserBox({ onLogout }: { onLogout: () => void }) {
  const { moi } = useStore();
  if (!moi) return null;
  return (
    <div className="mt-6 rounded-lg border border-white/80 bg-white/55 p-3 shadow-[inset_0_1px_0_#fff]">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-800 text-label-md text-on-primary shadow-sm">{moi.prenom[0]}{moi.nom[0]}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-label-lg">{moi.prenom} {moi.nom}</p>
          <p className="truncate text-body-sm text-on-surface-variant">{moi.email}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-outline-variant/60 pt-2">
        <Link to="/" className="inline-flex items-center gap-1 text-body-sm text-primary hover:underline"><Icon name="home" className="!text-[18px]" />Site public</Link>
        <IconButton icon="logout" label="Se déconnecter" tone="danger" onClick={onLogout} />
      </div>
    </div>
  );
}

/** EX-SEC-01 : une page non permise n'existe pas pour l'utilisateur. */
export function RequirePermission({ perm, children }: { perm: Permission; children: ReactNode }) {
  const { role } = useStore();
  return can(role, perm) ? <>{children}</> : <NotFound />;
}

/** Logo : un petit emblème et le nom de l'association. */
function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 font-display text-[22px] font-semibold tracking-wide text-tertiary">
      <span aria-hidden="true" className="liquid-dark grid h-9 w-9 place-items-center rounded-[11px] pb-0.5 font-display text-[20px] font-bold leading-none !text-amber-300">A</span>
      AILES
    </Link>
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-task px-6 py-24 text-center">
      <Icon name="explore_off" className="!text-[48px] text-outline" />
      <p className="font-display text-display-lg text-tertiary">404</p>
      <h1 className="mt-2 text-headline-md">Page introuvable.</h1>
      <Link to="/" className="mt-6 inline-block text-primary underline">Revenir à l’accueil</Link>
    </div>
  );
}

export { DEMO_COMPTES };
