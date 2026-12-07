import { useState, type ChangeEvent, type ReactNode } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Lock,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Sliders,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContext';
import {
  getByPath,
  setByPath,
  useVisualEditor,
} from '../../context/VisualEditorContext';
import { validateOptimizeAndUploadImage } from '../../lib/imageUpload';
import {
  createNewId,
  resolveMergedStyleValues,
  type CoreSectionId,
  type DeviceMode,
  type EspetaculoSpan,
  type StyleValues,
} from '../../types/siteContent';

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs bg-white border border-brand-gray/20 rounded text-brand-gray focus:outline-none focus:border-brand-teal';
const TEXTAREA_CLASS =
  'w-full px-3 py-2 text-xs bg-white border border-brand-gray/20 rounded text-brand-gray focus:outline-none focus:border-brand-teal min-h-[76px] resize-y';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold text-brand-gray/85">{label}</span>
        {hint && <span className="text-[10px] text-brand-gray/50">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

function ImageFieldControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}) {
  const { user } = useSiteContent();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await validateOptimizeAndUploadImage(file, user?.uid || '');
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Erro no upload.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Field label={label} hint="URL ou Upload">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_CLASS}
          placeholder="https://... ou /logo.png"
        />
      </Field>
      <div className="flex items-center gap-2">
        <label className="flex-1 cursor-pointer px-3 py-1.5 rounded border border-brand-teal/40 bg-brand-teal/5 hover:bg-brand-teal/10 text-[11px] font-semibold text-brand-teal flex items-center justify-center gap-1.5">
          <Upload size={12} />
          {uploading ? 'Otimizando e enviando...' : 'Enviar Imagem do Computador'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            title="Limpar imagem"
            className="px-2 py-1.5 rounded border border-brand-gray/20 text-[11px] text-brand-gray/70 hover:bg-neutral-100"
          >
            Limpar
          </button>
        )}
      </div>
      {uploadError && (
        <div className="p-2 rounded bg-red-50 border border-red-200 text-[11px] text-red-800 leading-snug">
          {uploadError}
        </div>
      )}
    </div>
  );
}

