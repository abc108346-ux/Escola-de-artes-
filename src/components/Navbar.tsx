import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Início', href: '#inicio' },
    { name: 'A Escola', href: '#escola' },
    { name: 'Formações', href: '#formacoes' },
    { name: 'Projetos', href: '#projetos' },
    { name: 'Bastidores', href: '#bastidores' },
    { name: 'Contato', href: '#contato' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-in-out ${
        isScrolled ? 'bg-brand-cream/95 backdrop-blur-md shadow-md py-2 border-b border-brand-gray/10' : 'bg-transparent py-3 md:py-4 border-b-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <a 
          href="#inicio" 
          className={`group flex items-center justify-center bg-brand-cream rounded-full shadow-sm border border-brand-teal/20 shrink-0 hover:shadow-md transition-all duration-700 ease-in-out overflow-hidden relative ${
            isScrolled ? 'w-12 h-12 md:w-14 md:h-14' : 'w-14 h-14 md:w-18 md:h-18'
          }`}
        >
          <img src="/logo.png" alt="Escola Livre de Artes da Cena" className="absolute inset-0 w-full h-full object-cover object-center" />
        </a>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-8">
          <ul className="flex items-center gap-6">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="text-[11px] uppercase tracking-widest font-semibold text-brand-gray/80 hover:text-brand-orange transition-colors"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="https://docs.google.com/forms/d/1qRUJ9QW8KoLX0zy-jb_BX_8p_FyqvyzzWcFwfAEoYWg/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-orange text-white px-6 py-2 text-[11px] uppercase tracking-widest font-bold hover:brightness-110 shadow-lg shadow-brand-orange/20 transition-all"
          >
            Inscreva-se
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          className="lg:hidden text-brand-teal"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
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
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-2xl font-serif text-brand-gray hover:text-brand-teal transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="https://docs.google.com/forms/d/1qRUJ9QW8KoLX0zy-jb_BX_8p_FyqvyzzWcFwfAEoYWg/edit"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 px-8 py-4 bg-brand-teal text-brand-cream text-sm font-bold tracking-widest uppercase hover:bg-brand-gray transition-colors duration-300"
            >
              Inscreva-se
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
