import { FadeIn } from './FadeIn';
import { useVisualEditor } from '../context/VisualEditorContext';
import { createNewId } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function AEscola({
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
  const { escola } = activeContent;

  if (!escola.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.escola',
        kind: 'section',
        label: 'Seção A Escola',
        sectionId: 'escola',
        binding: { type: 'coreSection', sectionId: 'escola' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('escola', 'up')}
      onMoveDown={() => moveSection('escola', 'down')}
      onDelete={() => toggleSectionVisibility('escola')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'escola' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="escola"
        className={`py-24 md:py-32 relative ${!escola.visible && isEditMode ? 'opacity-45' : ''}`}
      >
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <FadeIn>
            <EditableElement
              target={{
                elementId: 'escola.heading',
                kind: 'text',
                label: 'Título A Escola',
                sectionId: 'escola',
                binding: { type: 'escolaHeading' },
              }}
            >
              <h2 className="text-[40px] md:text-[60px] leading-[1] font-black text-brand-gray uppercase tracking-tighter mb-8">
                {escola.headingBefore}{' '}
                <span className="text-brand-teal">{escola.headingHighlight}</span>
              </h2>
            </EditableElement>
          </FadeIn>

          <FadeIn delay={0.2}>
            <EditableElement
              target={{
                elementId: 'escola.intro',
                kind: 'text',
                label: 'Introdução A Escola',
                sectionId: 'escola',
                binding: { type: 'escolaIntro' },
              }}
            >
              <p className="text-xl md:text-2xl text-brand-gray/80 font-light leading-relaxed mb-16">
                {escola.introPrefix}{' '}
                <strong className="font-semibold text-brand-gray">{escola.introBold}</strong>{' '}
                {escola.introSuffix}
              </p>
            </EditableElement>
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 relative">
            {/* Subtle background line behind the grid */}
            <div className="absolute top-1/2 left-0 w-full h-px bg-brand-green/30 -translate-y-1/2 hidden md:block" />

            {escola.cards.map((item, index) => (
              <FadeIn
                key={item.id}
                delay={0.3 + index * 0.1}
                className="relative z-10 bg-brand-cream p-4 md:p-6 group"
              >
                <EditableElement
                  target={{
                    elementId: `escola.card.${item.id}`,
                    kind: 'card',
                    label: `Eixo: ${item.title}`,
                    sectionId: 'escola',
                    itemId: item.id,
                    binding: { type: 'escolaCard', id: item.id },
                  }}
                  canMoveUp={index > 0}
                  canMoveDown={index < escola.cards.length - 1}
                  onMoveUp={() => moveListItem('escola', item.id, 'up')}
                  onMoveDown={() => moveListItem('escola', item.id, 'down')}
                  onDuplicate={() =>
                    updateDraft((p) => {
                      const copy = { ...item, id: createNewId('card'), title: `${item.title} (2)` };
                      const list = [...p.escola.cards];
                      list.splice(index + 1, 0, copy);
                      return { ...p, escola: { ...p.escola, cards: list } };
                    })
                  }
                  onDelete={() =>
                    updateDraft((p) => ({
                      ...p,
                      escola: {
                        ...p.escola,
                        cards: p.escola.cards.filter((c) => c.id !== item.id),
                      },
                    }))
                  }
                  draggablePayload={{
                    onDragStart: (e) => {
                      e.stopPropagation();
                      setDragPayload({ kind: 'move-list-item', listType: 'escola', itemId: item.id });
                    },
                    onDragEnd: () => setDragPayload(null),
                  }}
                  onDragOverItem={() =>
                    dragPayload?.kind === 'move-list-item' &&
                    dragPayload.listType === 'escola' &&
                    dragPayload.itemId !== item.id
                  }
                  onDropItem={() => {
                    if (
                      dragPayload?.kind === 'move-list-item' &&
                      dragPayload.listType === 'escola'
                    ) {
                      moveListItem('escola', dragPayload.itemId, index);
                      setDragPayload(null);
                    }
                  }}
                >
                  <div>
                    <div className="w-12 h-12 rounded-full border border-brand-teal flex items-center justify-center mx-auto mb-4 group-hover:bg-brand-teal transition-colors duration-500">
                      <span className="text-brand-teal group-hover:text-brand-cream font-serif italic text-lg transition-colors duration-500">
                        {index + 1}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl md:text-2xl text-brand-teal mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-brand-gray uppercase tracking-widest">{item.desc}</p>
                  </div>
                </EditableElement>
              </FadeIn>
            ))}
          </div>
        </div>

        <SectionBlocksZone
          sectionId="escola"
          blocks={activeContent.sectionBlocks['escola']}
        />
      </section>
    </EditableElement>
  );
}