export function PropertiesPanel() {
  const {
    draft,
    selected,
    selectElement,
    device,
    setDevice,
    updateDraft,
    updateElementStyle,
    resetElementStyle,
    toggleSectionVisibility,
  } = useVisualEditor();

  const [tab, setTab] = useState<'content' | 'style'>('content');

  if (!selected) {
    return (
      <aside className="w-[310px] shrink-0 bg-white border-l border-brand-gray/15 p-5 font-admin flex flex-col items-center justify-center text-center space-y-3 h-full">
        <div className="w-11 h-11 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center">
          <Sliders size={20} />
        </div>
        <div className="text-sm font-bold text-brand-gray">Nenhum elemento selecionado</div>
        <p className="text-xs text-brand-gray/65 leading-relaxed">
          Clique diretamente em qualquer título, texto, imagem, botão, card ou seção da página para
          editar suas propriedades e estilos responsivos.
        </p>
      </aside>
    );
  }

  const currentDeviceStyle =
    draft.styles[selected.elementId]?.[device === 'desktop' ? 'base' : device] || {};
  const effectiveStyle = resolveMergedStyleValues(draft.styles, selected.elementId, device);

  const patchStyle = (patch: Partial<StyleValues>) => {
    updateElementStyle(selected.elementId, device, patch);
  };

  const renderContentEditor = () => {
    const b = selected.binding;
    switch (b.type) {
      case 'path': {
        const val = getByPath(draft, b.path);
        return (
          <Field label={b.label}>
            {b.multiline ? (
              <textarea
                value={val}
                onChange={(e) => updateDraft((prev) => setByPath(prev, b.path, e.target.value))}
                className={TEXTAREA_CLASS}
              />
            ) : (
              <input
                type="text"
                value={val}
                onChange={(e) => updateDraft((prev) => setByPath(prev, b.path, e.target.value))}
                className={INPUT_CLASS}
              />
            )}
          </Field>
        );
      }

      case 'dualPath':
        return (
          <div className="space-y-3">
            <Field label={b.label1}>
              <input
                type="text"
                value={getByPath(draft, b.path1)}
                onChange={(e) => updateDraft((prev) => setByPath(prev, b.path1, e.target.value))}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label={b.label2}>
              <input
                type="text"
                value={getByPath(draft, b.path2)}
                onChange={(e) => updateDraft((prev) => setByPath(prev, b.path2, e.target.value))}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );

      case 'heroTitle':
        return (
          <div className="space-y-3">
            <Field label="Linha 1">
              <input
                type="text"
                value={draft.hero.titleLine1}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, hero: { ...p.hero, titleLine1: e.target.value } }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Texto em Destaque (Azul)">
              <input
                type="text"
                value={draft.hero.titleHighlight}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, titleHighlight: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Complemento Linha 2">
              <input
                type="text"
                value={draft.hero.titleLine2}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, hero: { ...p.hero, titleLine2: e.target.value } }))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );

      case 'escolaHeading':
        return (
          <div className="space-y-3">
            <Field label="Texto Principal">
              <input
                type="text"
                value={draft.escola.headingBefore}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: { ...p.escola, headingBefore: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Destaque Azul">
              <input
                type="text"
                value={draft.escola.headingHighlight}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: { ...p.escola, headingHighlight: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );

      case 'escolaIntro':
        return (
          <div className="space-y-3">
            <Field label="Prefixo">
              <input
                type="text"
                value={draft.escola.introPrefix}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: { ...p.escola, introPrefix: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Nome em Negrito">
              <input
                type="text"
                value={draft.escola.introBold}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: { ...p.escola, introBold: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Complemento">
              <textarea
                value={draft.escola.introSuffix}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: { ...p.escola, introSuffix: e.target.value },
                  }))
                }
                className={TEXTAREA_CLASS}
              />
            </Field>
          </div>
        );

      case 'button':
        return (
          <div className="space-y-3">
            <Field label="Texto do Botão">
              <input
                type="text"
                value={getByPath(draft, b.textPath)}
                onChange={(e) =>
                  updateDraft((p) => setByPath(p, b.textPath, e.target.value))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Link / Destino" hint="#secao ou https://...">
              <input
                type="text"
                value={getByPath(draft, b.urlPath)}
                onChange={(e) =>
                  updateDraft((p) => setByPath(p, b.urlPath, e.target.value))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-3">
            <ImageFieldControl
              label="Imagem"
              value={getByPath(draft, b.srcPath)}
              onChange={(url) => updateDraft((p) => setByPath(p, b.srcPath, url))}
            />
            <Field label="Texto Alternativo (Alt)">
              <input
                type="text"
                value={getByPath(draft, b.altPath)}
                onChange={(e) =>
                  updateDraft((p) => setByPath(p, b.altPath, e.target.value))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );

      case 'navLink': {
        const item = draft.general.navLinks.find((n) => n.id === b.id);
        if (!item) return null;
        return (
          <div className="space-y-3">
            <Field label="Texto do Link">
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    general: {
                      ...p.general,
                      navLinks: p.general.navLinks.map((n) =>
                        n.id === b.id ? { ...n, label: e.target.value } : n
                      ),
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Destino">
              <input
                type="text"
                value={item.href}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    general: {
                      ...p.general,
                      navLinks: p.general.navLinks.map((n) =>
                        n.id === b.id ? { ...n, href: e.target.value } : n
                      ),
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );
      }

      case 'escolaCard': {
        const card = draft.escola.cards.find((c) => c.id === b.id);
        if (!card) return null;
        return (
          <div className="space-y-3">
            <Field label="Título do Eixo">
              <input
                type="text"
                value={card.title}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: {
                      ...p.escola,
                      cards: p.escola.cards.map((c) =>
                        c.id === b.id ? { ...c, title: e.target.value } : c
                      ),
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Subtítulo">
              <input
                type="text"
                value={card.desc}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    escola: {
                      ...p.escola,
                      cards: p.escola.cards.map((c) =>
                        c.id === b.id ? { ...c, desc: e.target.value } : c
                      ),
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );
      }

      case 'formacao': {
        const form = draft.formacoes.items.find((f) => f.id === b.id);
        if (!form) return null;
        const patchForm = (patch: Partial<typeof form>) =>
          updateDraft((p) => ({
            ...p,
            formacoes: {
              ...p.formacoes,
              items: p.formacoes.items.map((f) => (f.id === b.id ? { ...f, ...patch } : f)),
            },
          }));
        return (
          <div className="space-y-3">
            <Field label="Chamada / Status">
              <input
                type="text"
                value={form.badge}
                onChange={(e) => patchForm({ badge: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Título da Formação">
              <input
                type="text"
                value={form.title}
                onChange={(e) => patchForm({ title: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Descrição">
              <textarea
                value={form.description}
                onChange={(e) => patchForm({ description: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </Field>
            <Field label="Texto do Botão">
              <input
                type="text"
                value={form.buttonText}
                onChange={(e) => patchForm({ buttonText: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Link do Botão">
              <input
                type="text"
                value={form.buttonUrl}
                onChange={(e) => patchForm({ buttonUrl: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <ImageFieldControl
              label="Imagem do Cartaz (Opcional)"
              value={form.imageUrl}
              onChange={(url) => patchForm({ imageUrl: url })}
            />
            {!form.imageUrl && (
              <>
                <Field label="Sobretítulo do Cartaz">
                  <input
                    type="text"
                    value={form.cardOverline}
                    onChange={(e) => patchForm({ cardOverline: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Destaque do Cartaz">
                  <input
                    type="text"
                    value={form.cardTitle}
                    onChange={(e) => patchForm({ cardTitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
              </>
            )}
          </div>
        );
      }

      case 'projeto': {
        const proj = draft.projetos.items.find((pr) => pr.id === b.id);
        if (!proj) return null;
        const patchProj = (patch: Partial<typeof proj>) =>
          updateDraft((p) => ({
            ...p,
            projetos: {
              ...p.projetos,
              items: p.projetos.items.map((pr) => (pr.id === b.id ? { ...pr, ...patch } : pr)),
            },
          }));
        return (
          <div className="space-y-3">
            <Field label="Nome do Projeto">
              <input
                type="text"
                value={proj.title}
                onChange={(e) => patchProj({ title: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Descrição">
              <textarea
                value={proj.desc}
                onChange={(e) => patchProj({ desc: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </Field>
            <Field label="Texto do Botão">
              <input
                type="text"
                value={proj.buttonText}
                onChange={(e) => patchProj({ buttonText: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Link do Projeto">
              <input
                type="text"
                value={proj.link}
                onChange={(e) => patchProj({ link: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Cor de Destaque">
              <select
                value={proj.accentColor}
                onChange={(e) =>
                  patchProj({ accentColor: e.target.value as 'teal' | 'orange' | 'gray' })
                }
                className={INPUT_CLASS}
              >
                <option value="teal">Azul Petróleo</option>
                <option value="orange">Laranja</option>
                <option value="gray">Cinza Escuro</option>
              </select>
            </Field>
          </div>
        );
      }

      case 'espetaculoImg': {
        const img = draft.espetaculo.images.find((i) => i.id === b.id);
        if (!img) return null;
        const patchImg = (patch: Partial<typeof img>) =>
          updateDraft((p) => ({
            ...p,
            espetaculo: {
              ...p.espetaculo,
              images: p.espetaculo.images.map((i) => (i.id === b.id ? { ...i, ...patch } : i)),
            },
          }));
        return (
          <div className="space-y-3">
            <ImageFieldControl
              label="Foto do Espetáculo"
              value={img.src}
              onChange={(url) => patchImg({ src: url })}
            />
            <Field label="Texto Alternativo">
              <input
                type="text"
                value={img.alt}
                onChange={(e) => patchImg({ alt: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Tamanho no Grid">
              <select
                value={img.span}
                onChange={(e) => patchImg({ span: e.target.value as EspetaculoSpan })}
                className={INPUT_CLASS}
              >
                <option value="8x2">Destaque Grande (8×2)</option>
                <option value="4x1">Padrão (4×1)</option>
                <option value="5x2">Vertical Alto (5×2)</option>
                <option value="7x1">Horizontal Largo (7×1)</option>
                <option value="3x1">Compacto (3×1)</option>
                <option value="12x1">Faixa Completa (12×1)</option>
              </select>
            </Field>
          </div>
        );
      }

      case 'bastidoresImg': {
        const img = draft.bastidores.images.find((i) => i.id === b.id);
        if (!img) return null;
        const patchImg = (patch: Partial<typeof img>) =>
          updateDraft((p) => ({
            ...p,
            bastidores: {
              ...p.bastidores,
              images: p.bastidores.images.map((i) => (i.id === b.id ? { ...i, ...patch } : i)),
            },
          }));
        return (
          <div className="space-y-3">
            <ImageFieldControl
              label="Foto dos Bastidores"
              value={img.src}
              onChange={(url) => patchImg({ src: url })}
            />
            <Field label="Texto Alternativo">
              <input
                type="text"
                value={img.alt}
                onChange={(e) => patchImg({ alt: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        );
      }

      case 'heroPillars':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-brand-gray">Áreas / Pilares</span>
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, pillars: [...p.hero.pillars, 'NOVO'] },
                  }))
                }
                className="text-[11px] font-semibold text-brand-teal flex items-center gap-1"
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>
            {draft.hero.pillars.map((pil, idx) => (
              <div key={idx} className="flex gap-1.5">
                <input
                  type="text"
                  value={pil}
                  onChange={(e) => {
                    const updated = [...draft.hero.pillars];
                    updated[idx] = e.target.value;
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, pillars: updated } }));
                  }}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      hero: {
                        ...p.hero,
                        pillars: p.hero.pillars.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 rounded border border-red-200 text-red-700"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        );

      case 'manifestoLines':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-brand-gray">Linhas do Manifesto</span>
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    manifesto: {
                      ...p.manifesto,
                      lines: [...p.manifesto.lines, 'NOVA LINHA.'],
                    },
                  }))
                }
                className="text-[11px] font-semibold text-brand-teal flex items-center gap-1"
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>
            {draft.manifesto.lines.map((line, idx) => (
              <div key={idx} className="flex gap-1.5">
                <input
                  type="text"
                  value={line}
                  onChange={(e) => {
                    const updated = [...draft.manifesto.lines];
                    updated[idx] = e.target.value;
                    updateDraft((p) => ({
                      ...p,
                      manifesto: { ...p.manifesto, lines: updated },
                    }));
                  }}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      manifesto: {
                        ...p.manifesto,
                        lines: p.manifesto.lines.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-2 rounded border border-red-200 text-red-700"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        );

      case 'block': {
        const isCustom = draft.customSections.some((s) => s.id === b.sectionId);
        const list = isCustom
          ? draft.customSections.find((s) => s.id === b.sectionId)?.blocks || []
          : draft.sectionBlocks[b.sectionId] || [];
        const blk = list.find((item) => item.id === b.blockId);
        if (!blk) return null;

        const patchBlock = (patch: Partial<typeof blk>) => {
          updateDraft((p) => {
            if (isCustom) {
              return {
                ...p,
                customSections: p.customSections.map((sec) =>
                  sec.id === b.sectionId
                    ? {
                        ...sec,
                        blocks: sec.blocks.map((item) =>
                          item.id === b.blockId ? { ...item, ...patch } : item
                        ),
                      }
                    : sec
                ),
              };
            }
            return {
              ...p,
              sectionBlocks: {
                ...p.sectionBlocks,
                [b.sectionId]: (p.sectionBlocks[b.sectionId] || []).map((item) =>
                  item.id === b.blockId ? { ...item, ...patch } : item
                ),
              },
            };
          });
        };

        return (
          <div className="space-y-3">
            {['heading', 'gallery', 'card', 'services', 'products', 'testimonials', 'banner', 'video', 'form'].includes(
              blk.type
            ) && (
              <Field label="Título">
                <input
                  type="text"
                  value={blk.title || ''}
                  onChange={(e) => patchBlock({ title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>
            )}

            {['image', 'card', 'banner', 'form'].includes(blk.type) && (
              <Field label={blk.type === 'image' ? 'Legenda (opcional)' : 'Subtítulo'}>
                <input
                  type="text"
                  value={blk.subtitle || ''}
                  onChange={(e) => patchBlock({ subtitle: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>
            )}

            {['text', 'card', 'banner'].includes(blk.type) && (
              <Field label="Texto / Descrição">
                <textarea
                  value={blk.text || ''}
                  onChange={(e) => patchBlock({ text: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </Field>
            )}

            {['image', 'card', 'banner'].includes(blk.type) && (
              <>
                <ImageFieldControl
                  label="Imagem"
                  value={blk.imageUrl || ''}
                  onChange={(url) => patchBlock({ imageUrl: url })}
                />
                {blk.type === 'image' && (
                  <Field label="Texto Alternativo (Alt)">
                    <input
                      type="text"
                      value={blk.imageAlt || ''}
                      onChange={(e) => patchBlock({ imageAlt: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </Field>
                )}
              </>
            )}

            {['button', 'card', 'banner'].includes(blk.type) && (
              <>
                <Field label="Texto do Botão">
                  <input
                    type="text"
                    value={blk.buttonText || ''}
                    onChange={(e) => patchBlock({ buttonText: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Link do Botão">
                  <input
                    type="text"
                    value={blk.buttonUrl || ''}
                    onChange={(e) => patchBlock({ buttonUrl: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
              </>
            )}

            {blk.type === 'video' && (
              <Field label="Link do YouTube ou Vimeo" hint="Apenas URL oficial">
                <input
                  type="text"
                  value={blk.videoUrl || ''}
                  onChange={(e) => patchBlock({ videoUrl: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </Field>
            )}

            {blk.type === 'spacer' && (
              <Field label={`Altura do Espaço (${blk.spacerHeight ?? 48}px)`}>
                <input
                  type="range"
                  min={16}
                  max={240}
                  step={4}
                  value={blk.spacerHeight ?? 48}
                  onChange={(e) => patchBlock({ spacerHeight: Number(e.target.value) })}
                  className="w-full accent-brand-teal"
                />
              </Field>
            )}

            {blk.type === 'form' && (
              <div className="space-y-3 pt-2 border-t border-brand-gray/10">
                <label className="flex items-center gap-2 text-xs text-brand-gray cursor-pointer">
                  <input
                    type="checkbox"
                    checked={blk.formFields?.askPhone !== false}
                    onChange={(e) =>
                      patchBlock({
                        formFields: { ...blk.formFields, askPhone: e.target.checked },
                      })
                    }
                    className="accent-brand-teal"
                  />
                  Solicitar telefone / WhatsApp
                </label>
                <Field label="Texto do Botão de Envio">
                  <input
                    type="text"
                    value={blk.formFields?.submitLabel || 'Enviar Mensagem'}
                    onChange={(e) =>
                      patchBlock({
                        formFields: { ...blk.formFields, submitLabel: e.target.value },
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Mensagem após envio">
                  <textarea
                    value={blk.formFields?.successMessage || ''}
                    onChange={(e) =>
                      patchBlock({
                        formFields: { ...blk.formFields, successMessage: e.target.value },
                      })
                    }
                    className={TEXTAREA_CLASS}
                  />
                </Field>
              </div>
            )}

            {['gallery', 'services', 'products', 'testimonials'].includes(blk.type) && (
              <div className="space-y-3 pt-2 border-t border-brand-gray/10">
                <Field label="Colunas no Desktop">
                  <select
                    value={blk.columns || 3}
                    onChange={(e) => patchBlock({ columns: Number(e.target.value) })}
                    className={INPUT_CLASS}
                  >
                    <option value={2}>2 colunas</option>
                    <option value={3}>3 colunas</option>
                    <option value={4}>4 colunas</option>
                  </select>
                </Field>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-brand-gray">
                    Itens ({blk.items?.length || 0})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      patchBlock({
                        items: [
                          ...(blk.items || []),
                          {
                            id: createNewId('sub'),
                            title: 'Novo Item',
                            desc: 'Descrição do item',
                            imageUrl:
                              blk.type === 'gallery'
                                ? 'https://i.postimg.cc/vDPPYFdN/Save-Clip-App-764540143-18108236869957346-7630997006948735557-n-jpg.webp'
                                : '',
                          },
                        ],
                      })
                    }
                    className="text-[11px] font-semibold text-brand-teal flex items-center gap-1"
                  >
                    <Plus size={12} /> Adicionar Item
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(blk.items || []).map((sub, sIdx) => (
                    <div
                      key={sub.id}
                      className="p-2.5 rounded border border-brand-gray/15 bg-neutral-50 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-brand-gray/60">
                          Item #{sIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            patchBlock({
                              items: (blk.items || []).filter((_, i) => i !== sIdx),
                            })
                          }
                          className="text-red-700 hover:text-red-900"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={sub.title}
                        placeholder="Título / Nome"
                        onChange={(e) => {
                          const updated = [...(blk.items || [])];
                          updated[sIdx] = { ...sub, title: e.target.value };
                          patchBlock({ items: updated });
                        }}
                        className={INPUT_CLASS}
                      />
                      {(blk.type === 'testimonials' || blk.type === 'products') && (
                        <input
                          type="text"
                          value={blk.type === 'products' ? sub.price || '' : sub.subtitle || ''}
                          placeholder={blk.type === 'products' ? 'Preço (ex: R$ 50)' : 'Cargo / Papel'}
                          onChange={(e) => {
                            const updated = [...(blk.items || [])];
                            updated[sIdx] =
                              blk.type === 'products'
                                ? { ...sub, price: e.target.value }
                                : { ...sub, subtitle: e.target.value };
                            patchBlock({ items: updated });
                          }}
                          className={INPUT_CLASS}
                        />
                      )}
                      {blk.type !== 'gallery' && (
                        <textarea
                          value={sub.desc || ''}
                          placeholder="Descrição / Depoimento"
                          onChange={(e) => {
                            const updated = [...(blk.items || [])];
                            updated[sIdx] = { ...sub, desc: e.target.value };
                            patchBlock({ items: updated });
                          }}
                          className={TEXTAREA_CLASS}
                        />
                      )}
                      {(blk.type === 'gallery' || blk.type === 'products') && (
                        <ImageFieldControl
                          label="Imagem"
                          value={sub.imageUrl || ''}
                          onChange={(url) => {
                            const updated = [...(blk.items || [])];
                            updated[sIdx] = { ...sub, imageUrl: url };
                            patchBlock({ items: updated });
                          }}
                        />
                      )}
                      {blk.type === 'products' && (
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={sub.buttonText || ''}
                            placeholder="Texto botão"
                            onChange={(e) => {
                              const updated = [...(blk.items || [])];
                              updated[sIdx] = { ...sub, buttonText: e.target.value };
                              patchBlock({ items: updated });
                            }}
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            value={sub.link || ''}
                            placeholder="Link"
                            onChange={(e) => {
                              const updated = [...(blk.items || [])];
                              updated[sIdx] = { ...sub, link: e.target.value };
                              patchBlock({ items: updated });
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'customSection': {
        const sec = draft.customSections.find((s) => s.id === b.sectionId);
        if (!sec) return null;
        const patchSec = (patch: Partial<typeof sec>) =>
          updateDraft((p) => ({
            ...p,
            customSections: p.customSections.map((s) =>
              s.id === b.sectionId ? { ...s, ...patch } : s
            ),
          }));
        return (
          <div className="space-y-3">
            <Field label="Nome na Estrutura">
              <input
                type="text"
                value={sec.name}
                onChange={(e) => patchSec({ name: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Título da Seção">
              <input
                type="text"
                value={sec.title}
                onChange={(e) => patchSec({ title: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Subtítulo">
              <textarea
                value={sec.subtitle}
                onChange={(e) => patchSec({ subtitle: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </Field>
            <label className="flex items-center gap-2 text-xs text-brand-gray cursor-pointer">
              <input
                type="checkbox"
                checked={sec.visible}
                onChange={(e) => patchSec({ visible: e.target.checked })}
                className="accent-brand-teal"
              />
              Seção visível no site
            </label>
          </div>
        );
      }

      case 'coreSection': {
        const secId = b.sectionId;
        const canHide = secId !== 'hero';
        const isVisible =
          secId === 'hero'
            ? true
            : draft[secId as Exclude<CoreSectionId, 'hero'>].visible;

        return (
          <div className="space-y-3">
            <p className="text-xs text-brand-gray/75 leading-relaxed">
              Você selecionou a seção <strong>{selected.label}</strong>. Use a aba{' '}
              <strong>Estilo & Responsivo</strong> acima para personalizar fundo, espaçamentos e
              largura, ou clique nos elementos internos para editar textos, imagens e links.
            </p>
            {canHide && (
              <button
                type="button"
                onClick={() => toggleSectionVisibility(secId)}
                className="w-full py-2 px-3 rounded border border-brand-gray/20 text-xs font-semibold text-brand-gray hover:bg-neutral-50"
              >
                {isVisible ? 'Ocultar esta seção no site' : 'Mostrar esta seção no site'}
              </button>
            )}
          </div>
        );
      }

      case 'navbar':
      case 'footer':
        return (
          <div className="space-y-3">
            <div className="p-3 rounded bg-brand-cream/60 border border-brand-teal/20 text-xs text-brand-gray flex items-start gap-2">
              <Lock size={14} className="text-brand-teal shrink-0 mt-0.5" />
              <span>
                Este é um elemento estrutural essencial e protegido contra exclusão. Clique nos
                links, textos ou botões internos para editá-los.
              </span>
            </div>
          </div>
        );
    }
  };

  const renderStyleEditor = () => {
    const isSection = selected.kind === 'section' || selected.kind === 'navbar' || selected.kind === 'footer';
    const isImage = selected.kind === 'image' || (selected.binding.type === 'block' && selected.label.includes('Imagem'));

    return (
      <div className="space-y-4">
        {/* Device scope selector */}
        <div className="p-2 rounded bg-neutral-50 border border-brand-gray/15 space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-brand-gray/60">
            Ajustando estilo para:
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'desktop', label: 'PC', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Celular', icon: Smartphone },
              ] as { id: DeviceMode; label: string; icon: typeof Monitor }[]
            ).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id)}
                  className={`py-1.5 rounded text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                    device === d.id
                      ? 'bg-brand-teal text-white'
                      : 'bg-white text-brand-gray/75 border border-brand-gray/15'
                  }`}
                >
                  <Icon size={12} /> {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-2.5 border-b border-brand-gray/10 pb-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-gray/60">
            Tipografia & Alinhamento
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Fonte">
              <select
                value={effectiveStyle.fontFamily || ''}
                onChange={(e) => patchStyle({ fontFamily: e.target.value || undefined })}
                className={INPUT_CLASS}
              >
                <option value="">Padrão do site</option>
                <option value="Georgia">Georgia (Clássica)</option>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Lora">Lora</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              </select>
            </Field>
            <Field label="Peso">
              <select
                value={effectiveStyle.fontWeight || ''}
                onChange={(e) => patchStyle({ fontWeight: e.target.value || undefined })}
                className={INPUT_CLASS}
              >
                <option value="">Padrão</option>
                <option value="300">Leve (300)</option>
                <option value="400">Normal (400)</option>
                <option value="600">Semi-negrito (600)</option>
                <option value="700">Negrito (700)</option>
                <option value="900">Extra-negrito (900)</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Tamanho (px)">
              <input
                type="text"
                value={currentDeviceStyle.fontSize || ''}
                onChange={(e) => patchStyle({ fontSize: e.target.value || undefined })}
                placeholder={effectiveStyle.fontSize || 'Ex: 24px'}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Alinhamento">
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { val: 'left', icon: AlignLeft },
                    { val: 'center', icon: AlignCenter },
                    { val: 'right', icon: AlignRight },
                  ] as const
                ).map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.val}
                      type="button"
                      onClick={() =>
                        patchStyle({
                          textAlign: currentDeviceStyle.textAlign === a.val ? undefined : a.val,
                        })
                      }
                      className={`py-2 rounded border flex items-center justify-center ${
                        effectiveStyle.textAlign === a.val
                          ? 'bg-brand-teal text-white border-brand-teal'
                          : 'bg-white border-brand-gray/20 text-brand-gray'
                      }`}
                    >
                      <Icon size={13} />
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>
        </div>

        {/* Colors */}
        <div className="space-y-2.5 border-b border-brand-gray/10 pb-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-gray/60">
            Cores & Fundo
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Cor do Texto">
              <div className="flex gap-1.5 items-center">
                <input
                  type="color"
                  value={effectiveStyle.color || '#3E5869'}
                  onChange={(e) => patchStyle({ color: e.target.value })}
                  className="w-8 h-8 rounded border border-brand-gray/20 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={currentDeviceStyle.color || ''}
                  onChange={(e) => patchStyle({ color: e.target.value || undefined })}
                  placeholder="#3E5869"
                  className={INPUT_CLASS}
                />
              </div>
            </Field>
            <Field label="Cor de Fundo">
              <div className="flex gap-1.5 items-center">
                <input
                  type="color"
                  value={effectiveStyle.backgroundColor || '#F8F1DF'}
                  onChange={(e) => patchStyle({ backgroundColor: e.target.value })}
                  className="w-8 h-8 rounded border border-brand-gray/20 cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={currentDeviceStyle.backgroundColor || ''}
                  onChange={(e) => patchStyle({ backgroundColor: e.target.value || undefined })}
                  placeholder="Transparente"
                  className={INPUT_CLASS}
                />
              </div>
            </Field>
          </div>

          {isSection && (
            <ImageFieldControl
              label="Imagem de Fundo da Seção"
              value={currentDeviceStyle.backgroundImage || ''}
              onChange={(url) => patchStyle({ backgroundImage: url || undefined })}
            />
          )}
        </div>

        {/* Dimensions & Spacing */}
        <div className="space-y-2.5 border-b border-brand-gray/10 pb-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-gray/60">
            Dimensões & Espaçamentos
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Padding Topo">
              <input
                type="text"
                value={currentDeviceStyle.paddingTop || ''}
                onChange={(e) => patchStyle({ paddingTop: e.target.value || undefined })}
                placeholder="Ex: 32px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Padding Base">
              <input
                type="text"
                value={currentDeviceStyle.paddingBottom || ''}
                onChange={(e) => patchStyle({ paddingBottom: e.target.value || undefined })}
                placeholder="Ex: 32px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Margem Topo">
              <input
                type="text"
                value={currentDeviceStyle.marginTop || ''}
                onChange={(e) => patchStyle({ marginTop: e.target.value || undefined })}
                placeholder="Ex: 16px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Margem Base">
              <input
                type="text"
                value={currentDeviceStyle.marginBottom || ''}
                onChange={(e) => patchStyle({ marginBottom: e.target.value || undefined })}
                placeholder="Ex: 16px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Largura">
              <input
                type="text"
                value={currentDeviceStyle.width || ''}
                onChange={(e) => patchStyle({ width: e.target.value || undefined })}
                placeholder="auto / 100% / 320px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Altura">
              <input
                type="text"
                value={currentDeviceStyle.height || ''}
                onChange={(e) => patchStyle({ height: e.target.value || undefined })}
                placeholder="auto / 400px"
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        </div>

        {/* Borders, Shadow, Object-Fit, Hover, Visibility */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-gray/60">
            Bordas, Efeitos & Visibilidade
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Arredondamento">
              <input
                type="text"
                value={currentDeviceStyle.borderRadius || ''}
                onChange={(e) => patchStyle({ borderRadius: e.target.value || undefined })}
                placeholder="0px / 8px / 9999px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Espessura Borda">
              <input
                type="text"
                value={currentDeviceStyle.borderWidth || ''}
                onChange={(e) => patchStyle({ borderWidth: e.target.value || undefined })}
                placeholder="0px / 1px / 2px"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Cor da Borda">
              <input
                type="text"
                value={currentDeviceStyle.borderColor || ''}
                onChange={(e) => patchStyle({ borderColor: e.target.value || undefined })}
                placeholder="#0097B2"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Sombra">
              <select
                value={effectiveStyle.boxShadow || 'none'}
                onChange={(e) =>
                  patchStyle({ boxShadow: e.target.value as StyleValues['boxShadow'] })
                }
                className={INPUT_CLASS}
              >
                <option value="none">Nenhuma</option>
                <option value="sm">Suave</option>
                <option value="md">Média</option>
                <option value="lg">Forte</option>
                <option value="xl">Intensa</option>
              </select>
            </Field>
            <Field label="Efeito ao Passar Mouse">
              <select
                value={effectiveStyle.hoverEffect || 'none'}
                onChange={(e) =>
                  patchStyle({ hoverEffect: e.target.value as StyleValues['hoverEffect'] })
                }
                className={INPUT_CLASS}
              >
                <option value="none">Padrão</option>
                <option value="lift">Elevar</option>
                <option value="scale">Ampliar</option>
                <option value="glow">Sombra suave</option>
              </select>
            </Field>
            {isImage && (
              <Field label="Enquadramento">
                <select
                  value={effectiveStyle.objectFit || 'cover'}
                  onChange={(e) =>
                    patchStyle({ objectFit: e.target.value as StyleValues['objectFit'] })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="cover">Preencher (Cover)</option>
                  <option value="contain">Conter (Contain)</option>
                  <option value="fill">Esticar (Fill)</option>
                </select>
              </Field>
            )}
          </div>

          {!selected.essential && (
            <label className="flex items-center gap-2 pt-2 text-xs text-brand-gray cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(currentDeviceStyle.hidden)}
                onChange={(e) => patchStyle({ hidden: e.target.checked })}
                className="accent-brand-teal"
              />
              Ocultar este elemento em{' '}
              <strong>
                {device === 'desktop' ? 'Computador' : device === 'tablet' ? 'Tablet' : 'Celular'}
              </strong>
            </label>
          )}

          <button
            type="button"
            onClick={() => resetElementStyle(selected.elementId, device)}
            className="w-full mt-2 py-2 px-3 rounded border border-brand-gray/20 text-xs font-semibold text-brand-gray/80 hover:bg-neutral-50 flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={12} /> Resetar estilo deste dispositivo
          </button>
        </div>
      </div>
    );
  };

  return (
    <aside className="w-[310px] shrink-0 bg-white border-l border-brand-gray/15 flex flex-col font-admin h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-brand-gray/10 flex items-center justify-between gap-2 bg-neutral-50">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
            Propriedades
          </div>
          <div className="text-xs font-bold text-brand-gray truncate">{selected.label}</div>
        </div>
        <button
          type="button"
          onClick={() => selectElement(null)}
          title="Desselecionar"
          className="p-1.5 rounded hover:bg-neutral-200 text-brand-gray/70"
        >
          <X size={14} />
        </button>
      </div>

      <div className="p-2 border-b border-brand-gray/10 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`py-1.5 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 ${
            tab === 'content'
              ? 'bg-brand-teal text-white'
              : 'text-brand-gray/75 hover:bg-neutral-100'
          }`}
        >
          <Sliders size={12} /> Conteúdo
        </button>
        <button
          type="button"
          onClick={() => setTab('style')}
          className={`py-1.5 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 ${
            tab === 'style'
              ? 'bg-brand-teal text-white'
              : 'text-brand-gray/75 hover:bg-neutral-100'
          }`}
        >
          <Palette size={12} /> Estilo
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'content' ? renderContentEditor() : renderStyleEditor()}
      </div>
    </aside>
  );
}
