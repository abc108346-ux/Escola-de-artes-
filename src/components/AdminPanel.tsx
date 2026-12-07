import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  Instagram,
  Layout,
  LogOut,
  Menu,
  MessageSquareQuote,
  Paintbrush,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContext';
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/firebase';
import {
  DEFAULT_SITE_CONTENT,
  type AdminLogRecord,
  type AdminUserRecord,
  type EspetaculoSpan,
  type FormSubmissionRecord,
  type SiteContent,
  type SiteVersionRecord,
} from '../types/siteContent';

type AdminTab =
  | 'geral'
  | 'hero'
  | 'escola'
  | 'formacoes'
  | 'projetos'
  | 'espetaculo'
  | 'bastidores'
  | 'manifesto'
  | 'rodape'
  | 'mensagens'
  | 'versoes'
  | 'admins';

interface AdminPanelProps {
  onNavigateHome: () => void;
  onNavigateEditor: () => void;
}

const TABS: { id: AdminTab; label: string; icon: typeof Globe }[] = [
  { id: 'geral', label: 'Navegação & Logo', icon: Globe },
  { id: 'hero', label: 'Capa (Hero)', icon: Layout },
  { id: 'escola', label: 'A Escola', icon: Sparkles },
  { id: 'formacoes', label: 'Formações', icon: BookOpen },
  { id: 'projetos', label: 'Projetos', icon: FolderKanban },
  { id: 'espetaculo', label: 'Espetáculo', icon: ImageIcon },
  { id: 'bastidores', label: 'Bastidores', icon: Camera },
  { id: 'manifesto', label: 'Manifesto & Instagram', icon: Instagram },
  { id: 'rodape', label: 'CTA Final & Rodapé', icon: MessageSquareQuote },
  { id: 'mensagens', label: 'Mensagens Recebidas', icon: Inbox },
  { id: 'versoes', label: 'Versões & Auditoria', icon: History },
  { id: 'admins', label: 'Administradores', icon: Users },
];

const SPAN_OPTIONS: { value: EspetaculoSpan; label: string }[] = [
  { value: '8x2', label: 'Destaque Grande (8 colunas × 2 linhas)' },
  { value: '4x1', label: 'Padrão (4 colunas × 1 linha)' },
  { value: '5x2', label: 'Vertical Alto (5 colunas × 2 linhas)' },
  { value: '7x1', label: 'Horizontal Largo (7 colunas × 1 linha)' },
  { value: '3x1', label: 'Compacto (3 colunas × 1 linha)' },
  { value: '12x1', label: 'Faixa Completa (12 colunas × 1 linha)' },
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [removed] = copy.splice(index, 1);
  copy.splice(target, 0, removed);
  return copy;
}

