import { useVisualEditor } from '../context/VisualEditorContext';
import { isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';

export function Footer() {
  const { activeContent, isEditMode } = useVisualEditor();
  const { general, footer } = activeContent;

  const igHref = sanitizeHref(footer.instagramUrl, 'https://www.instagram.com/escolalivredeartesdacena/');
  const igExternal = isExternalHref(igHref);
  const creditHref = sanitizeHref(footer.creditUrl, 'https://bwwebdesign.vercel.app');
  const creditExternal = isExternalHref(creditHref);

  return (
    <EditableElement
      target={{
        elementId: 'section.footer',
        kind: 'footer',
        label: 'Rodapé (Footer)',
        essential: true,
        binding: { type: 'footer' },
      }}
    >
      <footer id="contato" className="w-full bg-brand-gray text-brand-cream z-20 relative flex flex-col">
        <div className="flex flex-col md:flex-row items-center justify-between px-6 md:px-10 py-6 gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-10 text-center md:text-left">
            <EditableElement
              target={{
                elementId: 'footer.logo',
                kind: 'image',
                label: 'Logo do Rodapé',
                essential: true,
                binding: {
                  type: 'image',
                  srcPath: 'general.logoUrl',
                  altPath: 'general.logoAlt',
                  label: 'Logo',
                },
              }}
            >
              <a
                href="#inicio"
                onClick={(e) => {
                  if (isEditMode) e.preventDefault();
                }}
                className="bg-brand-cream rounded-full shadow-sm border border-brand-teal/20 w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shrink-0 hover:brightness-110 transition-all overflow-hidden relative"
              >
                <img
                  src={general.logoUrl || '/logo.png'}
                  alt={general.logoAlt || 'Escola Livre de Artes da Cena'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              </a>
            </EditableElement>
            <EditableElement
              as="span"
              target={{
                elementId: 'footer.subtitle',
                kind: 'text',
                label: 'Subtítulo Rodapé',
                binding: {
                  type: 'path',
                  path: 'footer.subtitle',
                  label: 'Texto em Destaque no Rodapé',
                },
              }}
            >
              <span className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase">
                {footer.subtitle}
              </span>
            </EditableElement>
            {footer.instagramHandle && (
              <EditableElement
                as="span"
                target={{
                  elementId: 'footer.instagram',
                  kind: 'button',
                  label: 'Instagram no Rodapé',
                  binding: {
                    type: 'button',
                    textPath: 'footer.instagramHandle',
                    urlPath: 'footer.instagramUrl',
                    label: 'Link Instagram',
                  },
                }}
              >
                <a
                  href={igHref}
                  target={igExternal ? '_blank' : undefined}
                  rel={igExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                  }}
                  className="text-[10px] font-bold tracking-[0.2em] border-b border-brand-cream/30 pb-1 hover:border-brand-orange hover:text-brand-orange transition-colors"
                >
                  {footer.instagramHandle}
                </a>
              </EditableElement>
            )}
          </div>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <EditableElement
              as="span"
              target={{
                elementId: 'footer.locationText',
                kind: 'text',
                label: 'Localização Rodapé',
                binding: {
                  type: 'path',
                  path: 'footer.locationText',
                  label: 'Localização',
                },
              }}
            >
              <span className="text-[9px] uppercase tracking-widest font-medium opacity-50">
                {footer.locationText}
              </span>
            </EditableElement>
            <div className="flex gap-2 hidden md:flex">
              <div className="w-2 h-2 rounded-full bg-brand-green"></div>
              <div className="w-2 h-2 rounded-full bg-brand-orange"></div>
              <div className="w-2 h-2 rounded-full bg-brand-teal"></div>
            </div>
          </div>
        </div>

        <div className="w-full border-t border-brand-cream/10 px-6 md:px-10 py-4 text-center">
          <EditableElement
            as="span"
            target={{
              elementId: 'footer.credits',
              kind: 'button',
              label: 'Créditos do Rodapé',
              binding: {
                type: 'button',
                textPath: 'footer.creditName',
                urlPath: 'footer.creditUrl',
                label: 'Créditos',
              },
            }}
          >
            <span className="text-[9px] uppercase tracking-widest font-medium opacity-60">
              {footer.creditPrefix}{' '}
              <a
                href={creditHref}
                target={creditExternal ? '_blank' : undefined}
                rel={creditExternal ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (isEditMode) e.preventDefault();
                }}
                className="text-brand-orange hover:text-brand-cream transition-colors font-bold"
              >
                {footer.creditName}
              </a>
            </span>
          </EditableElement>
        </div>
      </footer>
    </EditableElement>
  );
}
