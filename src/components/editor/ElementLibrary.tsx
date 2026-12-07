import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  Heading,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutTemplate,
  ListChecks,
  Mail,
  Minus,
  MousePointerClick,
  Package,
  PlaySquare,
  Plus,
  Quote,
  Space,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useVisualEditor } from '../../context/VisualEditorContext';
import {
  CORE_SECTION_IDS,
  type BlockType,
  type CoreSectionId,
} from '../../types/siteContent';

const SECTION_LABELS: Record<CoreSectionId, string> = {
  hero: 'Capa (Hero)',
  escola: 'A Escola',
  formacoes: 'Formações',
  projetos: 'Projetos',
  espetaculo: 'Espetáculo',
  bastidores: 'Bastidores',
  manifesto: 'Manifesto',
  instagram: 'Instagram',
  ctaFinal: 'CTA Final',
};

const LIBRARY_ITEMS: {
  type: BlockType | 'new-section';
  label: string;
  desc: string;
  icon: typeof Heading;
}[] = [
  { type: 'heading', label: 'Título', desc: 'Título em destaque', icon: Heading },
  { type: 'text', label: 'Texto', desc: 'Parágrafo editável', icon: FileText },
  { type: 'image', label: 'Imagem', desc: 'Foto única ou upload', icon: ImageIcon },
  { type: 'gallery', label: 'Galeria', desc: 'Grade de fotos', icon: Images },
  { type: 'button', label: 'Botão / Link', desc: 'Chamada com link', icon: MousePointerClick },
  { type: 'card', label: 'Card', desc: 'Cartão com botão', icon: CreditCard },
  { type: 'services', label: 'Serviços', desc: 'Lista de serviços', icon: ListChecks },
  { type: 'products', label: 'Produtos', desc: 'Cursos ou itens', icon: Package },
  { type: 'testimonials', label: 'Depoimentos', desc: 'Citações de alunos', icon: Quote },
  { type: 'banner', label: 'Banner', desc: 'Faixa promocional', icon: Sparkles },
  { type: 'video', label: 'Vídeo', desc: 'YouTube ou Vimeo', icon: PlaySquare },
  { type: 'form', label: 'Formulário', desc: 'Contato / inscrição', icon: Mail },
  { type: 'divider', label: 'Separador', desc: 'Linha divisória', icon: Minus },
  { type: 'spacer', label: 'Espaçador', desc: 'Espaço vertical', icon: Space },
  {
    type: 'new-section',
    label: 'Seção de Conteúdo',
    desc: 'Nova seção completa',
    icon: LayoutTemplate,
  },
];

