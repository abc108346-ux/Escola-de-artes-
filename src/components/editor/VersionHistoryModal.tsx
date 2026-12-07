import { useEffect, useState } from 'react';
import { Clock, History, RotateCcw, Trash2, X } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContext';
import { useVisualEditor } from '../../context/VisualEditorContext';
import type { AdminLogRecord, SiteVersionRecord } from '../../types/siteContent';

interface VersionHistoryModalProps {
  open: boolean;
  onClose: () => void;
}

export function VersionHistoryModal({ open, onClose }: VersionHistoryModalProps) {
  const { loadVersions, deleteVersion, loadAuditLogs, saveDraft } = useSiteContent();
  const { replaceDraft } = useVisualEditor();

  const [tab, setTab] = useState<'versions' | 'logs'>('versions');
  const [versions, setVersions] = useState<SiteVersionRecord[]>([]);
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    Promise.all([loadVersions(), loadAuditLogs()])
      .then(([vers, lg]) => {
        setVersions(vers);
        setLogs(lg);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Erro ao carregar histórico.');
      })
      .finally(() => setLoading(false));
  }, [open, loadVersions, loadAuditLogs]);

  if (!open) return null;

  const handleRestore = async (ver: SiteVersionRecord) => {
    setRestoringId(ver.id);
    setError(null);
    try {
      replaceDraft(ver.snapshot);
      await saveDraft(ver.snapshot, `Restaurado de: ${ver.label}`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao restaurar versão.');
    } finally {
      setRestoringId(null);
    }
  };

  const handleDelete = async (versionId: string) => {
    try {
      await deleteVersion(versionId);
      setVersions((prev) => prev.filter((v) => v.id !== versionId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir versão.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 font-admin">
      <div className="bg-white border border-brand-gray/20 rounded-lg max-w-2xl w-full max-h-[82vh] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-brand-gray/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <History size={18} className="text-brand-teal" />
            <h2 className="text-base font-bold text-brand-gray">Histórico de Versões & Auditoria</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-neutral-100 text-brand-gray/70"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 pt-3 border-b border-brand-gray/10 flex gap-4">
          <button
            type="button"
            onClick={() => setTab('versions')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
              tab === 'versions'
                ? 'border-brand-teal text-brand-teal'
                : 'border-transparent text-brand-gray/65 hover:text-brand-gray'
            }`}
          >
            Versões Salvas ({versions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('logs')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
              tab === 'logs'
                ? 'border-brand-teal text-brand-teal'
                : 'border-transparent text-brand-gray/65 hover:text-brand-gray'
            }`}
          >
            Registro de Alterações ({logs.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {error && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-xs text-brand-gray/60 py-8 text-center">Carregando histórico...</p>
          ) : tab === 'versions' ? (
            versions.length === 0 ? (
              <p className="text-xs text-brand-gray/60 py-8 text-center">
                Nenhuma versão registrada ainda. Ao salvar rascunhos ou publicar, os pontos de
                restauração aparecerão aqui.
              </p>
            ) : (
              versions.map((ver) => (
                <div
                  key={ver.id}
                  className="p-3.5 rounded-md border border-brand-gray/15 bg-neutral-50 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-bold uppercase tracking-wider text-[10px] ${
                          ver.kind === 'published' ? 'text-emerald-700' : 'text-brand-teal'
                        }`}
                      >
                        {ver.kind === 'published' ? 'Publicado' : 'Rascunho'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-brand-gray truncate">{ver.label}</span>
                    </div>
                    <div className="text-[11px] text-brand-gray/65 flex items-center gap-2 tabular-nums">
                      <Clock size={11} />
                      <span>
                        {ver.createdAt ? ver.createdAt.toLocaleString('pt-BR') : 'Agora'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{ver.createdByEmail}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={restoringId === ver.id}
                      onClick={() => handleRestore(ver)}
                      className="px-3 py-1.5 rounded bg-brand-teal text-white text-xs font-semibold hover:brightness-110 flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RotateCcw size={12} />
                      {restoringId === ver.id ? 'Restaurando...' : 'Restaurar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ver.id)}
                      title="Excluir snapshot"
                      className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 bg-white"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )
          ) : logs.length === 0 ? (
            <p className="text-xs text-brand-gray/60 py-8 text-center">
              Nenhuma ação administrativa registrada ainda.
            </p>
          ) : (
            <div className="divide-y divide-brand-gray/10">
              {logs.map((lg) => (
                <div key={lg.id} className="py-2.5 flex items-baseline justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-brand-gray">{lg.summary}</span>
                    <div className="text-[11px] text-brand-gray/60 truncate">{lg.actorEmail}</div>
                  </div>
                  <span className="text-[11px] text-brand-gray/55 tabular-nums shrink-0">
                    {lg.createdAt ? lg.createdAt.toLocaleString('pt-BR') : 'Agora'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
