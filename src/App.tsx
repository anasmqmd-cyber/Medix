import { Shell } from './components/Shell';
import { useLang } from './lib/lang';
import { useRoute } from './lib/useRoute';
import { useSession } from './lib/useSession';
import { Capture } from './screens/Capture';
import { Home } from './screens/Home';
import { Login } from './screens/Login';
import { SyncProvider } from './lib/sync/SyncProvider';
import { Placeholder } from './screens/Placeholder';
import { Settings } from './screens/Settings';

export default function App() {
  const { session, loading } = useSession();
  const route = useRoute();
  const { t } = useLang();

  if (loading) return <div className="center muted">{t('loading')}</div>;
  if (!session) return <Login />;
  const userId = session.user.id;
  return (
    <SyncProvider key={userId} userId={userId}>
      {route === 'capture' ? (
        <Capture />
      ) : (
        <Shell route={route}>
          {route === 'home' && <Home />}
          {route === 'settings' && <Settings email={session.user.email ?? ''} />}
          {(route === 'library' || route === 'inbox' || route === 'search') && <Placeholder />}
        </Shell>
      )}
    </SyncProvider>
  );
}