export function ElementLibrary() {
  const {
    draft,
    selected,
    selectElement,
    setDragPayload,
    addBlockToSection,
    addCustomSection,
    moveSection,
    toggleSectionVisibility,
    deleteCustomSection,
  } = useVisualEditor();

  const [subTab, setSubTab] = useState<'components' | 'layers'>('components');
  const [confirmDeleteSec, setConfirmDeleteSec] = useState<string | null>(null);

  const targetSectionId = selected?.sectionId || draft.sectionOrder[1] || 'escola';

  const handleQuickInsert = (type: BlockType | 'new-section') => {
    if (type === 'new-section') {
      addCustomSection();
      return;
    }
    addBlockToSection(targetSectionId, type);
  };

  return (
    <aside className="w-[272px] shrink-0 bg-white border-r border-brand-gray/15 flex flex-col font-admin h-full overflow-hidden select-none">
      <div className="p-2 border-b border-brand-gray/10 grid grid-cols-2 gap-1 bg-neutral-50">
        <button
          type="button"
          onClick={() => setSubTab('components')}
          className={`py-2 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'components'
              ? 'bg-brand-teal text-white'
              : 'text-brand-gray/75 hover:bg-white'
          }`}
        >
          <Plus size={13} /> Elementos
        </button>
        <button
          type="button"
          onClick={() => setSubTab('layers')}
          className={`py-2 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'layers'
              ? 'bg-brand-teal text-white'
              : 'text-brand-gray/75 hover:bg-white'
          }`}
        >
          <Layers size={13} /> Seções ({draft.sectionOrder.length})
        </button>
      </div>

      {subTab === 'components' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <p className="text-[11px] text-brand-gray/65 leading-snug px-1">
            Arraste um elemento para qualquer área de encaixe na página ou clique para inserir em{' '}
            <strong className="text-brand-teal">
              {SECTION_LABELS[targetSectionId as CoreSectionId] ||
                draft.customSections.find((s) => s.id === targetSectionId)?.name ||
                'Seção'}
            </strong>
            .
          </p>

          <div className="grid grid-cols-2 gap-2">
            {LIBRARY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.type}
                  type="button"
                  draggable
                  onDragStart={() => {
                    if (item.type === 'new-section') {
                      setDragPayload({ kind: 'new-section' });
                    } else {
                      setDragPayload({ kind: 'new-block', blockType: item.type });
                    }
                  }}
                  onDragEnd={() => setDragPayload(null)}
                  onClick={() => handleQuickInsert(item.type)}
                  className="p-2.5 rounded-md border border-brand-gray/15 bg-neutral-50/70 hover:bg-brand-cream/70 hover:border-brand-teal/50 transition-all text-left flex flex-col gap-1.5 cursor-grab active:cursor-grabbing group"
                >
                  <div className="flex items-center justify-between text-brand-teal">
                    <Icon size={16} />
                    <GripVertical size={12} className="opacity-30 group-hover:opacity-70" />
                  </div>
                  <div className="text-xs font-semibold text-brand-gray leading-tight">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-brand-gray/55 leading-tight">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-[11px] font-semibold text-brand-gray/70">
              Ordem das seções
            </span>
            <button
              type="button"
              onClick={() => addCustomSection()}
              className="text-[11px] font-semibold text-brand-teal hover:underline flex items-center gap-1"
            >
              <Plus size={12} /> Nova Seção
            </button>
          </div>

          <div className="space-y-1.5">
            {draft.sectionOrder.map((secId, idx) => {
              const isCore = (CORE_SECTION_IDS as readonly string[]).includes(secId);
              const customSec = !isCore
                ? draft.customSections.find((s) => s.id === secId)
                : undefined;
              const label = isCore
                ? SECTION_LABELS[secId as CoreSectionId]
                : customSec?.name || 'Seção';
              const isVisible =
                secId === 'hero'
                  ? true
                  : isCore
                    ? draft[secId as Exclude<CoreSectionId, 'hero'>].visible
                    : customSec?.visible ?? true;

              const isSelected = selected?.elementId === `section.${secId}`;

              return (
                <div
                  key={secId}
                  className={`p-2 rounded-md border text-xs flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'border-brand-teal bg-brand-teal/10'
                      : 'border-brand-gray/15 bg-neutral-50 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById(
                        secId === 'hero' ? 'inicio' : secId === 'escola' ? 'escola' : secId
                      );
                      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      selectElement({
                        elementId: `section.${secId}`,
                        kind: 'section',
                        label,
                        essential: secId === 'hero',
                        sectionId: secId,
                        binding: isCore
                          ? { type: 'coreSection', sectionId: secId as CoreSectionId }
                          : { type: 'customSection', sectionId: secId },
                      });
                    }}
                    className="flex-1 text-left truncate font-medium text-brand-gray"
                  >
                    <span className="text-brand-teal/70 mr-1.5 tabular-nums">{idx + 1}.</span>
                    {label}
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(secId, 'up')}
                      title="Subir seção"
                      className="p-1 rounded hover:bg-neutral-200 disabled:opacity-30"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.sectionOrder.length - 1}
                      onClick={() => moveSection(secId, 'down')}
                      title="Descer seção"
                      className="p-1 rounded hover:bg-neutral-200 disabled:opacity-30"
                    >
                      <ArrowDown size={12} />
                    </button>
                    {secId !== 'hero' && (
                      <button
                        type="button"
                        onClick={() => toggleSectionVisibility(secId)}
                        title={isVisible ? 'Ocultar seção' : 'Mostrar seção'}
                        className="p-1 rounded hover:bg-neutral-200"
                      >
                        {isVisible ? <Eye size={12} /> : <EyeOff size={12} className="opacity-50" />}
                      </button>
                    )}
                    {!isCore && confirmDeleteSec !== secId && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSec(secId)}
                        title="Excluir seção"
                        className="p-1 rounded hover:bg-red-100 text-red-700"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                    {!isCore && confirmDeleteSec === secId && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteSec(null);
                          deleteCustomSection(secId);
                        }}
                        className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold"
                      >
                        OK
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
