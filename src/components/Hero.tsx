import { FadeIn } from './FadeIn';
import { useRef } from 'react';
import { useVisualEditor } from '../context/VisualEditorContext';
import { isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';
import { SectionBlocksZone } from './editor/SectionBlocksZone';

export function Hero({
  sectionIndex,
  totalSections,
}: {
  sectionIndex?: number;
  totalSections?: number;
}) {
  const ref = useRef(null);
  const { activeContent, isEditMode, moveSection, setDragPayload } = useVisualEditor();
  const { hero } = activeContent;

  const primaryHref = sanitizeHref(hero.primaryBtnUrl, '#escola');
  const secondaryHref = sanitizeHref(hero.secondaryBtnUrl, '#formacoes');
  const primaryExternal = isExternalHref(primaryHref);
  const secondaryExternal = isExternalHref(secondaryHref);

  return (
    <EditableElement
      target={{
        elementId: 'section.hero',
        kind: 'section',
        label: 'Seção Hero (Capa)',
        essential: true,
        sectionId: 'hero',
        binding: { type: 'coreSection', sectionId: 'hero' },
      }}
      canMoveUp={typeof sectionIndex === 'number' && sectionIndex > 0}
      canMoveDown={
        typeof sectionIndex === 'number' &&
        typeof totalSections === 'number' &&
        sectionIndex < totalSections - 1
      }
      onMoveUp={() => moveSection('hero', 'up')}
      onMoveDown={() => moveSection('hero', 'down')}
      draggablePayload={{
        onDragStart: () => setDragPayload({ kind: 'move-section', sectionId: 'hero' }),
        onDragEnd: () => setDragPayload(null),
      }}
    >
      <section
        ref={ref}
        id="inicio"
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-32 pb-16 md:pt-44 md:pb-24"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full flex flex-col items-center text-center">
          {hero.locationTag && (
            <FadeIn delay={0.2} direction="down" className="mb-4">
              <EditableElement
                target={{
                  elementId: 'hero.locationTag',
                  kind: 'text',
                  label: 'Tag de Localização',
                  sectionId: 'hero',
                  binding: {
                    type: 'path',
                    path: 'hero.locationTag',
                    label: 'Tag de Localização',
                  },
                }}
              >
                <span className="text-brand-orange text-xs font-bold uppercase tracking-[0.4em]">
                  {hero.locationTag}
                </span>
              </EditableElement>
            </FadeIn>
          )}

          <FadeIn delay={0.4}>
            <EditableElement
              target={{
                elementId: 'hero.title',
                kind: 'text',
                label: 'Título Principal',
                essential: true,
                sectionId: 'hero',
                binding: { type: 'heroTitle' },
              }}
            >
              <h1 className="text-[60px] md:text-[84px] leading-[0.9] font-black text-brand-gray uppercase tracking-tighter mb-6">
                {hero.titleLine1}
                <br />
                <span className="text-brand-teal">{hero.titleHighlight}</span> {hero.titleLine2}
              </h1>
            </EditableElement>
          </FadeIn>

          <FadeIn delay={0.6} className="max-w-2xl mx-auto flex flex-col items-center">
            {hero.subtitle && (
              <EditableElement
                target={{
                  elementId: 'hero.subtitle',
                  kind: 'text',
                  label: 'Subtítulo do Hero',
                  sectionId: 'hero',
                  binding: {
                    type: 'path',
                    path: 'hero.subtitle',
                    label: 'Subtítulo',
                    multiline: true,
                  },
                }}
              >
                <p className="text-xl text-brand-gray/80 max-w-md italic border-l-2 border-brand-orange pl-6 py-2 mb-8 text-left self-center">
                  {hero.subtitle}
                </p>
              </EditableElement>
            )}
            {hero.pillars.length > 0 && (
              <EditableElement
                target={{
                  elementId: 'hero.pillars',
                  kind: 'text',
                  label: 'Áreas / Pilares',
                  sectionId: 'hero',
                  binding: { type: 'heroPillars' },
                }}
              >
                <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8 text-[11px] font-bold tracking-[0.2em] text-brand-gray mt-2">
                  {hero.pillars.map((pillar, i) => (
                    <span key={`${pillar}-${i}`} className="px-3 py-1 border border-brand-gray/20">
                      {pillar}
                    </span>
                  ))}
                </div>
              </EditableElement>
            )}
          </FadeIn>

          <FadeIn delay={0.8} className="mt-10 flex flex-col sm:flex-row gap-4">
            {hero.primaryBtnText && (
              <EditableElement
                target={{
                  elementId: 'hero.primaryBtn',
                  kind: 'button',
                  label: 'Botão 1 do Hero',
                  sectionId: 'hero',
                  binding: {
                    type: 'button',
                    textPath: 'hero.primaryBtnText',
                    urlPath: 'hero.primaryBtnUrl',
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
                  className="inline-block border-2 border-brand-gray text-brand-gray px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-brand-gray hover:text-brand-cream transition-colors duration-300"
                >
                  {hero.primaryBtnText}
                </a>
              </EditableElement>
            )}
            {hero.secondaryBtnText && (
              <EditableElement
                target={{
                  elementId: 'hero.secondaryBtn',
                  kind: 'button',
                  label: 'Botão 2 do Hero',
                  sectionId: 'hero',
                  binding: {
                    type: 'button',
                    textPath: 'hero.secondaryBtnText',
                    urlPath: 'hero.secondaryBtnUrl',
                    label: 'Botão Destaque',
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
                  className="inline-block bg-brand-teal text-white px-8 py-3 text-xs uppercase font-bold tracking-widest shadow-xl shadow-brand-teal/20 hover:brightness-110 transition-all duration-300"
                >
                  {hero.secondaryBtnText}
                </a>
              </EditableElement>
            )}
          </FadeIn>
        </div>

        <SectionBlocksZone
          sectionId="hero"
          blocks={activeContent.sectionBlocks['hero']}
        />
      </section>
    </EditableElement>
  );
}
