import { FadeIn } from './FadeIn';
import { useVisualEditor } from '../context/VisualEditorContext';
import { createNewId, type EspetaculoSpan } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

const SPAN_CLASSES: Record<EspetaculoSpan, string> = {
  '8x2': 'col-span-12 md:col-span-8 row-span-2',
  '4x1': 'col-span-6 md:col-span-4 row-span-1',
  '5x2': 'col-span-6 md:col-span-5 row-span-2',
  '7x1': 'col-span-6 md:col-span-7 row-span-1',
  '3x1': 'col-span-6 md:col-span-3 row-span-1',
  '12x1': 'col-span-12 md:col-span-12 row-span-1',
};

export function Espetaculo({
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
    setDragPayload,
    moveSection,
    toggleSectionVisibility,
    moveListItem,
    updateDraft,
  } = useVisualEditor();
  const { espetaculo } = activeContent;

  if (!espetaculo.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.espetaculo',
        kind: 'section',
        label: 'Seção Espetáculo',
        sectionId: 'espetaculo',
        binding: { type: 'coreSection', sectionId: 'espetaculo' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('espetaculo', 'up')}
      onMoveDown={() => moveSection('espetaculo', 'down')}
      onDelete={() => toggleSectionVisibility('espetaculo')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'espetaculo' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="espetaculo"
        className={`py-24 md:py-32 relative ${!espetaculo.visible && isEditMode ? 'opacity-45' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <FadeIn>
            {espetaculo.kicker && (
              <EditableElement
                target={{
                  elementId: 'espetaculo.kicker',
                  kind: 'text',
                  label: 'Sobretítulo Espetáculo',
                  sectionId: 'espetaculo',
                  binding: {
                    type: 'path',
                    path: 'espetaculo.kicker',
                    label: 'Sobretítulo (Kicker)',
                  },
                }}
                className="inline-block mb-4"
              >
                <span className="text-brand-orange font-bold uppercase tracking-[0.4em] text-xs block">
                  {espetaculo.kicker}
                </span>
              </EditableElement>
            )}
            <EditableElement
              target={{
                elementId: 'espetaculo.title',
                kind: 'text',
                label: 'Título do Espetáculo',
                sectionId: 'espetaculo',
                binding: {
                  type: 'dualPath',
                  path1: 'espetaculo.titleLine1',
                  label1: 'Título - Linha 1',
                  path2: 'espetaculo.titleLine2',
                  label2: 'Título - Linha 2',
                },
              }}
            >
              <h2 className="text-[50px] md:text-[80px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter mb-4">
                {espetaculo.titleLine1} <br className="hidden md:block" /> {espetaculo.titleLine2}
              </h2>
            </EditableElement>
            {espetaculo.subtitle && (
              <EditableElement
                target={{
                  elementId: 'espetaculo.subtitle',
                  kind: 'text',
                  label: 'Subtítulo Espetáculo',
                  sectionId: 'espetaculo',
                  binding: {
                    type: 'path',
                    path: 'espetaculo.subtitle',
                    label: 'Subtítulo',
                    multiline: true,
                  },
                }}
              >
                <h3 className="text-xl text-brand-gray/80 max-w-md italic border-l-2 border-brand-orange pl-6 py-2 mb-16">
                  {espetaculo.subtitle}
                </h3>
              </EditableElement>
            )}
          </FadeIn>

          {/* Asymmetrical Editorial Gallery */}
          <div className="grid grid-cols-12 gap-2 md:gap-4 auto-rows-[200px] md:auto-rows-[300px]">
            {espetaculo.images.map((img, index) => (
              <FadeIn
                key={img.id}
                delay={0.1 * Math.min(index, 8)}
                className={`${SPAN_CLASSES[img.span] || SPAN_CLASSES['4x1']} relative`}
              >
                <EditableElement
                  target={{
                    elementId: `espetaculo.img.${img.id}`,
                    kind: 'image',
                    label: `Foto Espetáculo #${index + 1}`,
                    sectionId: 'espetaculo',
                    itemId: img.id,
                    binding: { type: 'espetaculoImg', id: img.id },
                  }}
                  canMoveUp={index > 0}
                  canMoveDown={index < espetaculo.images.length - 1}
                  onMoveUp={() => moveListItem('espetaculo', img.id, 'up')}
                  onMoveDown={() => moveListItem('espetaculo', img.id, 'down')}
                  onDuplicate={() =>
                    updateDraft((p) => {
                      const copy = { ...img, id: createNewId('esp') };
                      const list = [...p.espetaculo.images];
                      list.splice(index + 1, 0, copy);
                      return { ...p, espetaculo: { ...p.espetaculo, images: list } };
                    })
                  }
                  onDelete={() =>
                    updateDraft((p) => ({
                      ...p,
                      espetaculo: {
                        ...p.espetaculo,
                        images: p.espetaculo.images.filter((i) => i.id !== img.id),
                      },
                    }))
                  }
                  draggablePayload={{
                    onDragStart: (e) => {
                      e.stopPropagation();
                      setDragPayload({
                        kind: 'move-list-item',
                        listType: 'espetaculo',
                        itemId: img.id,
                      });
                    },
                    onDragEnd: () => setDragPayload(null),
                  }}
                  onDragOverItem={() =>
                    dragPayload?.kind === 'move-list-item' &&
                    dragPayload.listType === 'espetaculo' &&
                    dragPayload.itemId !== img.id
                  }
                  onDropItem={() => {
                    if (
                      dragPayload?.kind === 'move-list-item' &&
                      dragPayload.listType === 'espetaculo'
                    ) {
                      moveListItem('espetaculo', dragPayload.itemId, index);
                      setDragPayload(null);
                    }
                  }}
                  className="w-full h-full overflow-hidden rounded-sm grayscale hover:grayscale-0 transition-all duration-500 shadow-xl group bg-black"
                >
                  <img
                    src={img.src}
                    alt={img.alt || 'Cena do espetáculo'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    loading="lazy"
                  />
                </EditableElement>
              </FadeIn>
            ))}
          </div>
        </div>

        <SectionBlocksZone
          sectionId="espetaculo"
          blocks={activeContent.sectionBlocks['espetaculo']}
        />
      </section>
    </EditableElement>
  );
}
