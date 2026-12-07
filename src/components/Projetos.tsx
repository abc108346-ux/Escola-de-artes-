import { FadeIn } from './FadeIn';
import { ExternalLink } from 'lucide-react';
import { useVisualEditor } from '../context/VisualEditorContext';
import { createNewId, isExternalHref, sanitizeHref, type ProjetoItem } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

const ACCENT_STYLES: Record<
  ProjetoItem['accentColor'],
  { border: string; bgHover: string; textHover: string }
> = {
  teal: {
    border: 'border-brand-teal',
    bgHover: 'hover:bg-brand-teal',
    textHover: 'group-hover:text-brand-cream',
  },
  orange: {
    border: 'border-brand-orange',
    bgHover: 'hover:bg-brand-orange',
    textHover: 'group-hover:text-brand-cream',
  },
  gray: {
    border: 'border-brand-gray',
    bgHover: 'hover:bg-brand-gray',
    textHover: 'group-hover:text-brand-cream',
  },
};

export function Projetos({
  sectionIndex,
  totalSections,
}: {
  sectionIndex?: number;
  totalSections?: number;
}) {
  const {
    activeContent,
    isEditMode,
    dragPayload,
    moveSection,
    toggleSectionVisibility,
    moveListItem,
    updateDraft,
    setDragPayload,
  } = useVisualEditor();
  const { projetos } = activeContent;

  if (!projetos.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.projetos',
        kind: 'section',
        label: 'Seção Projetos',
        sectionId: 'projetos',
        binding: { type: 'coreSection', sectionId: 'projetos' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('projetos', 'up')}
      onMoveDown={() => moveSection('projetos', 'down')}
      onDelete={() => toggleSectionVisibility('projetos')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'projetos' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="projetos"
        className={`py-24 md:py-32 relative ${!projetos.visible && isEditMode ? 'opacity-45' : ''}`}
      >
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <FadeIn>
            <EditableElement
              target={{
                elementId: 'projetos.sectionTitle',
                kind: 'text',
                label: 'Título Projetos',
                sectionId: 'projetos',
                binding: {
                  type: 'path',
                  path: 'projetos.sectionTitle',
                  label: 'Título da Seção',
                },
              }}
            >
              <h2 className="text-[30px] md:text-[40px] font-black text-brand-gray uppercase tracking-widest mb-16 text-center">
                {projetos.sectionTitle}
              </h2>
            </EditableElement>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-8 md:gap-16">
            {projetos.items.map((projeto, index) => {
              const style = ACCENT_STYLES[projeto.accentColor] || ACCENT_STYLES.teal;
              const href = sanitizeHref(projeto.link, '#projetos');
              const external = isExternalHref(href);

              return (
                <FadeIn key={projeto.id} delay={0.2 + index * 0.15}>
                  <EditableElement
                    target={{
                      elementId: `projeto.${projeto.id}`,
                      kind: 'projeto',
                      label: `Projeto: ${projeto.title}`,
                      sectionId: 'projetos',
                      itemId: projeto.id,
                      binding: { type: 'projeto', id: projeto.id },
                    }}
                    canMoveUp={index > 0}
                    canMoveDown={index < projetos.items.length - 1}
                    onMoveUp={() => moveListItem('projetos', projeto.id, 'up')}
                    onMoveDown={() => moveListItem('projetos', projeto.id, 'down')}
                    onDuplicate={() =>
                      updateDraft((p) => {
                        const copy = {
                          ...projeto,
                          id: createNewId('proj'),
                          title: `${projeto.title} (Cópia)`,
                        };
                        const list = [...p.projetos.items];
                        list.splice(index + 1, 0, copy);
                        return { ...p, projetos: { ...p.projetos, items: list } };
                      })
                    }
                    onDelete={() =>
                      updateDraft((p) => ({
                        ...p,
                        projetos: {
                          ...p.projetos,
                          items: p.projetos.items.filter((pr) => pr.id !== projeto.id),
                        },
                      }))
                    }
                    draggablePayload={{
                      onDragStart: (e) => {
                        e.stopPropagation();
                        setDragPayload({
                          kind: 'move-list-item',
                          listType: 'projetos',
                          itemId: projeto.id,
                        });
                      },
                      onDragEnd: () => setDragPayload(null),
                    }}
                    onDragOverItem={() =>
                      dragPayload?.kind === 'move-list-item' &&
                      dragPayload.listType === 'projetos' &&
                      dragPayload.itemId !== projeto.id
                    }
                    onDropItem={() => {
                      if (
                        dragPayload?.kind === 'move-list-item' &&
                        dragPayload.listType === 'projetos'
                      ) {
                        moveListItem('projetos', dragPayload.itemId, index);
                        setDragPayload(null);
                      }
                    }}
                    className="h-full"
                  >
                    <a
                      href={href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      onClick={(e) => {
                        if (isEditMode) e.preventDefault();
                      }}
                      className={`block h-full p-8 md:p-12 border ${style.border} transition-all duration-500 group ${style.bgHover} relative overflow-hidden`}
                    >
                      {/* Decorative background number */}
                      <span className="absolute -right-4 -bottom-8 text-[120px] font-black text-brand-gray opacity-5 group-hover:opacity-20 transition-opacity duration-500 select-none">
                        {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </span>

                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div>
                          <h3
                            className={`text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tighter mb-4 ${style.textHover} transition-colors duration-500`}
                          >
                            {projeto.title}
                          </h3>
                          <p
                            className={`text-brand-gray/80 leading-relaxed ${style.textHover} transition-colors duration-500`}
                          >
                            {projeto.desc}
                          </p>
                        </div>
                        {projeto.buttonText && (
                          <div
                            className={`mt-12 flex items-center gap-2 text-sm font-bold tracking-widest uppercase text-brand-teal ${style.textHover} transition-colors duration-500`}
                          >
                            {projeto.buttonText} <ExternalLink size={16} />
                          </div>
                        )}
                      </div>
                    </a>
                  </EditableElement>
                </FadeIn>
              );
            })}
          </div>
        </div>

        <SectionBlocksZone
          sectionId="projetos"
          blocks={activeContent.sectionBlocks['projetos']}
        />
      </section>
    </EditableElement>
  );
}
