import { Fragment } from 'react';
import { FadeIn } from './FadeIn';
import { ArrowRight } from 'lucide-react';
import { useVisualEditor } from '../context/VisualEditorContext';
import { createNewId, isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function Formacoes({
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
  const { formacoes } = activeContent;

  if (!formacoes.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.formacoes',
        kind: 'section',
        label: 'Seção Formações',
        sectionId: 'formacoes',
        binding: { type: 'coreSection', sectionId: 'formacoes' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('formacoes', 'up')}
      onMoveDown={() => moveSection('formacoes', 'down')}
      onDelete={() => toggleSectionVisibility('formacoes')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'formacoes' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="formacoes"
        className={`py-24 md:py-32 bg-brand-teal/5 relative overflow-hidden ${
          !formacoes.visible && isEditMode ? 'opacity-45' : ''
        }`}
      >
        {/* Decorative SVG */}
        <svg
          className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="#0097B2"
            strokeWidth="2"
            fill="none"
            strokeDasharray="4 4"
          />
          <circle cx="50" cy="50" r="30" stroke="#F28C28" strokeWidth="1" fill="none" />
        </svg>

        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <FadeIn>
            <div className="flex items-center gap-4 mb-12">
              <div className="h-px bg-brand-teal flex-grow opacity-30" />
              <EditableElement
                target={{
                  elementId: 'formacoes.sectionTitle',
                  kind: 'text',
                  label: 'Título Formações',
                  sectionId: 'formacoes',
                  binding: {
                    type: 'path',
                    path: 'formacoes.sectionTitle',
                    label: 'Título da Seção',
                  },
                }}
              >
                <h2 className="text-[30px] md:text-[40px] font-black text-brand-gray uppercase tracking-widest">
                  {formacoes.sectionTitle}
                </h2>
              </EditableElement>
              <div className="h-px bg-brand-teal flex-grow opacity-30" />
            </div>
          </FadeIn>

          <div className="space-y-20">
            {formacoes.items.map((item, idx) => {
              const href = sanitizeHref(item.buttonUrl, '#contato');
              const external = isExternalHref(href);

              return (
                <Fragment key={item.id}>
                <EditableElement
                  target={{
                    elementId: `formacao.${item.id}`,
                    kind: 'formacao',
                    label: `Formação: ${item.title}`,
                    sectionId: 'formacoes',
                    itemId: item.id,
                    binding: { type: 'formacao', id: item.id },
                  }}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < formacoes.items.length - 1}
                  onMoveUp={() => moveListItem('formacoes', item.id, 'up')}
                  onMoveDown={() => moveListItem('formacoes', item.id, 'down')}
                  onDuplicate={() =>
                    updateDraft((p) => {
                      const copy = {
                        ...item,
                        id: createNewId('formacao'),
                        title: `${item.title} (Cópia)`,
                      };
                      const list = [...p.formacoes.items];
                      list.splice(idx + 1, 0, copy);
                      return { ...p, formacoes: { ...p.formacoes, items: list } };
                    })
                  }
                  onDelete={() =>
                    updateDraft((p) => ({
                      ...p,
                      formacoes: {
                        ...p.formacoes,
                        items: p.formacoes.items.filter((f) => f.id !== item.id),
                      },
                    }))
                  }
                  draggablePayload={{
                    onDragStart: (e) => {
                      e.stopPropagation();
                      setDragPayload({ kind: 'move-list-item', listType: 'formacoes', itemId: item.id });
                    },
                    onDragEnd: () => setDragPayload(null),
                  }}
                  onDragOverItem={() =>
                    dragPayload?.kind === 'move-list-item' &&
                    dragPayload.listType === 'formacoes' &&
                    dragPayload.itemId !== item.id
                  }
                  onDropItem={() => {
                    if (
                      dragPayload?.kind === 'move-list-item' &&
                      dragPayload.listType === 'formacoes'
                    ) {
                      moveListItem('formacoes', dragPayload.itemId, idx);
                      setDragPayload(null);
                    }
                  }}
                >
                  <div className="grid md:grid-cols-12 gap-8 md:gap-16 items-center">
                    <FadeIn delay={0.2} direction="right" className="md:col-span-5 relative">
                      <div className="aspect-[3/4] bg-brand-gray/10 p-4 border border-brand-green/30 relative">
                        <div className="absolute inset-0 brush-stroke-orange opacity-40 mix-blend-multiply" />
                        {item.imageUrl ? (
                          <div className="w-full h-full border border-brand-teal/50 relative z-10 overflow-hidden bg-brand-cream">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-center"
                            />
                          </div>
                        ) : (
                          <div className="w-full h-full border border-brand-teal/50 flex items-center justify-center relative z-10 p-8 text-center bg-brand-cream/80 backdrop-blur-sm">
                            <div>
                              {item.cardOverline && (
                                <span className="font-serif italic text-brand-orange text-2xl md:text-3xl block mb-4">
                                  {item.cardOverline}
                                </span>
                              )}
                              <span className="font-sans font-black tracking-tighter text-4xl md:text-5xl text-brand-teal uppercase break-words">
                                {item.cardTitle || item.title}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      {/* Artistic pin/tape */}
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-brand-cream border border-brand-gray/20 shadow-sm rotate-[-2deg]" />
                    </FadeIn>

                    <FadeIn delay={0.4} direction="left" className="md:col-span-7">
                      {item.badge && (
                        <span className="text-brand-orange font-bold tracking-widest uppercase text-sm mb-4 block">
                          {item.badge}
                        </span>
                      )}
                      <h3 className="text-4xl md:text-5xl font-serif text-brand-teal mb-6 leading-tight">
                        {item.title}
                      </h3>

                      {item.description && (
                        <div className="mb-10 text-brand-gray/80 space-y-4 text-lg whitespace-pre-line">
                          <p>{item.description}</p>
                        </div>
                      )}

                      {item.buttonText && (
                        <a
                          href={href}
                          target={external ? '_blank' : undefined}
                          rel={external ? 'noopener noreferrer' : undefined}
                          onClick={(e) => {
                            if (isEditMode) e.preventDefault();
                          }}
                          className="inline-flex items-center gap-3 px-8 py-4 bg-brand-teal text-brand-cream font-bold tracking-widest uppercase hover:bg-brand-gray transition-colors duration-300 group"
                        >
                          {item.buttonText}
                          <ArrowRight
                            size={20}
                            className="group-hover:translate-x-1 transition-transform"
                          />
                        </a>
                      )}
                    </FadeIn>
                  </div>
                </EditableElement>
                </Fragment>
              );
            })}
          </div>
        </div>

        <SectionBlocksZone
          sectionId="formacoes"
          blocks={activeContent.sectionBlocks['formacoes']}
        />
      </section>
    </EditableElement>
  );
}
