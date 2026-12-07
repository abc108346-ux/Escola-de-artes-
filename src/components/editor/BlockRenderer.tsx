import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, Play, Quote } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContext';
import { useVisualEditor } from '../../context/VisualEditorContext';
import {
  isExternalHref,
  sanitizeHref,
  sanitizeVideoEmbedUrl,
  type EditorBlock,
} from '../../types/siteContent';
import { EditableElement } from './EditableElement';

interface BlockRendererProps {
  block: EditorBlock;
  sectionId: string;
  index: number;
  total: number;
}

function FormBlockBody({ block }: { block: EditorBlock }) {
  const { submitPublicForm } = useSiteContent();
  const { isEditMode } = useVisualEditor();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isEditMode) return;
    setError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Preencha nome, e-mail e mensagem.');
      return;
    }
    setSubmitting(true);
    try {
      await submitPublicForm({
        formTitle: block.title || 'Formulário',
        name,
        email,
        phone,
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      setError('Não foi possível enviar sua mensagem agora. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-8 border border-brand-teal/30 bg-brand-cream/80 text-center space-y-3">
        <CheckCircle2 size={32} className="text-brand-teal mx-auto" />
        <p className="text-brand-gray font-serif text-lg">
          {block.formFields?.successMessage || 'Mensagem enviada com sucesso!'}
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="text-xs font-bold uppercase tracking-widest text-brand-teal underline"
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto p-6 md:p-8 border border-brand-gray/20 bg-brand-cream/80 space-y-4 text-left"
    >
      {block.title && (
        <h3 className="text-2xl md:text-3xl font-serif text-brand-teal">{block.title}</h3>
      )}
      {block.subtitle && <p className="text-sm text-brand-gray/80">{block.subtitle}</p>}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">{error}</div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome *"
          disabled={isEditMode}
          className="w-full px-4 py-3 bg-white border border-brand-gray/20 text-sm text-brand-gray focus:outline-none focus:border-brand-teal"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Seu e-mail *"
          disabled={isEditMode}
          className="w-full px-4 py-3 bg-white border border-brand-gray/20 text-sm text-brand-gray focus:outline-none focus:border-brand-teal"
        />
      </div>

      {block.formFields?.askPhone !== false && (
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Telefone / WhatsApp (opcional)"
          disabled={isEditMode}
          className="w-full px-4 py-3 bg-white border border-brand-gray/20 text-sm text-brand-gray focus:outline-none focus:border-brand-teal"
        />
      )}

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Sua mensagem *"
        rows={4}
        disabled={isEditMode}
        className="w-full px-4 py-3 bg-white border border-brand-gray/20 text-sm text-brand-gray focus:outline-none focus:border-brand-teal resize-y"
      />

      <button
        type="submit"
        disabled={submitting || isEditMode}
        className="px-8 py-3.5 bg-brand-teal text-brand-cream text-xs uppercase font-bold tracking-widest hover:bg-brand-gray transition-colors disabled:opacity-60"
      >
        {submitting ? 'Enviando...' : block.formFields?.submitLabel || 'Enviar Mensagem'}
      </button>
    </form>
  );
}

const BLOCK_LABELS: Record<EditorBlock['type'], string> = {
  heading: 'Título',
  text: 'Texto',
  image: 'Imagem',
  gallery: 'Galeria',
  button: 'Botão',
  card: 'Card',
  services: 'Serviços',
  products: 'Produtos / Cursos',
  testimonials: 'Depoimentos',
  banner: 'Banner',
  video: 'Vídeo',
  form: 'Formulário',
  divider: 'Separador',
  spacer: 'Espaçador',
};

export function BlockRenderer({ block, sectionId, index, total }: BlockRendererProps) {
  const {
    isEditMode,
    moveBlock,
    duplicateBlock,
    deleteBlock,
    setDragPayload,
  } = useVisualEditor();

  const colsClass =
    block.columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : block.columns === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-3';

  const renderContent = () => {
    switch (block.type) {
      case 'heading':
        return (
          <h3 className="text-3xl md:text-4xl font-black text-brand-gray uppercase tracking-tight">
            {block.title || 'Título'}
          </h3>
        );

      case 'text':
        return (
          <p className="text-base md:text-lg text-brand-gray/85 leading-relaxed whitespace-pre-line max-w-3xl mx-auto">
            {block.text}
          </p>
        );

      case 'image':
        return (
          <figure className="max-w-3xl mx-auto space-y-2">
            {block.imageUrl ? (
              <img
                src={block.imageUrl}
                alt={block.imageAlt || 'Imagem'}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[520px] object-cover border border-brand-gray/15 shadow-md"
              />
            ) : (
              <div className="h-48 border border-dashed border-brand-gray/30 flex items-center justify-center text-xs text-brand-gray/60">
                Selecione uma imagem no painel lateral
              </div>
            )}
            {block.subtitle && (
              <figcaption className="text-xs italic text-brand-gray/70 text-center">
                {block.subtitle}
              </figcaption>
            )}
          </figure>
        );

      case 'gallery':
        return (
          <div className="space-y-6">
            {block.title && (
              <h3 className="text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tight text-center">
                {block.title}
              </h3>
            )}
            <div className={`grid ${colsClass} gap-4`}>
              {(block.items || []).map((item) => (
                <div key={item.id} className="overflow-hidden border border-brand-gray/15 bg-black/5">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-56 object-cover"
                    />
                  ) : (
                    <div className="w-full h-56 flex items-center justify-center text-xs text-brand-gray/50">
                      Sem URL
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'button': {
        const href = sanitizeHref(block.buttonUrl || '#', '#');
        const ext = isExternalHref(href);
        return (
          <div className="flex justify-center">
            <a
              href={href}
              target={ext ? '_blank' : undefined}
              rel={ext ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-brand-teal text-brand-cream text-xs uppercase font-bold tracking-widest hover:bg-brand-gray transition-colors shadow-md"
            >
              {block.buttonText || 'Botão'}
              <ArrowRight size={15} />
            </a>
          </div>
        );
      }

      case 'card': {
        const href = sanitizeHref(block.buttonUrl || '#', '#');
        const ext = isExternalHref(href);
        return (
          <div className="max-w-xl mx-auto p-8 border border-brand-teal/30 bg-brand-cream/90 shadow-sm text-left space-y-4">
            {block.imageUrl && (
              <img
                src={block.imageUrl}
                alt={block.title || 'Card'}
                referrerPolicy="no-referrer"
                className="w-full h-52 object-cover mb-4"
              />
            )}
            {block.subtitle && (
              <span className="text-xs font-bold uppercase tracking-widest text-brand-orange block">
                {block.subtitle}
              </span>
            )}
            {block.title && (
              <h3 className="text-2xl font-serif text-brand-teal">{block.title}</h3>
            )}
            {block.text && <p className="text-brand-gray/80 leading-relaxed">{block.text}</p>}
            {block.buttonText && (
              <a
                href={href}
                target={ext ? '_blank' : undefined}
                rel={ext ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-teal hover:text-brand-orange transition-colors pt-2"
              >
                {block.buttonText} <ExternalLink size={14} />
              </a>
            )}
          </div>
        );
      }

      case 'services':
        return (
          <div className="space-y-8">
            {block.title && (
              <h3 className="text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tight text-center">
                {block.title}
              </h3>
            )}
            <div className={`grid ${colsClass} gap-6`}>
              {(block.items || []).map((srv, idx) => (
                <div
                  key={srv.id}
                  className="p-6 border border-brand-gray/20 bg-brand-cream/80 text-left space-y-2"
                >
                  <span className="text-xs font-bold text-brand-orange tracking-widest">
                    0{idx + 1}
                  </span>
                  <h4 className="text-xl font-serif text-brand-teal">{srv.title}</h4>
                  {srv.desc && <p className="text-sm text-brand-gray/80">{srv.desc}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'products':
        return (
          <div className="space-y-8">
            {block.title && (
              <h3 className="text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tight text-center">
                {block.title}
              </h3>
            )}
            <div className={`grid ${colsClass} gap-6`}>
              {(block.items || []).map((prd) => {
                const href = sanitizeHref(prd.link || '#', '#');
                const ext = isExternalHref(href);
                return (
                  <div
                    key={prd.id}
                    className="p-6 border border-brand-teal/25 bg-white/70 flex flex-col justify-between text-left space-y-4"
                  >
                    <div className="space-y-2">
                      {prd.imageUrl && (
                        <img
                          src={prd.imageUrl}
                          alt={prd.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover mb-3"
                        />
                      )}
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-xl font-serif text-brand-teal">{prd.title}</h4>
                        {prd.price && (
                          <span className="text-sm font-bold text-brand-orange shrink-0">
                            {prd.price}
                          </span>
                        )}
                      </div>
                      {prd.desc && <p className="text-sm text-brand-gray/80">{prd.desc}</p>}
                    </div>
                    {prd.buttonText && (
                      <a
                        href={href}
                        target={ext ? '_blank' : undefined}
                        rel={ext ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-teal text-brand-cream text-xs font-bold uppercase tracking-widest hover:bg-brand-gray transition-colors"
                      >
                        {prd.buttonText} <ArrowRight size={14} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'testimonials':
        return (
          <div className="space-y-8">
            {block.title && (
              <h3 className="text-2xl md:text-3xl font-black text-brand-gray uppercase tracking-tight text-center">
                {block.title}
              </h3>
            )}
            <div className={`grid ${colsClass} gap-6`}>
              {(block.items || []).map((dep) => (
                <blockquote
                  key={dep.id}
                  className="p-6 border border-brand-gray/15 bg-brand-cream/80 text-left space-y-4"
                >
                  <Quote size={20} className="text-brand-orange" />
                  {dep.desc && (
                    <p className="text-base italic text-brand-gray/90 leading-relaxed">
                      &ldquo;{dep.desc}&rdquo;
                    </p>
                  )}
                  <footer className="pt-2 border-t border-brand-gray/10">
                    <div className="text-sm font-bold text-brand-teal">{dep.title}</div>
                    {dep.subtitle && (
                      <div className="text-xs text-brand-gray/65">{dep.subtitle}</div>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        );

      case 'banner': {
        const href = sanitizeHref(block.buttonUrl || '#', '#');
        const ext = isExternalHref(href);
        return (
          <div className="relative overflow-hidden bg-brand-gray text-brand-cream p-8 md:p-14 text-center space-y-4">
            {block.imageUrl && (
              <img
                src={block.imageUrl}
                alt={block.title || 'Banner'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
            )}
            <div className="relative z-10 max-w-3xl mx-auto space-y-4">
              {block.subtitle && (
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange block">
                  {block.subtitle}
                </span>
              )}
              {block.title && (
                <h3 className="text-3xl md:text-5xl font-black text-brand-cream uppercase tracking-tight">
                  {block.title}
                </h3>
              )}
              {block.text && <p className="text-brand-cream/85 text-base md:text-lg">{block.text}</p>}
              {block.buttonText && (
                <div className="pt-2">
                  <a
                    href={href}
                    target={ext ? '_blank' : undefined}
                    rel={ext ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-2 px-8 py-3.5 bg-brand-orange text-white text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all"
                  >
                    {block.buttonText} <ArrowRight size={15} />
                  </a>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'video': {
        const safeEmbed = sanitizeVideoEmbedUrl(block.videoUrl || '');
        return (
          <div className="max-w-3xl mx-auto space-y-3">
            {block.title && (
              <h3 className="text-xl md:text-2xl font-serif text-brand-teal text-center">
                {block.title}
              </h3>
            )}
            {safeEmbed ? (
              <div className="aspect-video w-full border border-brand-gray/20 bg-black overflow-hidden">
                <iframe
                  src={safeEmbed}
                  title={block.title || 'Vídeo'}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="aspect-video w-full border border-dashed border-brand-gray/30 bg-brand-cream/60 flex flex-col items-center justify-center gap-2 text-brand-gray/60 text-xs p-6 text-center">
                <Play size={28} className="text-brand-teal" />
                <span>Cole um link válido do YouTube ou Vimeo no painel lateral para incorporar o vídeo.</span>
              </div>
            )}
          </div>
        );
      }

      case 'form':
        return <FormBlockBody block={block} />;

      case 'divider':
        return <div className="w-full h-px bg-brand-teal/25 my-4" />;

      case 'spacer':
        return (
          <div
            style={{ height: `${block.spacerHeight ?? 48}px` }}
            className={
              isEditMode
                ? 'border border-dashed border-brand-teal/30 flex items-center justify-center text-[10px] font-admin text-brand-teal/70'
                : ''
            }
          >
            {isEditMode ? `Espaçador (${block.spacerHeight ?? 48}px)` : null}
          </div>
        );
    }
  };

  return (
    <EditableElement
      target={{
        elementId: `block.${block.id}`,
        kind: 'block',
        label: BLOCK_LABELS[block.type],
        sectionId,
        itemId: block.id,
        binding: { type: 'block', sectionId, blockId: block.id },
      }}
      canMoveUp={index > 0}
      canMoveDown={index < total - 1}
      onMoveUp={() => moveBlock(sectionId, block.id, sectionId, index - 1)}
      onMoveDown={() => moveBlock(sectionId, block.id, sectionId, index + 2)}
      onDuplicate={() => duplicateBlock(sectionId, block.id)}
      onDelete={() => deleteBlock(sectionId, block.id)}
      draggablePayload={{
        onDragStart: (e) => {
          e.stopPropagation();
          setDragPayload({ kind: 'move-block', fromSectionId: sectionId, blockId: block.id });
        },
        onDragEnd: () => setDragPayload(null),
      }}
      className="my-4"
    >
      {renderContent()}
    </EditableElement>
  );
}
