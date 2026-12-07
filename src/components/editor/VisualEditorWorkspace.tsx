import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  History,
  Monitor,
  PanelLeft,
  PanelRight,
  Redo2,
  Rocket,
  Save,
  Shield,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContext';
import { useVisualEditor } from '../../context/VisualEditorContext';
import { formatAuthError } from '../../lib/firebase';
import { ElementLibrary } from './ElementLibrary';
import { PropertiesPanel } from './PropertiesPanel';
import { VersionHistoryModal } from './VersionHistoryModal';

interface VisualEditorWorkspaceProps {
  onNavigateAdmin: () => void;
  onNavigateHome: () => void;
  children: ReactNode;
}

export function VisualEditorWorkspace({
  onNavigateAdmin,
  onNavigateHome,
  children,
}: VisualEditorWorkspaceProps) {
  const {
    authReady,
    checkingAdmin,
    user,
    isAdmin,
    signInWithGoogle,
    saveDraft,
    publishSite,
    lastDraftAt,
    lastPublishedAt,
  } = useSiteContent();

  const {
    draft,
    isPreviewMode,
    setPreviewMode,
    device,
    setDevice,
    isDirtyDraft,
    hasUnpublishedChanges,
    canUndo,
    canRedo,
    undo,
    redo,
    selectElement,
    hasLocalRecovery,
    recoverLocalDraft,
    dismissLocalRecovery,
    clearLocalBackup,
  } = useVisualEditor();

  const [showLibrary, setShowLibrary] = useState(true);
  const [showProperties, setShowProperties] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [busyAction, setBusyAction] = useState<'draft' | 'publish' | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Auth protection for /editor
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] font-admin flex items-center justify-center p-6">
        <div className="bg-white border border-brand-gray/15 rounded-lg p-8 max-w-md w-full text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-2 border-brand-teal/30 border-t-brand-teal animate-spin mx-auto" />
          <p className="text-sm font-medium text-brand-gray">Verificando acesso ao Editor Visual...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] font-admin flex items-center justify-center p-6">
        <div className="bg-white border border-brand-gray/15 rounded-lg p-8 max-w-md w-full space-y-5 text-center">
          <div className="w-12 h-12 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mx-auto">
            <Shield size={22} />
          </div>
          <h1 className="text-xl font-bold text-brand-gray">Editor Visual Restrito</h1>
          <p className="text-xs text-brand-gray/75 leading-relaxed">
            Somente administradores autenticados podem abrir o modo de edição visual do site.
          </p>
          {authError && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 text-left leading-relaxed">
              {authError}
            </div>
          )}
          <div className="space-y-2.5">
            {!user && (
              <button
                type="button"
                onClick={async () => {
                  setAuthError(null);
                  try {
                    await signInWithGoogle();
                  } catch (error) {
                    setAuthError(formatAuthError(error));
                  }
                }}
                className="w-full py-2.5 px-4 bg-brand-teal text-white rounded text-xs font-semibold hover:brightness-110"
              >
                Entrar com Google
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="w-full py-2.5 px-4 bg-brand-gray text-white rounded text-xs font-semibold hover:brightness-110"
            >
              Ir para Painel Admin
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full py-2.5 px-4 border border-brand-gray/20 text-brand-gray rounded text-xs font-semibold hover:bg-neutral-50"
            >
              Ver Site Público
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveDraft = async () => {
    setBusyAction('draft');
    setFeedback(null);
    try {
      await saveDraft(draft);
      clearLocalBackup();
      setFeedback({
        type: 'success',
        text: 'Rascunho salvo com segurança. Visitantes ainda não veem até você clicar em Publicar.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao salvar rascunho.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePublish = async () => {
    setBusyAction('publish');
    setFeedback(null);
    try {
      await publishSite(draft);
      clearLocalBackup();
      setFeedback({
        type: 'success',
        text: 'Alterações publicadas! O site ao vivo já foi atualizado para todos os visitantes.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao publicar alterações.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const viewportWidthClass =
    device === 'mobile'
      ? 'w-[390px] max-w-full shadow-2xl border border-brand-gray/20 rounded-xl overflow-hidden my-6'
      : device === 'tablet'
        ? 'w-[768px] max-w-full shadow-2xl border border-brand-gray/20 rounded-xl overflow-hidden my-6'
        : 'w-full';

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#E8E4DA]">
      {/* Top Editor Toolbar */}
      <header className="h-14 shrink-0 bg-[#1F2D36] text-white px-3 md:px-5 flex items-center justify-between gap-3 z-50 border-b border-white/10 font-admin select-none">
        {/* Left: Back + Panel Toggles + Undo/Redo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Painel Admin</span>
          </button>

          {!isPreviewMode && (
            <>
              <button
                type="button"
                onClick={() => setShowLibrary((v) => !v)}
                title="Alternar Biblioteca de Elementos"
                className={`p-2 rounded text-xs transition-colors ${
                  showLibrary ? 'bg-brand-teal text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <PanelLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setShowProperties((v) => !v)}
                title="Alternar Painel de Propriedades"
                className={`p-2 rounded text-xs transition-colors ${
                  showProperties ? 'bg-brand-teal text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <PanelRight size={15} />
              </button>

              <div className="h-5 w-px bg-white/15 mx-0.5 hidden md:block" />

              <button
                type="button"
                disabled={!canUndo}
                onClick={undo}
                title="Desfazer"
                className="p-2 rounded bg-white/10 hover:bg-white/20 disabled:opacity-35"
              >
                <Undo2 size={14} />
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={redo}
                title="Refazer"
                className="p-2 rounded bg-white/10 hover:bg-white/20 disabled:opacity-35"
              >
                <Redo2 size={14} />
              </button>
            </>
          )}
        </div>

        {/* Center: Responsive Device Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-black/25 p-1 rounded-md">
          {(
            [
              { id: 'desktop', label: 'Computador', icon: Monitor },
              { id: 'tablet', label: 'Tablet', icon: Tablet },
              { id: 'mobile', label: 'Celular', icon: Smartphone },
            ] as const
          ).map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                title={d.label}
                className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  device === d.id ? 'bg-brand-teal text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                <Icon size={13} />
                <span className="hidden xl:inline">{d.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: History, Preview, Save Draft, Publish */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            title="Histórico de Versões"
            className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <History size={14} />
            <span className="hidden lg:inline">Versões</span>
          </button>

          <button
            type="button"
            onClick={() => {
              selectElement(null);
              setPreviewMode(!isPreviewMode);
            }}
            className={`px-2.5 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              isPreviewMode
                ? 'bg-brand-orange text-white'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            {isPreviewMode ? <EyeOff size={14} /> : <Eye size={14} />}
            <span className="hidden sm:inline">
              {isPreviewMode ? 'Voltar a Editar' : 'Pré-visualizar'}
            </span>
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleSaveDraft}
            className="px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <Save size={14} />
            <span>
              {busyAction === 'draft'
                ? 'Salvando...'
                : isDirtyDraft
                  ? 'Salvar Rascunho*'
                  : 'Salvar Rascunho'}
            </span>
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handlePublish}
            className={`px-3.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all disabled:opacity-50 ${
              hasUnpublishedChanges
                ? 'bg-brand-orange text-white hover:brightness-110 shadow-md'
                : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            {busyAction === 'publish' ? (
              'Publicando...'
            ) : hasUnpublishedChanges ? (
              <>
                <Rocket size={14} /> Publicar
              </>
            ) : (
              <>
                <Check size={14} /> Publicado
              </>
            )}
          </button>
        </div>
      </header>

      {/* Recovery / Feedback Bar */}
      {(hasLocalRecovery || feedback) && (
        <div className="bg-white border-b border-brand-gray/15 px-4 py-2 font-admin text-xs flex flex-wrap items-center justify-between gap-3 z-40">
          {hasLocalRecovery ? (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-semibold text-brand-orange">
                Encontramos alterações locais não salvas de uma sessão anterior.
              </span>
              <button
                type="button"
                onClick={recoverLocalDraft}
                className="px-2.5 py-1 rounded bg-brand-teal text-white font-semibold"
              >
                Restaurar rascunho local
              </button>
              <button
                type="button"
                onClick={dismissLocalRecovery}
                className="px-2.5 py-1 rounded border border-brand-gray/20 text-brand-gray"
              >
                Descartar
              </button>
            </div>
          ) : feedback ? (
            <div
              className={`font-medium ${
                feedback.type === 'success' ? 'text-emerald-800' : 'text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          <div className="flex items-center gap-3 ml-auto text-[11px] text-brand-gray/60 tabular-nums">
            {lastDraftAt && <span>Rascunho: {lastDraftAt.toLocaleTimeString('pt-BR')}</span>}
            {lastPublishedAt && (
              <span>Publicado: {lastPublishedAt.toLocaleTimeString('pt-BR')}</span>
            )}
            {feedback && (
              <button type="button" onClick={() => setFeedback(null)} className="text-brand-gray">
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Workspace Body: Left Library + Center Site Canvas + Right Properties */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {!isPreviewMode && showLibrary && <ElementLibrary />}

        {/* Live Site Canvas */}
        <div
          onClick={() => {
            if (!isPreviewMode) selectElement(null);
          }}
          className="flex-1 overflow-y-auto overflow-x-hidden flex justify-center items-start bg-[#DCD7CA]"
        >
          <div
            className={`${viewportWidthClass} bg-brand-cream transition-all duration-200 relative min-h-full`}
          >
            {children}
          </div>
        </div>

        {!isPreviewMode && showProperties && <PropertiesPanel />}
      </div>

      <VersionHistoryModal open={showHistory} onClose={() => setShowHistory(false)} />
    </div>
  );
}
