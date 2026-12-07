import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useVisualEditor } from '../context/VisualEditorContext';
import { isExternalHref, sanitizeHref } from '../types/siteContent';
import { EditableElement } from './editor/EditableElement';

export function Navbar() {
  const { activeContent, isEditorRoute, isEditMode } = useVisualEditor();
  const { general } = activeContent;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isEditorRoute) return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isEditorRoute]);

  const ctaHref = sanitizeHref(general.navCtaUrl, '#formacoes');
  const ctaExternal = isExternalHref(ctaHref);

  return (
    <EditableElement
      target={{
        elementId: 'section.navbar',
        kind: 'navbar',
        label: 'Barra de Navegação',
        essential: true,
        binding: { type: 'navbar' },
      }}
      className={isEditorRoute ? 'sticky top-0 left-0 right-0 z-40' : 'fixed top-0 left-0 right-0 z-50'}
    >
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`w-full transition-all duration-700 ease-in-out ${
          isScrolled || isEditorRoute
            ? 'bg-brand-cream/95 backdrop-blur-md shadow-md py-2 border-b border-brand-gray/10'
            : 'bg-transparent py-3 md:py-4 border-b-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <EditableElement
            target={{
              elementId: 'general.logo',
              kind: 'image',
              label: 'Logo do Topo',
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
              className={`group flex items-center justify-center bg-brand-cream rounded-full shadow-sm border border-brand-teal/20 shrink-0 hover:shadow-md transition-all duration-700 ease-in-out overflow-hidden relative ${
                isScrolled ? 'w-12 h-12 md:w-14 md:h-14' : 'w-14 h-14 md:w-18 md:h-18'
              }`}
            >
              <img
                src={general.logoUrl || '/logo.png'}
                alt={general.logoAlt || 'Escola Livre de Artes da Cena'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </a>
          </EditableElement>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-8">
            <ul className="flex items-center gap-6">
              {general.navLinks.map((link) => {
                const href = sanitizeHref(link.href, '#inicio');
                const external = isExternalHref(href);
                return (
                  <li key={link.id}>
                    <EditableElement
                      as="span"
                      target={{
                        elementId: `navlink.${link.id}`,
                        kind: 'navlink',
                        label: `Link: ${link.label}`,
                        essential: true,
                        itemId: link.id,
                        binding: { type: 'navLink', id: link.id },
                      }}
                    >
                      <a
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        onClick={(e) => {
                          if (isEditMode) e.preventDefault();
                        }}
                        className="text-[11px] uppercase tracking-widest font-semibold text-brand-gray/80 hover:text-brand-orange transition-colors"
                      >
                        {link.label}
                      </a>
                    </EditableElement>
                  </li>
                );
              })}
            </ul>
            {general.navCtaText && (
              <EditableElement
                as="span"
                target={{
                  elementId: 'general.navCta',
                  kind: 'button',
                  label: 'Botão do Menu',
                  essential: true,
                  binding: {
                    type: 'button',
                    textPath: 'general.navCtaText',
                    urlPath: 'general.navCtaUrl',
                    label: 'Botão do Topo',
                  },
                }}
              >
                <a
                  href={ctaHref}
                  target={ctaExternal ? '_blank' : undefined}
                  rel={ctaExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                  }}
                  className="bg-brand-orange text-white px-6 py-2 text-[11px] uppercase tracking-widest font-bold hover:brightness-110 shadow-lg shadow-brand-orange/20 transition-all inline-block"
                >
                  {general.navCtaText}
                </a>
              </EditableElement>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="lg:hidden text-brand-teal"
            onClick={(e) => {
              e.stopPropagation();
              setIsMobileMenuOpen(!isMobileMenuOpen);
            }}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: '100vh' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden fixed top-[72px] left-0 right-0 bg-brand-cream/95 backdrop-blur-lg border-t border-brand-green/30 flex flex-col items-center pt-12 gap-8"
            >
              <ul className="flex flex-col items-center gap-6">
                {general.navLinks.map((link) => {
                  const href = sanitizeHref(link.href, '#inicio');
                  const external = isExternalHref(href);
                  return (
                    <li key={link.id}>
                      <a
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-2xl font-serif text-brand-gray hover:text-brand-teal transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
              {general.navCtaText && (
                <a
                  href={ctaHref}
                  target={ctaExternal ? '_blank' : undefined}
                  rel={ctaExternal ? 'noopener noreferrer' : undefined}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="mt-4 px-8 py-4 bg-brand-teal text-brand-cream text-sm font-bold tracking-widest uppercase hover:bg-brand-gray transition-colors duration-300"
                >
                  {general.navCtaText}
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </EditableElement>
  );
}