function FieldLabel({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-brand-gray tracking-wide">{label}</span>
        {hint && <span className="text-[11px] text-brand-gray/55">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-brand-gray/20 rounded-md text-brand-gray placeholder:text-brand-gray/40 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-colors';

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-brand-gray/20 rounded-md text-brand-gray placeholder:text-brand-gray/40 focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-colors min-h-[88px] resize-y';

function ImageThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src.trim()) {
    return (
      <div className="w-14 h-14 rounded-md border border-dashed border-brand-gray/25 bg-brand-cream/50 flex items-center justify-center shrink-0 text-[10px] text-brand-gray/50 text-center px-1">
        Sem imagem
      </div>
    );
  }

  if (failed) {
    return (
      <div className="w-14 h-14 rounded-md border border-red-300 bg-red-50 flex items-center justify-center shrink-0 text-[10px] text-red-700 text-center px-1">
        Erro URL
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Pré-visualização'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-14 h-14 rounded-md border border-brand-gray/20 object-cover bg-brand-cream shrink-0"
    />
  );
}

function VisibilityToggle({
  visible,
  onChange,
  label,
}: {
  visible: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!visible)}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
        visible
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
          : 'bg-neutral-100 border-neutral-300 text-neutral-700 hover:bg-neutral-200'
      }`}
    >
      {visible ? <Eye size={14} /> : <EyeOff size={14} />}
      {visible ? `${label}: Visível` : `${label}: Oculta`}
    </button>
  );
}

export function AdminPanel({ onNavigateHome, onNavigateEditor }: AdminPanelProps) {
  const {
    content,
    draftContent,
    loadingContent,
    hasRemoteMain,
    lastPublishedAt,
    lastDraftAt,
    authReady,
    user,
    isAdmin,
    checkingAdmin,
    saveDraft,
    publishSite,
    discardDraftToPublished,
    loadVersions,
    deleteVersion,
    loadAuditLogs,
    loadFormSubmissions,
    deleteFormSubmission,
    signInWithGoogle,
    signOutUser,
    loadAdmins,
    addAdminUser,
    removeAdminUser,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<AdminTab>('geral');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(draftContent));
  const [saving, setSaving] = useState<'draft' | 'publish' | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  // Admins management state
  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);

  // Submissions & Versions/Logs state
  const [submissions, setSubmissions] = useState<FormSubmissionRecord[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [versions, setVersions] = useState<SiteVersionRecord[]>([]);
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const isDirtyDraft = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(draftContent),
    [draft, draftContent]
  );

  const hasUnpublished = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(content),
    [draft, content]
  );

  useEffect(() => {
    if (!isDirtyDraft) {
      setDraft(structuredClone(draftContent));
    }
  }, [draftContent, isDirtyDraft]);

  useEffect(() => {
    if (activeTab === 'admins' && isAdmin) {
      setLoadingAdmins(true);
      loadAdmins()
        .then((list) => setAdminsList(list))
        .catch((err) => {
          setAdminActionMsg(err instanceof Error ? err.message : 'Erro ao listar administradores.');
        })
        .finally(() => setLoadingAdmins(false));
    } else if (activeTab === 'mensagens' && isAdmin) {
      setLoadingSubmissions(true);
      loadFormSubmissions()
        .then((list) => setSubmissions(list))
        .catch((err) => {
          setSaveMessage({
            type: 'error',
            text: err instanceof Error ? err.message : 'Erro ao carregar mensagens.',
          });
        })
        .finally(() => setLoadingSubmissions(false));
    } else if (activeTab === 'versoes' && isAdmin) {
      setLoadingHistory(true);
      Promise.all([loadVersions(), loadAuditLogs()])
        .then(([vers, lg]) => {
          setVersions(vers);
          setLogs(lg);
        })
        .catch((err) => {
          setSaveMessage({
            type: 'error',
            text: err instanceof Error ? err.message : 'Erro ao carregar histórico.',
          });
        })
        .finally(() => setLoadingHistory(false));
    }
  }, [activeTab, isAdmin, loadAdmins, loadAuditLogs, loadFormSubmissions, loadVersions]);

  const handleSaveDraft = async () => {
    setSaving('draft');
    setSaveMessage(null);
    try {
      await saveDraft(draft);
      setSaveMessage({
        type: 'success',
        text: 'Rascunho salvo com sucesso. Clique em Publicar para atualizar o site ao vivo.',
      });
    } catch (error) {
      setSaveMessage({
        type: 'error',
        text:
          error instanceof Error
            ? `Erro ao salvar rascunho: ${error.message}`
            : 'Não foi possível salvar o rascunho.',
      });
    } finally {
      setSaving(null);
    }
  };

  const handlePublish = async () => {
    setSaving('publish');
    setSaveMessage(null);
    try {
      await publishSite(draft);
      setSaveMessage({
        type: 'success',
        text: 'Alterações publicadas com sucesso no site ao vivo.',
      });
    } catch (error) {
      setSaveMessage({
        type: 'error',
        text:
          error instanceof Error
            ? `Erro ao publicar: ${error.message}`
            : 'Não foi possível publicar as alterações.',
      });
    } finally {
      setSaving(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && isAdmin && isDirtyDraft && !saving) {
        e.preventDefault();
        void handleSaveDraft();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Não foi possível concluir o login com Google.'
      );
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  const handleAddAdmin = async () => {
    setAdminActionMsg(null);
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      setAdminActionMsg('Informe o UID e o e-mail do administrador.');
      return;
    }
    try {
      await addAdminUser(newAdminUid, newAdminEmail, newAdminName || newAdminEmail);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      const updated = await loadAdmins();
      setAdminsList(updated);
      setAdminActionMsg('Administrador adicionado com sucesso.');
    } catch (error) {
      setAdminActionMsg(error instanceof Error ? error.message : 'Erro ao adicionar administrador.');
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setAdminActionMsg(null);
    try {
      await removeAdminUser(uid);
      setAdminsList((prev) => prev.filter((a) => a.uid !== uid));
      setAdminActionMsg('Administrador removido.');
    } catch (error) {
      setAdminActionMsg(error instanceof Error ? error.message : 'Erro ao remover administrador.');
    }
  };

  // Loading auth screen
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] font-admin flex items-center justify-center p-6">
        <div className="bg-white border border-brand-gray/15 rounded-lg p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-brand-teal/30 border-t-brand-teal animate-spin mx-auto" />
          <p className="text-sm font-medium text-brand-gray">Verificando acesso administrativo...</p>
        </div>
      </div>
    );
  }

  // Login gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] font-admin flex items-center justify-center p-6">
        <div className="bg-white border border-brand-gray/15 rounded-lg p-8 md:p-10 max-w-md w-full space-y-6">
          <div className="flex items-center gap-4">
            <img
              src={content.general.logoUrl || '/logo.png'}
              alt="Escola Livre de Artes da Cena"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-brand-teal/20 shrink-0"
            />
            <div>
              <h1 className="text-xl font-bold text-brand-gray">Painel Administrativo</h1>
              <p className="text-xs text-brand-gray/65">Escola Livre de Artes da Cena</p>
            </div>
          </div>

          <p className="text-sm text-brand-gray/80 leading-relaxed">
            Faça login com a conta Google autorizada para editar textos, formações, projetos,
            galerias de imagens e links de todos os botões do site.
          </p>

          {authError && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 bg-brand-teal text-white rounded-md text-sm font-semibold hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              <Shield size={16} />
              Entrar com Google
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full py-2.5 px-4 bg-white border border-brand-gray/20 text-brand-gray rounded-md text-xs font-semibold hover:bg-brand-cream/40 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft size={14} />
              Voltar para o site
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unauthorized user screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] font-admin flex items-center justify-center p-6">
        <div className="bg-white border border-brand-gray/15 rounded-lg p-8 md:p-10 max-w-lg w-full space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-red-700 uppercase tracking-wider">
              Acesso Restrito
            </span>
            <h1 className="text-2xl font-bold text-brand-gray">Conta sem permissão de admin</h1>
            <p className="text-sm text-brand-gray/80 leading-relaxed">
              Você entrou como <strong>{user.email}</strong>, mas esta conta ainda não está
              autorizada a editar o site. Entre com a conta principal ({BOOTSTRAP_ADMIN_EMAIL}) ou
              solicite ao administrador que adicione o seu UID abaixo na aba Administradores.
            </p>
          </div>

          <div className="p-3.5 bg-neutral-50 border border-brand-gray/15 rounded-md flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-brand-gray/60">Seu UID</div>
              <div className="text-xs font-mono text-brand-gray truncate">{user.uid}</div>
            </div>
            <button
              type="button"
              onClick={handleCopyUid}
              className="px-3 py-1.5 bg-white border border-brand-gray/20 rounded text-xs font-medium text-brand-gray hover:bg-neutral-100 flex items-center gap-1.5 shrink-0"
            >
              {copiedUid ? <Check size={13} /> : <Copy size={13} />}
              {copiedUid ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={async () => {
                await signOutUser();
                await handleGoogleLogin();
              }}
              className="flex-1 py-2.5 px-4 bg-brand-teal text-white rounded-md text-xs font-semibold hover:brightness-110 transition-all"
            >
              Entrar com outra conta
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex-1 py-2.5 px-4 bg-white border border-brand-gray/20 text-brand-gray rounded-md text-xs font-semibold hover:bg-neutral-50 transition-colors"
            >
              Voltar para o site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-brand-gray font-admin flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[264px] bg-white border-r border-brand-gray/15 flex flex-col shrink-0 transition-transform duration-200 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-brand-gray/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={draft.general.logoUrl || '/logo.png'}
              alt="Logo"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-brand-teal/20 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-brand-gray truncate">Painel Admin</div>
              <div className="text-[11px] text-brand-gray/60 truncate">Escola Livre</div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 text-brand-gray/70 hover:text-brand-gray"
          >
            <X size={18} />
          </button>
        </div>

        {/* Highlighted Visual Editor Launcher */}
        <div className="p-3 border-b border-brand-gray/10 bg-brand-cream/45">
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onNavigateEditor();
            }}
            className="w-full py-2.5 px-3.5 rounded-md bg-brand-orange text-white text-xs font-bold tracking-wide hover:brightness-110 shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Paintbrush size={15} />
            Editor Visual
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-brand-teal text-white'
                    : 'text-brand-gray/80 hover:bg-brand-cream/60 hover:text-brand-gray'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-brand-gray/10 space-y-3">
          <div className="text-[11px] text-brand-gray/70 truncate">
            Logado: <strong className="text-brand-gray">{user.email}</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex-1 px-3 py-2 rounded-md border border-brand-gray/20 text-xs font-semibold text-brand-gray hover:bg-neutral-50 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <ExternalLink size={13} />
              Ver Site
            </button>
            <button
              type="button"
              onClick={signOutUser}
              title="Sair da conta"
              className="px-3 py-2 rounded-md border border-brand-gray/20 text-xs font-semibold text-brand-gray/80 hover:bg-red-50 hover:text-red-700 hover:border-red-200 flex items-center justify-center gap-1.5"
            >
              <LogOut size={13} />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-brand-gray/15 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Abrir navegação"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md border border-brand-gray/15 text-brand-gray"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-brand-gray/60 flex items-center gap-1.5 truncate">
                <span>Painel Admin</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-brand-gray">{currentTabMeta.label}</span>
                {isDirtyDraft && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-brand-orange font-semibold">Rascunho não salvo</span>
                  </>
                )}
              </div>
              <div className="text-[11px] text-brand-gray/50 tabular-nums flex flex-wrap gap-3">
                {lastDraftAt && <span>Rascunho: {lastDraftAt.toLocaleString('pt-BR')}</span>}
                {lastPublishedAt && <span>Publicado: {lastPublishedAt.toLocaleString('pt-BR')}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            <button
              type="button"
              onClick={onNavigateEditor}
              className="px-3.5 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold hover:brightness-110 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Paintbrush size={14} />
              <span className="hidden sm:inline">Editor Visual</span>
            </button>
            {(isDirtyDraft || hasUnpublished) && (
              <button
                type="button"
                onClick={async () => {
                  const published = await discardDraftToPublished();
                  setDraft(structuredClone(published));
                  setSaveMessage({
                    type: 'success',
                    text: 'Rascunho revertido para a versão publicada.',
                  });
                }}
                className="px-3 py-2 rounded-md border border-brand-gray/20 text-xs font-semibold text-brand-gray hover:bg-neutral-50 whitespace-nowrap shrink-0"
              >
                Reverter
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving !== null || !isDirtyDraft}
              className="px-3.5 py-2 rounded-md border border-brand-gray/25 bg-white text-brand-gray text-xs font-semibold hover:bg-neutral-50 flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45"
            >
              <Save size={14} />
              {saving === 'draft' ? 'Salvando...' : 'Salvar Rascunho'}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving !== null || (!hasUnpublished && hasRemoteMain)}
              className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                saving === 'publish'
                  ? 'bg-brand-teal/70 text-white cursor-wait'
                  : hasUnpublished || !hasRemoteMain
                    ? 'bg-brand-orange text-white hover:brightness-110 shadow-sm'
                    : 'bg-emerald-600 text-white opacity-85 cursor-default'
              }`}
            >
              <Rocket size={14} />
              {saving === 'publish'
                ? 'Publicando...'
                : hasUnpublished || !hasRemoteMain
                  ? 'Publicar no Site'
                  : 'Publicado'}
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {(saveMessage || loadingContent) && (
          <div className="px-4 md:px-8 pt-4">
            {loadingContent && (
              <div className="p-3 rounded-md bg-white border border-brand-gray/15 text-xs text-brand-gray/70">
                Carregando dados atuais do site...
              </div>
            )}
            {saveMessage && (
              <div
                className={`p-3.5 rounded-md border text-xs font-medium flex items-center justify-between gap-3 ${
                  saveMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <span>{saveMessage.text}</span>
                <button
                  type="button"
                  onClick={() => setSaveMessage(null)}
                  className="text-current opacity-60 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Editor Body */}
        <main className="flex-1 p-4 md:p-8 max-w-5xl w-full space-y-6">
          {/* TAB 1: GERAL & NAVEGACAO */}
          {activeTab === 'geral' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Logo e Botão Principal do Topo</h2>
                    <p className="text-xs text-brand-gray/65">
                      Controla a imagem circular da logo e o botão de destaque na barra superior.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <ImageThumb src={draft.general.logoUrl} alt={draft.general.logoAlt} />
                  <div className="flex-1 grid md:grid-cols-2 gap-4">
                    <FieldLabel label="URL da Logo" hint="Padrão: /logo.png">
                      <input
                        type="text"
                        value={draft.general.logoUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            general: { ...draft.general, logoUrl: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                        placeholder="/logo.png ou https://..."
                      />
                    </FieldLabel>
                    <FieldLabel label="Texto Alternativo (Alt)">
                      <input
                        type="text"
                        value={draft.general.logoAlt}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            general: { ...draft.general, logoAlt: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 pt-2">
                  <FieldLabel label="Texto do Botão do Menu (CTA)">
                    <input
                      type="text"
                      value={draft.general.navCtaText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          general: { ...draft.general, navCtaText: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Link do Botão do Menu (CTA)" hint="URL externa ou #secao">
                    <input
                      type="text"
                      value={draft.general.navCtaUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          general: { ...draft.general, navCtaUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                      placeholder="https://..."
                    />
                  </FieldLabel>
                </div>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Links do Menu Superior</h2>
                    <p className="text-xs text-brand-gray/65">
                      Use âncoras (#inicio, #escola, #formacoes, #projetos, #bastidores, #contato) ou URLs externas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          navLinks: [
                            ...draft.general.navLinks,
                            { id: createId('nav'), label: 'Novo Link', href: '#inicio' },
                          ],
                        },
                      })
                    }
                    className="px-3 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110 shrink-0"
                  >
                    <Plus size={14} /> Adicionar Link
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.general.navLinks.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-md bg-neutral-50 border border-brand-gray/10"
                    >
                      <div className="md:col-span-5">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => {
                            const updated = [...draft.general.navLinks];
                            updated[idx] = { ...item, label: e.target.value };
                            setDraft({ ...draft, general: { ...draft.general, navLinks: updated } });
                          }}
                          className={INPUT_CLASS}
                          placeholder="Rótulo"
                        />
                      </div>
                      <div className="md:col-span-5">
                        <input
                          type="text"
                          value={item.href}
                          onChange={(e) => {
                            const updated = [...draft.general.navLinks];
                            updated[idx] = { ...item, href: e.target.value };
                            setDraft({ ...draft, general: { ...draft.general, navLinks: updated } });
                          }}
                          className={INPUT_CLASS}
                          placeholder="#secao ou https://..."
                        />
                      </div>
                      <div className="md:col-span-2 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              general: {
                                ...draft.general,
                                navLinks: moveItem(draft.general.navLinks, idx, -1),
                              },
                            })
                          }
                          disabled={idx === 0}
                          className="p-2 rounded border border-brand-gray/15 bg-white text-brand-gray disabled:opacity-30"
                          title="Mover acima"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              general: {
                                ...draft.general,
                                navLinks: moveItem(draft.general.navLinks, idx, 1),
                              },
                            })
                          }
                          disabled={idx === draft.general.navLinks.length - 1}
                          className="p-2 rounded border border-brand-gray/15 bg-white text-brand-gray disabled:opacity-30"
                          title="Mover abaixo"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              general: {
                                ...draft.general,
                                navLinks: draft.general.navLinks.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-2 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                          title="Remover"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reset to Default section */}
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-brand-gray">Restaurar Conteúdo Original</h3>
                  <p className="text-xs text-brand-gray/65">
                    Carrega os textos e links originais de fábrica no rascunho (você ainda precisará clicar em Salvar).
                  </p>
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-4 py-2 rounded-md border border-brand-gray/20 text-xs font-semibold text-brand-gray hover:bg-neutral-50 flex items-center gap-2 shrink-0"
                  >
                    <RotateCcw size={14} /> Restaurar Padrão
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(structuredClone(DEFAULT_SITE_CONTENT));
                        setConfirmReset(false);
                      }}
                      className="px-3.5 py-2 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                    >
                      Confirmar Restauração
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-md border border-brand-gray/20 text-xs font-semibold text-brand-gray"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HERO */}
          {activeTab === 'hero' && (
            <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-6">
              <div className="border-b border-brand-gray/10 pb-4">
                <h2 className="text-base font-bold text-brand-gray">Seção Principal (Hero)</h2>
                <p className="text-xs text-brand-gray/65">
                  Edite o título principal, subtítulo, áreas de atuação e os dois botões da capa.
                </p>
              </div>

              <FieldLabel label="Tag de Localização (Topo)">
                <input
                  type="text"
                  value={draft.hero.locationTag}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, locationTag: e.target.value } })
                  }
                  className={INPUT_CLASS}
                />
              </FieldLabel>

              <div className="grid md:grid-cols-3 gap-4">
                <FieldLabel label="Título - Linha 1">
                  <input
                    type="text"
                    value={draft.hero.titleLine1}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, titleLine1: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
                <FieldLabel label="Título - Destaque Azul">
                  <input
                    type="text"
                    value={draft.hero.titleHighlight}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, titleHighlight: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
                <FieldLabel label="Título - Complemento Linha 2">
                  <input
                    type="text"
                    value={draft.hero.titleLine2}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, titleLine2: e.target.value } })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
              </div>

              <FieldLabel label="Frase / Subtítulo">
                <textarea
                  value={draft.hero.subtitle}
                  onChange={(e) =>
                    setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })
                  }
                  className={TEXTAREA_CLASS}
                />
              </FieldLabel>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-gray">
                    Pilares ({draft.hero.pillars.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, pillars: [...draft.hero.pillars, 'NOVO PILAR'] },
                      })
                    }
                    className="px-3 py-1.5 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus size={13} /> Adicionar Pilar
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {draft.hero.pillars.map((pillar, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={pillar}
                        onChange={(e) => {
                          const updated = [...draft.hero.pillars];
                          updated[idx] = e.target.value;
                          setDraft({ ...draft, hero: { ...draft.hero, pillars: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            hero: {
                              ...draft.hero,
                              pillars: draft.hero.pillars.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="p-2.5 rounded border border-red-200 text-red-700 hover:bg-red-50 shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-brand-gray/10">
                <FieldLabel label="Botão 1 - Texto">
                  <input
                    type="text"
                    value={draft.hero.primaryBtnText}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, primaryBtnText: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
                <FieldLabel label="Botão 1 - Link" hint="#escola ou https://...">
                  <input
                    type="text"
                    value={draft.hero.primaryBtnUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, primaryBtnUrl: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
                <FieldLabel label="Botão 2 (Destaque) - Texto">
                  <input
                    type="text"
                    value={draft.hero.secondaryBtnText}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, secondaryBtnText: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
                <FieldLabel label="Botão 2 (Destaque) - Link" hint="#formacoes ou https://...">
                  <input
                    type="text"
                    value={draft.hero.secondaryBtnUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, secondaryBtnUrl: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
              </div>
            </div>
          )}

          {/* TAB 3: A ESCOLA */}
          {activeTab === 'escola' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção A Escola</h2>
                    <p className="text-xs text-brand-gray/65">
                      Apresentação institucional e os 4 eixos numerados.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.escola.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, escola: { ...draft.escola, visible } })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Título Principal (Parte 1)">
                    <input
                      type="text"
                      value={draft.escola.headingBefore}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          escola: { ...draft.escola, headingBefore: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Título Principal (Destaque Azul)">
                    <input
                      type="text"
                      value={draft.escola.headingHighlight}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          escola: { ...draft.escola, headingHighlight: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>

                <div className="grid md:grid-cols-12 gap-4">
                  <div className="md:col-span-2">
                    <FieldLabel label="Prefixo">
                      <input
                        type="text"
                        value={draft.escola.introPrefix}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            escola: { ...draft.escola, introPrefix: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>
                  <div className="md:col-span-4">
                    <FieldLabel label="Nome em Negrito">
                      <input
                        type="text"
                        value={draft.escola.introBold}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            escola: { ...draft.escola, introBold: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Complemento da Frase">
                      <input
                        type="text"
                        value={draft.escola.introSuffix}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            escola: { ...draft.escola, introSuffix: e.target.value },
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-brand-gray/10 pb-4">
                  <h3 className="text-sm font-bold text-brand-gray">
                    Cards / Eixos ({draft.escola.cards.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        escola: {
                          ...draft.escola,
                          cards: [
                            ...draft.escola.cards,
                            { id: createId('card'), title: 'Novo Eixo', desc: 'Descrição curta' },
                          ],
                        },
                      })
                    }
                    className="px-3 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Adicionar Card
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.escola.cards.map((card, idx) => (
                    <div
                      key={card.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-md bg-neutral-50 border border-brand-gray/10"
                    >
                      <div className="md:col-span-1 text-xs font-bold text-brand-teal tabular-nums text-center">
                        0{idx + 1}
                      </div>
                      <div className="md:col-span-4">
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) => {
                            const updated = [...draft.escola.cards];
                            updated[idx] = { ...card, title: e.target.value };
                            setDraft({ ...draft, escola: { ...draft.escola, cards: updated } });
                          }}
                          className={INPUT_CLASS}
                          placeholder="Título"
                        />
                      </div>
                      <div className="md:col-span-5">
                        <input
                          type="text"
                          value={card.desc}
                          onChange={(e) => {
                            const updated = [...draft.escola.cards];
                            updated[idx] = { ...card, desc: e.target.value };
                            setDraft({ ...draft, escola: { ...draft.escola, cards: updated } });
                          }}
                          className={INPUT_CLASS}
                          placeholder="Subtítulo"
                        />
                      </div>
                      <div className="md:col-span-2 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              escola: {
                                ...draft.escola,
                                cards: moveItem(draft.escola.cards, idx, -1),
                              },
                            })
                          }
                          disabled={idx === 0}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              escola: {
                                ...draft.escola,
                                cards: moveItem(draft.escola.cards, idx, 1),
                              },
                            })
                          }
                          disabled={idx === draft.escola.cards.length - 1}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              escola: {
                                ...draft.escola,
                                cards: draft.escola.cards.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-2 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: FORMACOES */}
          {activeTab === 'formacoes' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção Formações</h2>
                    <p className="text-xs text-brand-gray/65">
                      Adicione, edite ou remova oficinas e cursos, e personalize cada link de inscrição.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <VisibilityToggle
                      visible={draft.formacoes.visible}
                      label="Seção"
                      onChange={(visible) =>
                        setDraft({ ...draft, formacoes: { ...draft.formacoes, visible } })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          formacoes: {
                            ...draft.formacoes,
                            items: [
                              ...draft.formacoes.items,
                              {
                                id: createId('formacao'),
                                badge: 'Inscrições Abertas',
                                title: 'Nova Oficina / Formação',
                                cardOverline: 'Curso Livre',
                                cardTitle: 'Teatro',
                                imageUrl: '',
                                description: 'Descreva aqui os detalhes da formação.',
                                buttonText: 'Quero me inscrever',
                                buttonUrl: draft.general.navCtaUrl || 'https://',
                              },
                            ],
                          },
                        })
                      }
                      className="px-3.5 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110"
                    >
                      <Plus size={14} /> Nova Formação
                    </button>
                  </div>
                </div>

                <FieldLabel label="Título da Seção">
                  <input
                    type="text"
                    value={draft.formacoes.sectionTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        formacoes: { ...draft.formacoes, sectionTitle: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
              </div>

              {draft.formacoes.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-brand-gray/10 pb-3">
                    <span className="text-sm font-bold text-brand-gray tabular-nums">
                      Formação #{idx + 1} — {item.title || 'Sem título'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            formacoes: {
                              ...draft.formacoes,
                              items: moveItem(draft.formacoes.items, idx, -1),
                            },
                          })
                        }
                        disabled={idx === 0}
                        className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            formacoes: {
                              ...draft.formacoes,
                              items: moveItem(draft.formacoes.items, idx, 1),
                            },
                          })
                        }
                        disabled={idx === draft.formacoes.items.length - 1}
                        className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            formacoes: {
                              ...draft.formacoes,
                              items: draft.formacoes.items.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="p-2 rounded border border-red-200 text-red-700 hover:bg-red-50"
                        title="Excluir formação"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FieldLabel label="Status / Chamada (ex: Inscrições Abertas)">
                      <input
                        type="text"
                        value={item.badge}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, badge: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                    <FieldLabel label="Título da Formação">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, title: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FieldLabel label="Sobretítulo do Cartaz" hint="Usado se não houver foto">
                      <input
                        type="text"
                        value={item.cardOverline}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, cardOverline: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                    <FieldLabel label="Destaque do Cartaz" hint="Usado se não houver foto">
                      <input
                        type="text"
                        value={item.cardTitle}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, cardTitle: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                  </div>

                  <div className="flex items-start gap-4">
                    <ImageThumb src={item.imageUrl} alt={item.title} />
                    <div className="flex-1">
                      <FieldLabel
                        label="URL da Imagem do Cartaz (Opcional)"
                        hint="Deixe vazio para usar o cartaz tipográfico"
                      >
                        <input
                          type="text"
                          value={item.imageUrl}
                          onChange={(e) => {
                            const updated = [...draft.formacoes.items];
                            updated[idx] = { ...item, imageUrl: e.target.value };
                            setDraft({
                              ...draft,
                              formacoes: { ...draft.formacoes, items: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                          placeholder="https://..."
                        />
                      </FieldLabel>
                    </div>
                  </div>

                  <FieldLabel label="Descrição">
                    <textarea
                      value={item.description}
                      onChange={(e) => {
                        const updated = [...draft.formacoes.items];
                        updated[idx] = { ...item, description: e.target.value };
                        setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                      }}
                      className={TEXTAREA_CLASS}
                    />
                  </FieldLabel>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FieldLabel label="Texto do Botão">
                      <input
                        type="text"
                        value={item.buttonText}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, buttonText: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                    <FieldLabel label="Link do Botão (Formulário / WhatsApp / Página)">
                      <input
                        type="text"
                        value={item.buttonUrl}
                        onChange={(e) => {
                          const updated = [...draft.formacoes.items];
                          updated[idx] = { ...item, buttonUrl: e.target.value };
                          setDraft({ ...draft, formacoes: { ...draft.formacoes, items: updated } });
                        }}
                        className={INPUT_CLASS}
                        placeholder="https://..."
                      />
                    </FieldLabel>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: PROJETOS */}
          {activeTab === 'projetos' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Projetos da Escola</h2>
                    <p className="text-xs text-brand-gray/65">
                      Gerencie todos os projetos, cores de destaque e links externos.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <VisibilityToggle
                      visible={draft.projetos.visible}
                      label="Seção"
                      onChange={(visible) =>
                        setDraft({ ...draft, projetos: { ...draft.projetos, visible } })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projetos: {
                            ...draft.projetos,
                            items: [
                              ...draft.projetos.items,
                              {
                                id: createId('proj'),
                                title: 'Novo Projeto',
                                desc: 'Descrição breve do projeto.',
                                buttonText: 'Conhecer',
                                link: 'https://www.instagram.com/escolalivredeartesdacena/',
                                accentColor: 'teal',
                              },
                            ],
                          },
                        })
                      }
                      className="px-3.5 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110"
                    >
                      <Plus size={14} /> Novo Projeto
                    </button>
                  </div>
                </div>

                <FieldLabel label="Título da Seção">
                  <input
                    type="text"
                    value={draft.projetos.sectionTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        projetos: { ...draft.projetos, sectionTitle: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
              </div>

              {draft.projetos.items.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-brand-gray/10 pb-3">
                    <span className="text-sm font-bold text-brand-gray tabular-nums">
                      Projeto 0{idx + 1} — {proj.title || 'Sem título'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            projetos: {
                              ...draft.projetos,
                              items: moveItem(draft.projetos.items, idx, -1),
                            },
                          })
                        }
                        disabled={idx === 0}
                        className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            projetos: {
                              ...draft.projetos,
                              items: moveItem(draft.projetos.items, idx, 1),
                            },
                          })
                        }
                        disabled={idx === draft.projetos.items.length - 1}
                        className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            projetos: {
                              ...draft.projetos,
                              items: draft.projetos.items.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="p-2 rounded border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <FieldLabel label="Nome do Projeto">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => {
                            const updated = [...draft.projetos.items];
                            updated[idx] = { ...proj, title: e.target.value };
                            setDraft({ ...draft, projetos: { ...draft.projetos, items: updated } });
                          }}
                          className={INPUT_CLASS}
                        />
                      </FieldLabel>
                    </div>
                    <FieldLabel label="Cor de Destaque">
                      <select
                        value={proj.accentColor}
                        onChange={(e) => {
                          const updated = [...draft.projetos.items];
                          updated[idx] = {
                            ...proj,
                            accentColor: e.target.value as 'teal' | 'orange' | 'gray',
                          };
                          setDraft({ ...draft, projetos: { ...draft.projetos, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      >
                        <option value="teal">Azul Petróleo (Teal)</option>
                        <option value="orange">Laranja (Orange)</option>
                        <option value="gray">Cinza Escuro (Gray)</option>
                      </select>
                    </FieldLabel>
                  </div>

                  <FieldLabel label="Descrição">
                    <textarea
                      value={proj.desc}
                      onChange={(e) => {
                        const updated = [...draft.projetos.items];
                        updated[idx] = { ...proj, desc: e.target.value };
                        setDraft({ ...draft, projetos: { ...draft.projetos, items: updated } });
                      }}
                      className={TEXTAREA_CLASS}
                    />
                  </FieldLabel>

                  <div className="grid md:grid-cols-2 gap-4">
                    <FieldLabel label="Texto do Botão">
                      <input
                        type="text"
                        value={proj.buttonText}
                        onChange={(e) => {
                          const updated = [...draft.projetos.items];
                          updated[idx] = { ...proj, buttonText: e.target.value };
                          setDraft({ ...draft, projetos: { ...draft.projetos, items: updated } });
                        }}
                        className={INPUT_CLASS}
                      />
                    </FieldLabel>
                    <FieldLabel label="Link do Projeto">
                      <input
                        type="text"
                        value={proj.link}
                        onChange={(e) => {
                          const updated = [...draft.projetos.items];
                          updated[idx] = { ...proj, link: e.target.value };
                          setDraft({ ...draft, projetos: { ...draft.projetos, items: updated } });
                        }}
                        className={INPUT_CLASS}
                        placeholder="https://..."
                      />
                    </FieldLabel>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: ESPETACULO */}
          {activeTab === 'espetaculo' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção Espetáculo</h2>
                    <p className="text-xs text-brand-gray/65">
                      Altere o título do espetáculo e a galeria de fotos assimétrica.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.espetaculo.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, espetaculo: { ...draft.espetaculo, visible } })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Sobretítulo (Kicker)">
                    <input
                      type="text"
                      value={draft.espetaculo.kicker}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          espetaculo: { ...draft.espetaculo, kicker: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Subtítulo (Itálico)">
                    <input
                      type="text"
                      value={draft.espetaculo.subtitle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          espetaculo: { ...draft.espetaculo, subtitle: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Título - Linha 1">
                    <input
                      type="text"
                      value={draft.espetaculo.titleLine1}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          espetaculo: { ...draft.espetaculo, titleLine1: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Título - Linha 2">
                    <input
                      type="text"
                      value={draft.espetaculo.titleLine2}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          espetaculo: { ...draft.espetaculo, titleLine2: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-brand-gray/10 pb-4">
                  <h3 className="text-sm font-bold text-brand-gray tabular-nums">
                    Fotos do Espetáculo ({draft.espetaculo.images.length}/20)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        espetaculo: {
                          ...draft.espetaculo,
                          images: [
                            ...draft.espetaculo.images,
                            {
                              id: createId('esp'),
                              src: '',
                              alt: 'Cena do espetáculo',
                              span: '4x1',
                            },
                          ],
                        },
                      })
                    }
                    className="px-3 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Adicionar Foto
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.espetaculo.images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="flex flex-col md:flex-row md:items-center gap-3 p-3 rounded-md bg-neutral-50 border border-brand-gray/10"
                    >
                      <ImageThumb src={img.src} alt={img.alt} />
                      <div className="flex-1 grid md:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={img.src}
                          onChange={(e) => {
                            const updated = [...draft.espetaculo.images];
                            updated[idx] = { ...img, src: e.target.value };
                            setDraft({
                              ...draft,
                              espetaculo: { ...draft.espetaculo, images: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                          placeholder="URL da imagem (https://...)"
                        />
                        <input
                          type="text"
                          value={img.alt}
                          onChange={(e) => {
                            const updated = [...draft.espetaculo.images];
                            updated[idx] = { ...img, alt: e.target.value };
                            setDraft({
                              ...draft,
                              espetaculo: { ...draft.espetaculo, images: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                          placeholder="Descrição da foto"
                        />
                        <select
                          value={img.span}
                          onChange={(e) => {
                            const updated = [...draft.espetaculo.images];
                            updated[idx] = { ...img, span: e.target.value as EspetaculoSpan };
                            setDraft({
                              ...draft,
                              espetaculo: { ...draft.espetaculo, images: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                        >
                          {SPAN_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-1 justify-end shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              espetaculo: {
                                ...draft.espetaculo,
                                images: moveItem(draft.espetaculo.images, idx, -1),
                              },
                            })
                          }
                          disabled={idx === 0}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              espetaculo: {
                                ...draft.espetaculo,
                                images: moveItem(draft.espetaculo.images, idx, 1),
                              },
                            })
                          }
                          disabled={idx === draft.espetaculo.images.length - 1}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              espetaculo: {
                                ...draft.espetaculo,
                                images: draft.espetaculo.images.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-2 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: BASTIDORES */}
          {activeTab === 'bastidores' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção Bastidores</h2>
                    <p className="text-xs text-brand-gray/65">
                      Textos e fotos da galeria de bastidores e ensaios.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.bastidores.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, bastidores: { ...draft.bastidores, visible } })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Título - Linha 1">
                    <input
                      type="text"
                      value={draft.bastidores.titleLine1}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          bastidores: { ...draft.bastidores, titleLine1: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Título - Linha 2">
                    <input
                      type="text"
                      value={draft.bastidores.titleLine2}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          bastidores: { ...draft.bastidores, titleLine2: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>

                <FieldLabel label="Texto Descritivo">
                  <textarea
                    value={draft.bastidores.subtitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bastidores: { ...draft.bastidores, subtitle: e.target.value },
                      })
                    }
                    className={TEXTAREA_CLASS}
                  />
                </FieldLabel>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-brand-gray/10 pb-4">
                  <h3 className="text-sm font-bold text-brand-gray tabular-nums">
                    Fotos dos Bastidores ({draft.bastidores.images.length}/20)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        bastidores: {
                          ...draft.bastidores,
                          images: [
                            ...draft.bastidores.images,
                            { id: createId('bast'), src: '', alt: 'Bastidores' },
                          ],
                        },
                      })
                    }
                    className="px-3 py-2 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Adicionar Foto
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.bastidores.images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="flex flex-col md:flex-row md:items-center gap-3 p-3 rounded-md bg-neutral-50 border border-brand-gray/10"
                    >
                      <ImageThumb src={img.src} alt={img.alt} />
                      <div className="flex-1 grid md:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={img.src}
                          onChange={(e) => {
                            const updated = [...draft.bastidores.images];
                            updated[idx] = { ...img, src: e.target.value };
                            setDraft({
                              ...draft,
                              bastidores: { ...draft.bastidores, images: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                          placeholder="URL da imagem (https://...)"
                        />
                        <input
                          type="text"
                          value={img.alt}
                          onChange={(e) => {
                            const updated = [...draft.bastidores.images];
                            updated[idx] = { ...img, alt: e.target.value };
                            setDraft({
                              ...draft,
                              bastidores: { ...draft.bastidores, images: updated },
                            });
                          }}
                          className={INPUT_CLASS}
                          placeholder="Descrição da foto"
                        />
                      </div>
                      <div className="flex items-center gap-1 justify-end shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              bastidores: {
                                ...draft.bastidores,
                                images: moveItem(draft.bastidores.images, idx, -1),
                              },
                            })
                          }
                          disabled={idx === 0}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              bastidores: {
                                ...draft.bastidores,
                                images: moveItem(draft.bastidores.images, idx, 1),
                              },
                            })
                          }
                          disabled={idx === draft.bastidores.images.length - 1}
                          className="p-2 rounded border border-brand-gray/15 bg-white disabled:opacity-30"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              bastidores: {
                                ...draft.bastidores,
                                images: draft.bastidores.images.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-2 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: MANIFESTO & INSTAGRAM */}
          {activeTab === 'manifesto' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção Manifesto</h2>
                    <p className="text-xs text-brand-gray/65">
                      Faixa de destaque com palavras-chave e frase de encerramento.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.manifesto.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, manifesto: { ...draft.manifesto, visible } })
                    }
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-brand-gray">
                      Linhas Gigantes ({draft.manifesto.lines.length}/6)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          manifesto: {
                            ...draft.manifesto,
                            lines: [...draft.manifesto.lines, 'NOVA LINHA.'],
                          },
                        })
                      }
                      className="px-3 py-1.5 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Plus size={13} /> Adicionar Linha
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {draft.manifesto.lines.map((line, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={line}
                          onChange={(e) => {
                            const updated = [...draft.manifesto.lines];
                            updated[idx] = e.target.value;
                            setDraft({ ...draft, manifesto: { ...draft.manifesto, lines: updated } });
                          }}
                          className={INPUT_CLASS}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              manifesto: {
                                ...draft.manifesto,
                                lines: draft.manifesto.lines.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-2.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <FieldLabel label="Frase Laranja do Manifesto">
                  <input
                    type="text"
                    value={draft.manifesto.quote}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        manifesto: { ...draft.manifesto, quote: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </FieldLabel>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção Instagram</h2>
                    <p className="text-xs text-brand-gray/65">
                      Chamada para redes sociais e link do botão.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.instagram.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, instagram: { ...draft.instagram, visible } })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Arroba / Título">
                    <input
                      type="text"
                      value={draft.instagram.handle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          instagram: { ...draft.instagram, handle: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Subtítulo">
                    <input
                      type="text"
                      value={draft.instagram.subtitle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          instagram: { ...draft.instagram, subtitle: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Texto do Botão">
                    <input
                      type="text"
                      value={draft.instagram.buttonText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          instagram: { ...draft.instagram, buttonText: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Link do Botão">
                    <input
                      type="text"
                      value={draft.instagram.buttonUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          instagram: { ...draft.instagram, buttonUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: CTA FINAL & RODAPE */}
          {activeTab === 'rodape' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gray/10 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-brand-gray">Seção CTA Final</h2>
                    <p className="text-xs text-brand-gray/65">
                      Chamada final antes do rodapé com dois botões e links configuráveis.
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={draft.ctaFinal.visible}
                    label="Seção"
                    onChange={(visible) =>
                      setDraft({ ...draft, ctaFinal: { ...draft.ctaFinal, visible } })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Título - Linha 1">
                    <input
                      type="text"
                      value={draft.ctaFinal.titleLine1}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, titleLine1: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Título - Linha 2">
                    <input
                      type="text"
                      value={draft.ctaFinal.titleLine2}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, titleLine2: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Botão 1 - Texto">
                    <input
                      type="text"
                      value={draft.ctaFinal.primaryBtnText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, primaryBtnText: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Botão 1 - Link">
                    <input
                      type="text"
                      value={draft.ctaFinal.primaryBtnUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, primaryBtnUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Botão 2 - Texto">
                    <input
                      type="text"
                      value={draft.ctaFinal.secondaryBtnText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, secondaryBtnText: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Botão 2 - Link">
                    <input
                      type="text"
                      value={draft.ctaFinal.secondaryBtnUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          ctaFinal: { ...draft.ctaFinal, secondaryBtnUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="border-b border-brand-gray/10 pb-4">
                  <h2 className="text-base font-bold text-brand-gray">Rodapé (Footer)</h2>
                  <p className="text-xs text-brand-gray/65">
                    Edite textos institucionais, localização, rede social e créditos.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FieldLabel label="Texto em Destaque no Rodapé">
                    <input
                      type="text"
                      value={draft.footer.subtitle}
                      onChange={(e) =>
                        setDraft({ ...draft, footer: { ...draft.footer, subtitle: e.target.value } })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Localização">
                    <input
                      type="text"
                      value={draft.footer.locationText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, locationText: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Arroba do Instagram">
                    <input
                      type="text"
                      value={draft.footer.instagramHandle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, instagramHandle: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Link do Instagram">
                    <input
                      type="text"
                      value={draft.footer.instagramUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, instagramUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>

                <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-brand-gray/10">
                  <FieldLabel label="Prefixo dos Créditos">
                    <input
                      type="text"
                      value={draft.footer.creditPrefix}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, creditPrefix: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Nome nos Créditos">
                    <input
                      type="text"
                      value={draft.footer.creditName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, creditName: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                  <FieldLabel label="Link dos Créditos">
                    <input
                      type="text"
                      value={draft.footer.creditUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          footer: { ...draft.footer, creditUrl: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </FieldLabel>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: ADMINISTRADORES */}
          {activeTab === 'admins' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="border-b border-brand-gray/10 pb-4">
                  <h2 className="text-base font-bold text-brand-gray">Administradores Autorizados</h2>
                  <p className="text-xs text-brand-gray/65">
                    A conta principal ({BOOTSTRAP_ADMIN_EMAIL}) tem acesso permanente. Você pode
                    autorizar outros usuários pelo UID exibido na tela de acesso.
                  </p>
                </div>

                <div className="p-3.5 rounded-md bg-brand-cream/60 border border-brand-teal/20 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-brand-gray">Sua Conta Atual</div>
                    <div className="text-xs text-brand-gray/75 truncate">
                      {user.email} · <span className="font-mono">{user.uid}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    className="px-3 py-1.5 rounded border border-brand-gray/20 bg-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    {copiedUid ? <Check size={13} /> : <Copy size={13} />}
                    {copiedUid ? 'Copiado' : 'Copiar UID'}
                  </button>
                </div>

                {adminActionMsg && (
                  <div className="p-3 rounded-md bg-neutral-100 border border-brand-gray/15 text-xs text-brand-gray">
                    {adminActionMsg}
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-3 pt-2">
                  <FieldLabel label="UID do Novo Admin">
                    <input
                      type="text"
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="Ex: xYz123AbC..."
                    />
                  </FieldLabel>
                  <FieldLabel label="E-mail Google">
                    <input
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="nome@gmail.com"
                    />
                  </FieldLabel>
                  <FieldLabel label="Nome">
                    <input
                      type="text"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="Nome completo"
                    />
                  </FieldLabel>
                </div>
                <button
                  type="button"
                  onClick={handleAddAdmin}
                  className="px-4 py-2.5 rounded-md bg-brand-teal text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110"
                >
                  <Plus size={14} /> Autorizar Administrador
                </button>
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-3">
                <h3 className="text-sm font-bold text-brand-gray">Administradores Adicionais</h3>
                {loadingAdmins ? (
                  <p className="text-xs text-brand-gray/60">Carregando lista...</p>
                ) : adminsList.length === 0 ? (
                  <p className="text-xs text-brand-gray/60">
                    Nenhum administrador adicional cadastrado além da conta principal.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-gray/10">
                    {adminsList.map((adm) => (
                      <div
                        key={adm.uid}
                        className="py-3 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-brand-gray">{adm.name || adm.email}</div>
                          <div className="text-brand-gray/65 truncate">
                            {adm.email} · <span className="font-mono">{adm.uid}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(adm.uid)}
                          className="px-3 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 font-semibold shrink-0"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 10: MENSAGENS RECEBIDAS */}
          {activeTab === 'mensagens' && (
            <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
              <div className="border-b border-brand-gray/10 pb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-brand-gray">Mensagens de Formulários</h2>
                  <p className="text-xs text-brand-gray/65">
                    Contatos enviados pelos visitantes através de formulários adicionados pelo Editor
                    Visual.
                  </p>
                </div>
                <span className="text-xs font-semibold text-brand-teal tabular-nums">
                  {submissions.length} registro(s)
                </span>
              </div>

              {loadingSubmissions ? (
                <p className="text-xs text-brand-gray/60 py-6">Carregando mensagens...</p>
              ) : submissions.length === 0 ? (
                <p className="text-xs text-brand-gray/60 py-6">
                  Nenhuma mensagem recebida ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-md border border-brand-gray/15 bg-neutral-50 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-brand-gray">{sub.name}</div>
                          <div className="text-xs text-brand-gray/70">
                            {sub.email}
                            {sub.phone ? ` · ${sub.phone}` : ''}
                            {' · '}
                            <span className="text-brand-teal font-medium">{sub.formTitle}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-brand-gray/55 tabular-nums">
                            {sub.createdAt ? sub.createdAt.toLocaleString('pt-BR') : 'Agora'}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteFormSubmission(sub.id);
                              setSubmissions((prev) => prev.filter((item) => item.id !== sub.id));
                            }}
                            title="Excluir mensagem"
                            className="p-1.5 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-brand-gray/85 whitespace-pre-line bg-white p-3 rounded border border-brand-gray/10">
                        {sub.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 11: VERSOES & AUDITORIA */}
          {activeTab === 'versoes' && (
            <div className="space-y-6">
              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="border-b border-brand-gray/10 pb-4">
                  <h2 className="text-base font-bold text-brand-gray">Histórico de Versões</h2>
                  <p className="text-xs text-brand-gray/65">
                    Restaure qualquer versão salva anteriormente para o seu rascunho atual.
                  </p>
                </div>

                {loadingHistory ? (
                  <p className="text-xs text-brand-gray/60 py-6">Carregando versões...</p>
                ) : versions.length === 0 ? (
                  <p className="text-xs text-brand-gray/60 py-6">
                    Nenhuma versão salva encontrada ainda.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {versions.map((ver) => (
                      <div
                        key={ver.id}
                        className="p-3.5 rounded-md border border-brand-gray/15 bg-neutral-50 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span
                              className={`font-bold uppercase tracking-wider text-[10px] ${
                                ver.kind === 'published' ? 'text-emerald-700' : 'text-brand-teal'
                              }`}
                            >
                              {ver.kind === 'published' ? 'Publicado' : 'Rascunho'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-brand-gray">{ver.label}</span>
                          </div>
                          <div className="text-[11px] text-brand-gray/60 flex items-center gap-2 tabular-nums">
                            <Clock size={11} />
                            <span>
                              {ver.createdAt ? ver.createdAt.toLocaleString('pt-BR') : 'Agora'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{ver.createdByEmail}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              setDraft(structuredClone(ver.snapshot));
                              await saveDraft(ver.snapshot, `Restaurado de: ${ver.label}`);
                              setSaveMessage({
                                type: 'success',
                                text: `Versão "${ver.label}" carregada no rascunho.`,
                              });
                            }}
                            className="px-3 py-1.5 rounded bg-brand-teal text-white text-xs font-semibold hover:brightness-110 flex items-center gap-1.5"
                          >
                            <RotateCcw size={12} /> Restaurar no Rascunho
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteVersion(ver.id);
                              setVersions((prev) => prev.filter((v) => v.id !== ver.id));
                            }}
                            className="p-1.5 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50"
                            title="Excluir snapshot"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-brand-gray/15 rounded-lg p-6 space-y-4">
                <div className="border-b border-brand-gray/10 pb-4">
                  <h3 className="text-sm font-bold text-brand-gray">Registro de Alterações (Auditoria)</h3>
                </div>
                {logs.length === 0 ? (
                  <p className="text-xs text-brand-gray/60 py-4">Nenhum evento registrado ainda.</p>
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
          )}
        </main>
      </div>
    </div>
  );
}
