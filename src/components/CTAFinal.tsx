import { FadeIn } from './FadeIn';
import { useVisualEditor } from '../context/VisualEditorContext';
import { isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function CTAFinal({
  sectionIndex,
  totalSections,
}: {
  sectionIndex?: number;
  totalSections?: number;
}) {
  const { activeContent, isEditMode, moveSection, toggleSectionVisibility, setDragPayload } =
    useVisualEditor();
  const { ctaFinal } = activeContent;

  if (!ctaFinal.visible && !isEditMode) return null;

  const primaryHref = sanitizeHref(ctaFinal.primaryBtnUrl, '#formacoes');
  const secondaryHref = sanitizeHref(ctaFinal.secondaryBtnUrl, '#contato');
  const primaryExternal = isExternalHref(primaryHref);
  const secondaryExternal = isExternalHref(secondaryHref);

  return (
    <EditableElement
      target={{
        elementId: 'section.ctaFinal',
        kind: 'section',
        label: 'Seção CTA Final',
        sectionId: 'ctaFinal',
        binding: { type: 'coreSection', sectionId: 'ctaFinal' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('ctaFinal', 'up')}
      onMoveDown={() => moveSection('ctaFinal', 'down')}
      onDelete={() => toggleSectionVisibility('ctaFinal')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'ctaFinal' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        id="ctaFinal"
        className={`py-32 md:py-40 relative border-t border-brand-gray/10 ${
          !ctaFinal.visible && isEditMode ? 'opacity-45' : ''
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <FadeIn>
            <EditableElement
              target={{
                elementId: 'ctaFinal.title',
                kind: 'text',
                label: 'Título CTA Final',
                sectionId: 'ctaFinal',
                binding: {
                  type: 'dualPath',
                  path1: 'ctaFinal.titleLine1',
                  label1: 'Título - Linha 1',
                  path2: 'ctaFinal.titleLine2',
                  label2: 'Título - Linha 2',
                },
              }}
            >
              <h2 className="text-[50px] md:text-[80px] leading-[0.9] text-brand-gray font-black tracking-tighter uppercase mb-12">
                {ctaFinal.titleLine1} <br className="hidden md:block" /> {ctaFinal.titleLine2}
              </h2>
            </EditableElement>
          </FadeIn>

          <FadeIn delay={0.2} className="flex flex-col sm:flex-row gap-6 justify-center">
            {ctaFinal.primaryBtnText && (
              <EditableElement
                as="span"
                target={{
                  elementId: 'ctaFinal.primaryBtn',
                  kind: 'button',
                  label: 'Botão 1 CTA Final',
                  sectionId: 'ctaFinal',
                  binding: {
                    type: 'button',
                    textPath: 'ctaFinal.primaryBtnText',
                    urlPath: 'ctaFinal.primaryBtnUrl',
                    label: 'Botão Primário',
                  },
                }}
              >
                <a
                  href={primaryHref}
                  target={primaryExternal ? '_blank' : undefined}
                  rel={primaryExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                  }}
                  className="inline-block bg-brand-teal text-white px-8 py-3 text-xs uppercase font-bold tracking-widest shadow-xl shadow-brand-teal/20 hover:brightness-110 transition-all duration-300"
                >
                  {ctaFinal.primaryBtnText}
                </a>
              </EditableElement>
            )}
            {ctaFinal.secondaryBtnText && (
              <EditableElement
                as="span"
                target={{
                  elementId: 'ctaFinal.secondaryBtn',
                  kind: 'button',
                  label: 'Botão 2 CTA Final',
                  sectionId: 'ctaFinal',
                  binding: {
                    type: 'button',
                    textPath: 'ctaFinal.secondaryBtnText',
                    urlPath: 'ctaFinal.secondaryBtnUrl',
                    label: 'Botão Secundário',
                  },
                }}
              >
                <a
                  href={secondaryHref}
                  target={secondaryExternal ? '_blank' : undefined}
                  rel={secondaryExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                  }}
                  className="inline-block border-2 border-brand-gray text-brand-gray px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-gray hover:text-brand-cream transition-colors duration-300 bg-transparent"
                >
                  {ctaFinal.secondaryBtnText}
                </a>
              </EditableElement>
            )}
          </FadeIn>
        </div>

        <SectionBlocksZone
          sectionId="ctaFinal"
          blocks={activeContent.sectionBlocks['ctaFinal']}
        />
      </section>
    </EditableElement>
  );
}
