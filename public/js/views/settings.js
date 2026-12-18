import { h, card, pageTitle, btn, toast, link } from '../lib/ui.js';
import { normalize } from '../lib/store.js';
import { enableSync, push, pull, deleteRemote } from '../lib/sync.js';
import { serverMeta } from '../lib/api.js';
import { saveTextFile } from '../lib/native.js';

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; else delete root.dataset.theme;
}

export default function settings({ store, rerender }) {
  const s = store.get();
  const p = s.profile;
  const name = h('input', { id: 'name', value: p.name, maxlength: 40, autocomplete: 'given-name' });
  const target = h('select', { id: 'target' }, [['both', 'CDS and AFCAT'], ['cds', 'CDS'], ['afcat', 'AFCAT']].map(([v, l]) => h('option', { value: v, selected: p.target === v }, l)));
  const examDate = h('input', { id: 'examDate', type: 'date', value: p.examDate });
  const service = h('select', { id: 'service' }, [['army', 'Army'], ['navy', 'Navy'], ['airforce', 'Air Force']].map(([v, l]) => h('option', { value: v, selected: p.service === v }, l)));
  const theme = h('select', { id: 'theme' }, [['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => h('option', { value: v, selected: s.settings.theme === v }, l)));

  const profile = h('form', { onSubmit: (e) => {
    e.preventDefault();
    store.update((st) => { st.profile.name = name.value.trim().slice(0, 40); st.profile.target = target.value; st.profile.examDate = examDate.value; st.profile.service = service.value; st.settings.theme = theme.value; });
    applyTheme(theme.value);
    toast('Saved');
  } },
    h('div', { class: 'grid-2' },
      h('div', {}, h('label', { for: 'name' }, 'First name (optional)'), name),
      h('div', {}, h('label', { for: 'target' }, 'Target exam'), target),
      h('div', {}, h('label', { for: 'examDate' }, 'Exam date'), examDate),
      h('div', {}, h('label', { for: 'service' }, 'Preferred service'), service),
      h('div', {}, h('label', { for: 'theme' }, 'Theme'), theme),
    ),
    h('div', { class: 'row', style: { marginTop: '.75rem' } }, h('button', { class: 'btn primary', type: 'submit' }, 'Save')),
  );

  // ---- backup
  const exportData = async () => {
    const data = structuredClone(store.get());
    data.settings.sync.key = ''; // never export the secret
    try {
      const how = await saveTextFile(`commissionprep-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2));
      store.update((st) => { st.settings.lastBackup = Date.now(); });
      toast(how === 'shared' ? 'Choose where to keep your backup (Files, Drive, WhatsApp…)' : 'Backup file downloaded');
    } catch (e) {
      if (!/cancel/i.test(String(e?.message))) toast(`Could not save the backup: ${e?.message || e}`, 'bad');
    }
  };
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onChange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5_000_000) { toast('File too large.', 'bad'); return; }
    try {
      const data = normalize(JSON.parse(await f.text()));
      if (!confirm('Replace all data on this device with this backup?')) return;
      data.settings.sync = store.get().settings.sync;
      store.replace(data);
      toast('Backup restored');
      rerender();
    } catch { toast('That file is not a valid backup.', 'bad'); }
  } });

  // ---- sync
  const sync = s.settings.sync;
  const syncBox = h('div', {});
  const idIn = h('input', { placeholder: 'Sync ID', 'aria-label': 'Sync ID' });
  const keyIn = h('input', { placeholder: 'Sync key', 'aria-label': 'Sync key', type: 'password' });
  const cloudCard = card(h('h2', {}, 'Cloud backup'), syncBox);
  // Without a server, cloud backup cannot work: say so instead of offering it.
  serverMeta().then((meta) => {
    if (meta || sync.enabled) return;
    syncBox.replaceChildren(h('p', {}, 'Cloud backup needs the CommissionPrep server, which is not running for this copy of the app yet.'),
      h('p', { class: 'small' }, h('strong', {}, 'Until then: '), 'use "Export backup" above every week or two and keep the file in Google Drive, Files or WhatsApp. If you lose or reset this phone, "Import backup" brings everything back.'));
  });
  if (sync.enabled) {
    syncBox.append(
      h('p', {}, 'Cloud backup is ON. Your data is saved to the server a few seconds after each change.'),
      h('p', { class: 'small' }, 'To restore on another phone, you need both of these. Keep them private.'),
      h('p', {}, h('strong', {}, 'Sync ID: '), h('code', {}, sync.id)),
      h('p', {}, h('strong', {}, 'Sync key: '), h('code', { style: { wordBreak: 'break-all' } }, sync.key)),
      h('div', { class: 'row' },
        btn('Back up now', async () => { try { await push(store); toast('Backed up'); } catch (e) { toast(`Backup failed: ${e.message}`, 'bad'); } }),
        btn('Turn off & delete cloud copy', async () => { if (!confirm('Delete your cloud copy? Data on this device is kept.')) return; try { await deleteRemote(store); toast('Cloud copy deleted'); rerender(); } catch (e) { toast(`Failed: ${e.message}`, 'bad'); } }, 'danger'),
      ),
    );
  } else {
    syncBox.append(
      h('p', {}, 'Optional. No account, email or phone number is needed. A random ID and key are created on this device.'),
      btn('Turn on cloud backup', async () => { enableSync(store); try { await push(store); toast('Cloud backup on'); } catch (e) { toast(`Server not reachable: ${e.message}. Will retry later.`, 'bad'); } rerender(); }, 'primary'),
      h('h3', {}, 'Restore from another device'),
      h('div', { class: 'grid-2' }, idIn, keyIn),
      h('div', { class: 'row', style: { marginTop: '.5rem' } }, btn('Restore', async () => {
        if (!idIn.value.trim() || !keyIn.value.trim()) { toast('Enter both ID and key', 'bad'); return; }
        if (!confirm('Replace all data on this device with the cloud copy?')) return;
        try { await pull(store, idIn.value.trim(), keyIn.value.trim()); toast('Restored'); rerender(); } catch (e) { toast(e.status === 404 || e.status === 401 ? 'ID or key is incorrect.' : `Restore failed: ${e.message}`, 'bad'); }
      })),
    );
  }

  return h('div', {},
    pageTitle('Settings'),
    card(h('h2', {}, 'Profile'), profile),
    card(h('h2', {}, 'Backup & restore (file)'), h('p', { class: 'small muted' }, s.settings.lastBackup ? `Last backup: ${new Date(s.settings.lastBackup).toLocaleDateString()}. Save all your data as a file, or restore it on a new phone.` : 'You have not backed up yet. Save all your data as a file, or restore it on a new phone.'),
      h('div', { class: 'row' }, btn('Export backup', exportData), btn('Import backup', () => fileIn.click()), fileIn)),
    cloudCard,
    card(h('h2', {}, 'Privacy'),
      h('p', {}, 'Your progress is stored on this device. Nothing is sent anywhere unless you turn on cloud backup or use the AI coach. Error reports contain no personal data.'),
      h('p', {}, link('Read the full privacy policy', 'privacy.html'))),
    card(h('h2', {}, 'Danger zone'), btn('Erase all data on this device', () => {
      if (confirm('This permanently erases all progress on this device. Continue?')) { store.reset(); applyTheme('auto'); toast('All data erased'); location.hash = '#/'; }
    }, 'danger')),
    h('p', { class: 'small muted' }, 'CommissionPrep v1.3.0 · Not affiliated with UPSC, the Indian Army, Indian Navy or Indian Air Force.'),
  );
}
