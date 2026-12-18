import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './data/store';
import { accueilModule, dansModule, MODULE } from './demo/module';
import ConfirmationEmail from './pages/public/ConfirmationEmail';
import Paiement from './pages/public/Paiement';
import { DemoBar, EspaceLayout, NotFound, PublicLayout, RequirePermission } from './components/layouts';
import Association from './pages/public/Association';
import Actions from './pages/public/Actions';
import Engager from './pages/public/Engager';
import Tarifs from './pages/public/Tarifs';
import Contact from './pages/public/Contact';
import Adhesion from './pages/public/Adhesion';
import Connexion from './pages/public/Connexion';
import Legal from './pages/public/Legal';
import TableauDeBord from './pages/espace/TableauDeBord';
import DocumentAdministratif from './pages/espace/DocumentAdministratif';
import Groupes from './pages/espace/Groupes';
import GroupeDetail from './pages/espace/GroupeDetail';
import Profil from './pages/espace/Profil';
import DevenirFormateur from './pages/espace/DevenirFormateur';
import AdminAdhesions from './pages/admin/Adhesions';
import AdminCandidatures from './pages/admin/Candidatures';
import AdminCotisations from './pages/admin/Cotisations';
import AdminGroupes from './pages/admin/Groupes';
import AdminDocuments from './pages/admin/Documents';
import ConfigTarifs from './pages/config/Tarifs';
import ConfigLimites from './pages/config/Limites';
import ConfigListes from './pages/config/Listes';
import ConfigRoles from './pages/config/Roles';
import ConfigRgpd from './pages/config/Rgpd';
import ConfigJournal from './pages/config/Journal';

// Pages lourdes chargées à la demande : FullCalendar, JSZip, TipTap + Yjs.
const Agenda = lazy(() => import('./pages/espace/Agenda'));
const Documents = lazy(() => import('./pages/espace/Documents'));
const FeuillePage = lazy(() => import('./pages/espace/Feuille'));
const Votes = lazy(() => import('./pages/espace/Votes'));
const Chargement = <p className="text-body-md text-on-surface-variant">Chargement…</p>;

export default function App() {
  const { pathname } = useLocation();
  const { role } = useStore();
  // Démo d'un seul module : toute autre page renvoie à la page d'arrivée de la démo.
  if (MODULE && !dansModule(pathname)) return <Navigate to={accueilModule(role)} replace />;
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Association />} />
        <Route path="actions" element={<Actions />} />
        <Route path="engager" element={<Engager />} />
        <Route path="tarifs" element={<Tarifs />} />
        <Route path="contact" element={<Contact />} />
        <Route path="adhesion" element={<Adhesion />} />
        <Route path="confirmation-email" element={<ConfirmationEmail />} />
        <Route path="paiement" element={<Paiement />} />
        <Route path="connexion" element={<Connexion />} />
        <Route path="mentions" element={<Legal page="mentions" />} />
        <Route path="confidentialite" element={<Legal page="confidentialite" />} />
      </Route>
      <Route element={<RequirePermission perm="espace"><EspaceLayout /></RequirePermission>}>
        <Route path="espace" element={<TableauDeBord />} />
        <Route path="espace/agenda" element={<Suspense fallback={Chargement}><Agenda /></Suspense>} />
        <Route path="espace/documents" element={<Suspense fallback={Chargement}><Documents /></Suspense>} />
        <Route path="espace/documents/:quoi" element={<DocumentAdministratif />} />
        <Route path="espace/groupes" element={<Groupes />} />
        <Route path="espace/groupes/:id" element={<GroupeDetail />} />
        <Route path="espace/votes" element={<Suspense fallback={Chargement}><Votes /></Suspense>} />
        <Route path="espace/feuilles/:id" element={<Suspense fallback={Chargement}><FeuillePage /></Suspense>} />
        <Route path="espace/profil" element={<Profil />} />
        <Route path="espace/devenir-formateur" element={<RequirePermission perm="formateur.candidater"><DevenirFormateur /></RequirePermission>} />
        <Route path="admin/adhesions" element={<RequirePermission perm="admin"><AdminAdhesions /></RequirePermission>} />
        <Route path="admin/candidatures" element={<RequirePermission perm="admin"><AdminCandidatures /></RequirePermission>} />
        <Route path="admin/cotisations" element={<RequirePermission perm="admin"><AdminCotisations /></RequirePermission>} />
        <Route path="admin/groupes" element={<RequirePermission perm="admin"><AdminGroupes /></RequirePermission>} />
        <Route path="admin/documents" element={<RequirePermission perm="admin"><AdminDocuments /></RequirePermission>} />
        <Route path="config/tarifs" element={<RequirePermission perm="config"><ConfigTarifs /></RequirePermission>} />
        <Route path="config/limites" element={<RequirePermission perm="config"><ConfigLimites /></RequirePermission>} />
        <Route path="config/listes" element={<RequirePermission perm="config"><ConfigListes /></RequirePermission>} />
        <Route path="config/roles" element={<RequirePermission perm="config"><ConfigRoles /></RequirePermission>} />
        <Route path="config/rgpd" element={<RequirePermission perm="config"><ConfigRgpd /></RequirePermission>} />
        <Route path="config/journal" element={<RequirePermission perm="config"><ConfigJournal /></RequirePermission>} />
        <Route path="espace/*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<><DemoBar /><NotFound /></>} />
    </Routes>
  );
}
