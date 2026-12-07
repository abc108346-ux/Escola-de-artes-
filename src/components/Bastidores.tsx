import { FadeIn } from './FadeIn';
import { useVisualEditor } from '../context/VisualEditorContext';
import { createNewId } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

const MASONRY_STYLES = [
  'col-span-12 md:col-span-7 h-[300px] md:h-[500px]',
  'col-span-6 md:col-span-5 h-[200px] md:h-[400px] md:mt-[100px]',
  'col-span-6 md:col-span-4 h-[250px] md:h-[450px] md:-mt-[50px] z-10',
  'col-span-12 md:col-span-8 h-[350px] md:h-[600px]',
  'col-span-12 md:col-span-12 h-[300px] md:h-[500px] md:-mt-[100px] md:w-3/4 mx-auto',
];

export function Bastidores({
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
  const { bastidores } = activeContent;

  if (!bastidores.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.bastidores',
        kind: 'section',
        label: 'Seção Bastidores',
        sectionId: 'bastidores',
        binding: { type: 'coreSection', sectionId: 'bastidores' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('bastidores', 'up')}
      onMoveDown={() => moveSection('bastidores', 'down')}
      onDelete={() => toggleSectionVisibility('bastidores')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'bastidores' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="bastidores"
        className={`py-24 md:py-32 relative ${!bastidores.visible && isEditMode ? 'opacity-45' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <FadeIn>
              <EditableElement
                target={{
                  elementId: 'bastidores.title',
                  kind: 'text',
                  label: 'Título Bastidores',
                  sectionId: 'bastidores',
                  binding: {
                    type: 'dualPath',
                    path1: 'bastidores.titleLine1',
                    label1: 'Título - Linha 1',
                    path2: 'bastidores.titleLine2',
                    label2: 'Título - Linha 2',
                  },
                }}
              >
                <h2 className="text-[40px] md:text-[70px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter">
                  {bastidores.titleLine1} <br className="hidden md:block" /> {bastidores.titleLine2}
                </h2>
              </EditableElement>
            </FadeIn>
            {bastidores.subtitle && (
              <FadeIn delay={0.2} className="max-w-sm">
                <EditableElement
                  target={{
                    elementId: 'bastidores.subtitle',
                    kind: 'text',
                    label: 'Subtítulo Bastidores',
                    sectionId: 'bastidores',
                    binding: {
                      type: 'path',
                      path: 'bastidores.subtitle',
                      label: 'Texto Descritivo',
                      multiline: true,
                    },
                  }}
                >
                  <p className="text-brand-gray/80 text-xl italic border-l-2 border-brand-orange pl-6 py-2">
                    {bastidores.subtitle}
                  </p>
                </EditableElement>
              </FadeIn>
            )}
          </div>

          {/* Masonry / Asymmetrical overlapping gallery */}
          <div className="grid grid-cols-12 gap-4 md:gap-8 relative">
            {/* Decorative artistic background brush */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl brush-stroke-green opacity-20 pointer-events-none z-0" />

            {bastidores.images.map((img, index) => (
              <FadeIn
                key={img.id}
                delay={0.1 * Math.min(index, 6)}
                className={`${MASONRY_STYLES[index % MASONRY_STYLES.length]} relative`}
              >
                <EditableElement
                  target={{
                    elementId: `bastidores.img.${img.id}`,
                    kind: 'image',
                    label: `Foto Bastidores #${index + 1}`,
                    sectionId: 'bastidores',
                    itemId: img.id,
                    binding: { type: 'bastidoresImg', id: img.id },
                  }}
                  canMoveUp={index > 0}
                  canMoveDown={index < bastidores.images.length - 1}
                  onMoveUp={() => moveListItem('bastidores', img.id, 'up')}
                  onMoveDown={() => moveListItem('bastidores', img.id, 'down')}
                  onDuplicate={() =>
                    updateDraft((p) => {
                      const copy = { ...img, id: createNewId('bast') };
                      const list = [...p.bastidores.images];
                      list.splice(index + 1, 0, copy);
                      return { ...p, bastidores: { ...p.bastidores, images: list } };
                    })
                  }
                  onDelete={() =>
                    updateDraft((p) => ({
                      ...p,
                      bastidores: {
                        ...p.bastidores,
                        images: p.bastidores.images.filter((i) => i.id !== img.id),
                      },
                    }))
                  }
                  draggablePayload={{
                    onDragStart: (e) => {
                      e.stopPropagation();
                      setDragPayload({
                        kind: 'move-list-item',
                        listType: 'bastidores',
                        itemId: img.id,
                      });
                    },
                    onDragEnd: () => setDragPayload(null),
                  }}
                  onDragOverItem={() =>
                    dragPayload?.kind === 'move-list-item' &&
                    dragPayload.listType === 'bastidores' &&
                    dragPayload.itemId !== img.id
                  }
                  onDropItem={() => {
                    if (
                      dragPayload?.kind === 'move-list-item' &&
                      dragPayload.listType === 'bastidores'
                    ) {
                      moveListItem('bastidores', dragPayload.itemId, index);
                      setDragPayload(null);
                    }
                  }}
                  className="w-full h-full overflow-hidden group shadow-xl"
                >
                  <div className="absolute inset-0 bg-brand-teal/20 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none" />
                  <img
                    src={img.src}
                    alt={img.alt || 'Bastidores'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    loading="lazy"
                  />
                </EditableElement>
              </FadeIn>
            ))}
          </div>
        </div>

        <SectionBlocksZone
          sectionId="bastidores"
          blocks={activeContent.sectionBlocks['bastidores']}
        />
      </section>
    </EditableElement>
  );
}
