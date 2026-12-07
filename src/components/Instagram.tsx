import { FadeIn } from './FadeIn';
import { Instagram as InstagramIcon } from 'lucide-react';
import { useVisualEditor } from '../context/VisualEditorContext';
import { isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function Instagram({
  sectionIndex,
  totalSections,
}: {
  sectionIndex?: number;
  totalSections?: number;
}) {
  const { activeContent, isEditMode, moveSection, toggleSectionVisibility, setDragPayload } =
    useVisualEditor();
  const { instagram } = activeContent;

  if (!instagram.visible && !isEditMode) return null;

  const href = sanitizeHref(instagram.buttonUrl, 'https://www.instagram.com/escolalivredeartesdacena/');
  const external = isExternalHref(href);

  return (
    <EditableElement
      target={{
        elementId: 'section.instagram',
        kind: 'section',
        label: 'Seção Instagram',
        sectionId: 'instagram',
        binding: { type: 'coreSection', sectionId: 'instagram' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('instagram', 'up')}
      onMoveDown={() => moveSection('instagram', 'down')}
      onDelete={() => toggleSectionVisibility('instagram')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'instagram' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="instagram"
        className={`py-24 bg-brand-cream relative border-t border-brand-green/20 ${
          !instagram.visible && isEditMode ? 'opacity-45' : ''
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <FadeIn>
            <div className="w-16 h-16 rounded-full bg-brand-teal/10 flex items-center justify-center mx-auto mb-6">
              <InstagramIcon size={32} className="text-brand-teal" />
            </div>
            <EditableElement
              target={{
                elementId: 'instagram.handle',
                kind: 'text',
                label: 'Arroba Instagram',
                sectionId: 'instagram',
                binding: {
                  type: 'path',
                  path: 'instagram.handle',
                  label: 'Arroba / Título',
                },
              }}
            >
              <h2 className="text-[30px] md:text-[50px] font-black text-brand-gray uppercase tracking-tighter mb-2">
                {instagram.handle}
              </h2>
            </EditableElement>
            <EditableElement
              target={{
                elementId: 'instagram.subtitle',
                kind: 'text',
                label: 'Subtítulo Instagram',
                sectionId: 'instagram',
                binding: {
                  type: 'path',
                  path: 'instagram.subtitle',
                  label: 'Subtítulo',
                },
              }}
            >
              <p className="text-brand-gray/70 mb-10 font-bold uppercase tracking-[0.2em] text-xs">
                {instagram.subtitle}
              </p>
            </EditableElement>

            {instagram.buttonText && (
              <EditableElement
                as="span"
                target={{
                  elementId: 'instagram.button',
                  kind: 'button',
                  label: 'Botão Instagram',
                  sectionId: 'instagram',
                  binding: {
                    type: 'button',
                    textPath: 'instagram.buttonText',
                    urlPath: 'instagram.buttonUrl',
                    label: 'Botão Instagram',
                  },
                }}
              >
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                  }}
                  className="inline-flex items-center gap-3 border-2 border-brand-teal text-brand-teal px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-teal hover:text-brand-cream transition-colors duration-300"
                >
                  {instagram.buttonText}
                </a>
              </EditableElement>
            )}
          </FadeIn>
        </div>

        <SectionBlocksZone
          sectionId="instagram"
          blocks={activeContent.sectionBlocks['instagram']}
        />
      </section>
    </EditableElement>
  );
}
