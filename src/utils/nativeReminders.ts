/**
 * Avisos locais da app nativa (Android / iOS). O plugin só é carregado
 * dentro do telemóvel, por isso este ficheiro não pesa na versão web.
 */

export interface NativeReminder {
  id: number;
  at: Date;
  title: string;
  body: string;
  itemId: string;
}

async function plugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return LocalNotifications;
}

export async function requestNativeReminderPermission(): Promise<boolean> {
  const ln = await plugin();
  let perm = await ln.checkPermissions();
  if (perm.display !== 'granted') perm = await ln.requestPermissions();
  return perm.display === 'granted';
}

/** Retira da agenda do sistema todos os avisos do Keeply ainda por mostrar. */
export async function clearNativeReminders(): Promise<void> {
  const ln = await plugin();
  const { notifications } = await ln.getPending();
  if (notifications.length) {
    await ln.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
  }
}

/** Substitui a agenda de avisos pela lista dada. Devolve false sem permissão. */
export async function scheduleNativeReminders(list: NativeReminder[]): Promise<boolean> {
  const ln = await plugin();
  const perm = await ln.checkPermissions();
  if (perm.display !== 'granted') return false;
  await clearNativeReminders();
  if (list.length === 0) return true;
  await ln.schedule({
    notifications: list.map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      schedule: { at: r.at, allowWhileIdle: true },
      extra: { itemId: r.itemId },
    })),
  });
  return true;
}

/** Toque num aviso abre a garantia correspondente. Devolve a função para parar de ouvir. */
export async function listenReminderTaps(open: (itemId: string) => void): Promise<() => void> {
  const ln = await plugin();
  const handle = await ln.addListener('localNotificationActionPerformed', (ev) => {
    const id = ev.notification.extra?.itemId;
    if (typeof id === 'string') open(id);
  });
  return () => {
    void handle.remove();
  };
}
