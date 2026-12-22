import { EditProfileAction } from '@/components/settings/edit-profile-action';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { BackLink } from '@/components/ui/back-link';
import styles from '@/app/(app)/app-pages.module.css';

export default async function SettingsPage() {
  const user = await requireUser('/settings');
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader) {
    return null;
  }

  return (
    <section className={styles.narrowContentPage} aria-labelledby="settings-title">
      <BackLink href="/dashboard">Panel</BackLink>
      <header className={styles.pageHeader}>
        <div>
          <h1 id="settings-title" className={styles.title}>
            Ajustes
          </h1>
          <p className={styles.lead}>
            Tu nombre visible y zona horaria se usan en la app y en los informes mensuales.
          </p>
        </div>
      </header>
      <dl className={styles.stack}>
        <div>
          <dt className={styles.lead}>Correo</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt className={styles.lead}>Nombre visible</dt>
          <dd>{user.displayName}</dd>
        </div>
        <div>
          <dt className={styles.lead}>Zona horaria</dt>
          <dd>{user.timezone}</dd>
        </div>
      </dl>
      <EditProfileAction initial={user} />
    </section>
  );
}
