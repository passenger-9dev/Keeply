import { useState, type ChangeEvent } from 'react';
import { Download, Lock, Upload } from 'lucide-react';
import { exportVaultZip, importVaultZip, isBackupEncrypted } from '../utils/backupZip';
import { Dialog } from './Dialog';
import { saveFile } from '../utils/platform';
import { useToast } from './Toast';

interface BackupModalProps {
  onClose: () => void;
}

export function BackupModal({ onClose }: BackupModalProps) {
  const [exportPassword, setExportPassword] = useState('');
  const [importPassword, setImportPassword] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function handleExport() {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const blob = await exportVaultZip(exportPassword);
      const stamp = new Date().toISOString().split('T')[0];
      await saveFile(blob, `keeply-backup-${stamp}.zip`, 'Backup Keeply');
      const msg = exportPassword.trim()
        ? 'Backup encriptado (.zip) exportado com sucesso.'
        : 'Backup (.zip) exportado com sucesso.';
      setStatusMsg(msg);
      toast('Backup exportado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao exportar backup.');
    } finally {
      setBusy(false);
    }
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setPendingFile(file);

    try {
      const encrypted = await isBackupEncrypted(file);
      setNeedsPassword(encrypted);
      if (!encrypted) {
        await runImport(file);
      }
    } catch {
      setErrorMsg('Ficheiro .zip inválido.');
    }
  }

  async function runImport(fileToUse = pendingFile) {
    if (!fileToUse) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const count = await importVaultZip(fileToUse, importPassword);
      setStatusMsg(`${count} garantia(s) restaurada(s) com sucesso.`);
      toast(`Backup restaurado: ${count} garantia(s).`);
      setPendingFile(null);
      setImportPassword('');
      setNeedsPassword(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao importar backup.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title="Backup e restauro local" titleId="backup-title" onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <h3 className="text-sm font-semibold text-matte">Exportar cofre (.zip)</h3>
          <p className="mt-1 text-xs text-slate-400">
            Inclui todas as garantias e imagens. Define uma palavra-passe para encriptar com
            AES-GCM.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="password"
                aria-label="Palavra-passe do backup (opcional)"
                value={exportPassword}
                onChange={(e) => setExportPassword(e.target.value)}
                placeholder="Palavra-passe (opcional)"
                className="field pl-9!"
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-dark disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Exportar
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <h3 className="text-sm font-semibold text-matte">Restaurar cofre (.zip)</h3>
          <p className="mt-1 text-xs text-slate-400">
            Importa registos sem duplicar garantias já existentes.
          </p>

          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/10">
            <Upload className="h-4 w-4" />
            <span>{pendingFile ? pendingFile.name : 'Selecionar ficheiro .zip'}</span>
            <input type="file" accept=".zip" onChange={handleFileSelect} className="sr-only" />
          </label>

          {needsPassword && (
            <div className="mt-3 flex gap-2">
              <input
                type="password"
                aria-label="Palavra-passe do backup"
                value={importPassword}
                onChange={(e) => setImportPassword(e.target.value)}
                placeholder="Palavra-passe do backup"
                className="field flex-1"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => runImport()}
                className="rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-dark disabled:opacity-50"
              >
                Restaurar
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <p role="status" className="rounded-xl bg-cobalt/10 p-3 text-xs font-medium text-blue-200">
            {statusMsg}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="rounded-xl bg-coral/10 p-3 text-xs font-medium text-coral">
            {errorMsg}
          </p>
        )}
      </div>
    </Dialog>
  );
}
