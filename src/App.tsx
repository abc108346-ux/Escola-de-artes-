import { Fragment, useCallback, useEffect, useState, type DragEvent } from 'react';
import { Plus } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AEscola } from './components/AEscola';
import { Formacoes } from './components/Formacoes';
import { Projetos } from './components/Projetos';
import { Espetaculo } from './components/Espetaculo';
import { Bastidores } from './components/Bastidores';
import { Manifesto } from './components/Manifesto';
import { Instagram } from './components/Instagram';
import { CTAFinal } from './components/CTAFinal';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { VisualEditorWorkspace } from './components/editor/VisualEditorWorkspace';
import { CustomSectionView } from './components/editor/CustomSectionView';
import { SiteProvider } from './context/SiteContext';
import { VisualEditorProvider, useVisualEditor } from './context/VisualEditorContext';

function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '');
  return normalized === '/admin' || normalized.startsWith('/admin/');
}

function isEditorPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '');
  return normalized === '/editor' || normalized.startsWith('/editor/');
}

function SectionDropSlot({
  insertIndex,
  showAlways = false,
}: {
  insertIndex: number;
  showAlways?: boolean;
}) {
  const { isEditMode, dragPayload, setDragPayload, moveSection, addCustomSection } =
    useVisualEditor();
  const [over, setOver] = useState(false);

  if (!isEditMode) return null;

  const isSectionDrag =
    dragPayload?.kind === 'move-section' || dragPayload?.kind === 'new-section';

  if (!isSectionDrag && !showAlways) return null;

  const handleDragOver = (e: DragEvent) => {
    if (!isSectionDrag) return;
    e.preventDefault();
    e.stopPropagation();
    setOver(true);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    if (!dragPayload) return;
    if (dragPayload.kind === 'move-section') {
      moveSection(dragPayload.sectionId, insertIndex);
    } else if (dragPayload.kind === 'new-section') {
      addCustomSection(insertIndex);
    }
    setDragPayload(null);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      className={`mx-auto max-w-6xl px-6 md:px-12 my-2 font-admin transition-all duration-150 ${
        isSectionDrag
          ? over
            ? 'h-16 border-2 border-dashed border-brand-orange bg-brand-orange/15 rounded-lg flex items-center justify-center text-xs font-bold text-brand-orange'
            : 'h-10 border border-dashed border-brand-teal/50 bg-brand-teal/5 rounded-lg flex items-center justify-center text-xs font-medium text-brand-teal'
          : 'py-4'
      }`}
    >
      {isSectionDrag ? (
        <span>Solte a seção nesta posição</span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            addCustomSection(insertIndex);
          }}
          className="w-full py-3 border border-dashed border-brand-teal/35 rounded-lg text-xs font-semibold text-brand-teal/80 hover:bg-brand-teal/10 hover:text-brand-teal flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus size={14} /> Adicionar Nova Seção de Conteúdo
        </button>
      )}
    </div>
  );
}

function SitePage() {
  const { activeContent, isEditorRoute } = useVisualEditor();
  const order = activeContent.sectionOrder;
  const total = order.length;

  const renderSectionById = (secId: string, index: number) => {
    switch (secId) {
      case 'hero':
        return <Hero sectionIndex={index} totalSections={total} />;
      case 'escola':
        return <AEscola sectionIndex={index} totalSections={total} />;
      case 'formacoes':
        return <Formacoes sectionIndex={index} totalSections={total} />;
      case 'projetos':
        return <Projetos sectionIndex={index} totalSections={total} />;
      case 'espetaculo':
        return <Espetaculo sectionIndex={index} totalSections={total} />;
      case 'bastidores':
        return <Bastidores sectionIndex={index} totalSections={total} />;
      case 'manifesto':
        return <Manifesto sectionIndex={index} totalSections={total} />;
      case 'instagram':
        return <Instagram sectionIndex={index} totalSections={total} />;
      case 'ctaFinal':
        return <CTAFinal sectionIndex={index} totalSections={total} />;
      default: {
        const customSec = activeContent.customSections.find((s) => s.id === secId);
        if (!customSec) return null;
        return <CustomSectionView section={customSec} index={index} total={total} />;
      }
    }
  };

  return (
    <div className="min-h-screen relative selection:bg-brand-teal selection:text-brand-cream overflow-x-hidden">
      {/* Global paper texture overlay */}
      <div
        className={`${
          isEditorRoute ? 'absolute' : 'fixed'
        } inset-0 pointer-events-none texture-paper opacity-40 mix-blend-multiply z-50`}
      />

      {/* Bold Typography Theme Background Blobs */}
      <div className={`${isEditorRoute ? 'absolute' : 'fixed'} inset-0 pointer-events-none z-0`}>
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] rounded-full blur-[80px] bg-brand-orange/15"></div>
        <div className="absolute top-1/2 -right-20 w-[350px] h-[350px] rounded-full blur-[90px] bg-brand-green/20"></div>
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[100px] blur-[60px] bg-brand-teal/10"></div>
      </div>

      <div className="relative z-10">
        <Navbar />

        <main>
          {order.map((secId, idx) => (
            <Fragment key={secId}>
              <SectionDropSlot insertIndex={idx} />
              {renderSectionById(secId, idx)}
            </Fragment>
          ))}
          <SectionDropSlot insertIndex={order.length} showAlways />
        </main>

        <Footer />
      </div>
    </div>
  );
}

function AppContent() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (isEditorPath(pathname)) {
      document.title = 'Editor Visual | Escola Livre de Artes da Cena';
    } else if (isAdminPath(pathname)) {
      document.title = 'Painel Admin | Escola Livre de Artes da Cena';
    } else {
      document.title = 'Escola Livre de Artes da Cena';
    }
  }, [pathname]);

  const navigate = useCallback((to: string) => {
    window.history.pushState({}, '', to);
    setPathname(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (isAdminPath(pathname)) {
    return (
      <AdminPanel
        onNavigateHome={() => navigate('/')}
        onNavigateEditor={() => navigate('/editor')}
      />
    );
  }

  const editorRoute = isEditorPath(pathname);

  return (
    <VisualEditorProvider isEditorRoute={editorRoute}>
      {editorRoute ? (
        <VisualEditorWorkspace
          onNavigateAdmin={() => navigate('/admin')}
          onNavigateHome={() => navigate('/')}
        >
          <SitePage />
        </VisualEditorWorkspace>
      ) : (
        <SitePage />
      )}
    </VisualEditorProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <AppContent />
      </SiteProvider>
    </ErrorBoundary>
  );
}
