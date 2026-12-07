import { useVisualEditor } from '../../context/VisualEditorContext';
import type { CustomSection } from '../../types/siteContent';
import { EditableElement } from './EditableElement';
import { SectionBlocksZone } from './SectionBlocksZone';

export function CustomSectionView({
  section,
  index,
  total,
}: {
  section: CustomSection;
  index: number;
  total: number;
}) {
  const {
    isEditMode,
    moveSection,
    duplicateCustomSection,
    deleteCustomSection,
    setDragPayload,
  } = useVisualEditor();

  if (!section.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: `section.${section.id}`,
        kind: 'section',
        label: section.name || 'Seção Personalizada',
        sectionId: section.id,
        binding: { type: 'customSection', sectionId: section.id },
      }}
      canMoveUp={index > 0}
      canMoveDown={index < total - 1}
      onMoveUp={() => moveSection(section.id, 'up')}
      onMoveDown={() => moveSection(section.id, 'down')}
      onDuplicate={() => duplicateCustomSection(section.id)}
      onDelete={() => deleteCustomSection(section.id)}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: section.id }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id={section.id}
        className={`py-20 md:py-28 relative ${!section.visible && isEditMode ? 'opacity-45' : ''}`}
      >
        <div className="max-w-6xl mx-auto px-6 md:px-12 text-center">
          {section.title && (
            <h2 className="text-[34px] md:text-[52px] leading-[1] font-black text-brand-gray uppercase tracking-tighter mb-4">
              {section.title}
            </h2>
          )}
          {section.subtitle && (
            <p className="text-lg text-brand-gray/80 max-w-2xl mx-auto mb-10">
              {section.subtitle}
            </p>
          )}
        </div>
        <SectionBlocksZone sectionId={section.id} blocks={section.blocks} />
      </section>
    </EditableElement>
  );
}
