import { Fragment } from 'react';
import { FadeIn } from './FadeIn';
import { useVisualEditor } from '../context/VisualEditorContext';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function Manifesto({
  sectionIndex,
  totalSections,
}: {
  sectionIndex?: number;
  totalSections?: number;
}) {
  const { activeContent, isEditMode, moveSection, toggleSectionVisibility, setDragPayload } =
    useVisualEditor();
  const { manifesto } = activeContent;

  if (!manifesto.visible && !isEditMode) return null;

  return (
    <EditableElement
      target={{
        elementId: 'section.manifesto',
        kind: 'section',
        label: 'Seção Manifesto',
        sectionId: 'manifesto',
        binding: { type: 'coreSection', sectionId: 'manifesto' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('manifesto', 'up')}
      onMoveDown={() => moveSection('manifesto', 'down')}
      onDelete={() => toggleSectionVisibility('manifesto')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'manifesto' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="manifesto"
        className={`py-32 md:py-48 relative flex flex-col items-center justify-center text-center overflow-hidden bg-brand-gray ${
          !manifesto.visible && isEditMode ? 'opacity-45' : ''
        }`}
      >
        {/* Background with blend modes */}
        <div className="absolute inset-0 bg-brand-teal mix-blend-multiply opacity-80 pointer-events-none" />
        <div className="absolute inset-0 texture-paper opacity-30 mix-blend-overlay pointer-events-none" />
        <div className="absolute inset-0 brush-stroke-orange opacity-40 mix-blend-color-burn pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12">
          <FadeIn>
            <EditableElement
              target={{
                elementId: 'manifesto.lines',
                kind: 'text',
                label: 'Linhas do Manifesto',
                sectionId: 'manifesto',
                binding: { type: 'manifestoLines' },
              }}
            >
              <h2 className="text-[50px] md:text-[100px] leading-[0.8] text-brand-cream font-black tracking-tighter mb-8 uppercase">
                {manifesto.lines.map((line, index) => (
                  <Fragment key={`${line}-${index}`}>
                    {line}
                    {index < manifesto.lines.length - 1 && <br />}
                  </Fragment>
                ))}
              </h2>
            </EditableElement>
          </FadeIn>

          {manifesto.quote && (
            <FadeIn delay={0.2}>
              <EditableElement
                target={{
                  elementId: 'manifesto.quote',
                  kind: 'text',
                  label: 'Frase do Manifesto',
                  sectionId: 'manifesto',
                  binding: {
                    type: 'path',
                    path: 'manifesto.quote',
                    label: 'Frase Laranja do Manifesto',
                  },
                }}
                className="inline-block"
              >
                <p className="text-xl md:text-3xl font-black text-brand-orange mt-8 uppercase tracking-[0.2em] border-t-2 border-brand-orange pt-8 inline-block">
                  {manifesto.quote}
                </p>
              </EditableElement>
            </FadeIn>
          )}
        </div>

        <div className="relative z-10 w-full">
          <SectionBlocksZone
            sectionId="manifesto"
            blocks={activeContent.sectionBlocks['manifesto']}
          />
        </div>
      </section>
    </EditableElement>
  );
}
