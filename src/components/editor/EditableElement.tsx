import { useState, type CSSProperties, type DragEvent, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Trash2,
  X,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContext';
import { useVisualEditor, type SelectedTarget } from '../../context/VisualEditorContext';
import { resolveMergedStyleValues, styleValuesToCSS } from '../../types/siteContent';

interface EditableElementProps {
  target: SelectedTarget;
  children: ReactNode;
  className?: string;
  as?: 'div' | 'span';
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  draggablePayload?: {
    onDragStart: (e: DragEvent) => void;
    onDragEnd?: () => void;
  };
  onDragOverItem?: (e: DragEvent) => boolean;
  onDropItem?: (e: DragEvent) => void;
}

const HOVER_EFFECT_CLASSES: Record<string, string> = {
  none: '',
  lift: 'transition-transform duration-300 hover:-translate-y-1',
  glow: 'transition-shadow duration-300 hover:shadow-xl',
  scale: 'transition-transform duration-300 hover:scale-[1.02]',
};

export function EditableElement({
  target,
  children,
  className = '',
  as = 'div',
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  draggablePayload,
  onDragOverItem,
  onDropItem,
}: EditableElementProps) {
  const { viewportDevice } = useSiteContent();
  const {
    isEditMode,
    isEditorRoute,
    device,
    activeContent,
    selected,
    selectElement,
    updateElementStyle,
  } = useVisualEditor();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const effectiveDevice = isEditorRoute ? device : viewportDevice;
  const mergedValues = resolveMergedStyleValues(
    activeContent.styles,
    target.elementId,
    effectiveDevice
  );
  const dynamicStyle: CSSProperties = styleValuesToCSS(mergedValues);
  const hoverClass = mergedValues.hoverEffect
    ? HOVER_EFFECT_CLASSES[mergedValues.hoverEffect] || ''
    : '';
  const isHidden = Boolean(mergedValues.hidden);

  // Public visitors or Preview mode: zero editor UI, zero borders!
  if (!isEditMode) {
    if (isHidden) return null;
    const hasCustomStyle = Object.keys(dynamicStyle).length > 0 || Boolean(hoverClass);
    if (!hasCustomStyle && !className) {
      return <>{children}</>;
    }
    const Tag = as;
    return (
      <Tag className={`${hoverClass} ${className}`.trim()} style={dynamicStyle}>
        {children}
      </Tag>
    );
  }

  const isSelected = selected?.elementId === target.elementId;
  const Tag = as;

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmDelete(false);
    selectElement(target);
  };

  return (
    <Tag
      data-editable-id={target.elementId}
      onClick={handleClick}
      draggable={Boolean(draggablePayload)}
      onDragStart={draggablePayload?.onDragStart}
      onDragEnd={(e) => {
        setDragOver(false);
        draggablePayload?.onDragEnd?.();
        void e;
      }}
      onDragOver={(e) => {
        if (onDragOverItem && onDragOverItem(e)) {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(true);
        }
      }}
      onDragLeave={() => {
        if (dragOver) setDragOver(false);
      }}
      onDrop={(e) => {
        if (onDropItem) {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
          onDropItem(e);
        }
      }}
      style={dynamicStyle}
      className={`relative group/editable cursor-pointer transition-all duration-150 ${hoverClass} ${
        isHidden ? 'opacity-40 grayscale' : ''
      } ${
        dragOver
          ? 'outline-2 outline-brand-orange outline-offset-4 bg-brand-orange/5 z-30'
          : isSelected
            ? 'outline-2 outline-brand-teal outline-offset-2 z-20'
            : 'hover:outline-1 hover:outline-dashed hover:outline-brand-teal/70 hover:outline-offset-2'
      } ${className}`.trim()}
    >
      {/* Subtle Hover Tag */}
      {!isSelected && (
        <span className="pointer-events-none opacity-0 group-hover/editable:opacity-100 transition-opacity absolute -top-5 left-0 z-30 px-1.5 py-0.5 bg-brand-teal text-white text-[10px] font-admin font-semibold tracking-wide rounded-t whitespace-nowrap shadow-sm">
          {target.label}
          {isHidden ? ' (Oculto)' : ''}
        </span>
      )}

      {/* Active Selection Header + Floating Mini Toolbar */}
      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-8 left-0 z-40 flex items-center gap-1 px-2 py-1 bg-brand-teal text-white rounded-t shadow-lg font-admin text-[11px] font-semibold whitespace-nowrap select-none"
        >
          {draggablePayload && (
            <GripVertical size={12} className="opacity-80 cursor-grab active:cursor-grabbing" />
          )}
          <span>{target.label}</span>
          {target.essential && (
            <span title="Elemento essencial protegido contra exclusão" className="opacity-85 ml-0.5">
              <Lock size={11} />
            </span>
          )}
          <div className="h-3 w-px bg-white/30 mx-1" />

          {onMoveUp && (
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={onMoveUp}
              title="Mover acima"
              className="p-0.5 rounded hover:bg-white/20 disabled:opacity-35"
            >
              <ArrowUp size={12} />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={onMoveDown}
              title="Mover abaixo"
              className="p-0.5 rounded hover:bg-white/20 disabled:opacity-35"
            >
              <ArrowDown size={12} />
            </button>
          )}
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              title="Duplicar"
              className="p-0.5 rounded hover:bg-white/20"
            >
              <Copy size={12} />
            </button>
          )}
          {!target.essential && (
            <button
              type="button"
              onClick={() =>
                updateElementStyle(target.elementId, 'desktop', { hidden: !isHidden })
              }
              title={isHidden ? 'Mostrar elemento' : 'Ocultar elemento'}
              className="p-0.5 rounded hover:bg-white/20"
            >
              {isHidden ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
          )}
          {onDelete && !target.essential && !confirmDelete && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Excluir elemento"
              className="p-0.5 rounded hover:bg-red-500"
            >
              <Trash2 size={12} />
            </button>
          )}
          {onDelete && !target.essential && confirmDelete && (
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete();
              }}
              className="px-1.5 py-0.5 rounded bg-red-600 hover:bg-red-700 text-[10px] font-bold"
            >
              Confirmar
            </button>
          )}
          <button
            type="button"
            onClick={() => selectElement(null)}
            title="Remover seleção"
            className="p-0.5 rounded hover:bg-white/20 ml-0.5"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {children}
    </Tag>
  );
}
