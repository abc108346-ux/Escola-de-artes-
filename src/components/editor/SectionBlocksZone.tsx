import { useState, type DragEvent } from 'react';
import { Plus } from 'lucide-react';
import { useVisualEditor } from '../../context/VisualEditorContext';
import type { EditorBlock } from '../../types/siteContent';
import { BlockRenderer } from './BlockRenderer';

function BlockDropSlot({
  sectionId,
  insertIndex,
  compact = false,
}: {
  sectionId: string;
  insertIndex: number;
  compact?: boolean;
}) {
  const { isEditMode, dragPayload, setDragPayload, addBlockToSection, moveBlock } =
    useVisualEditor();
  const [over, setOver] = useState(false);

  if (!isEditMode) return null;

  const isBlockDrag =
    dragPayload?.kind === 'new-block' || dragPayload?.kind === 'move-block';

  const handleDragOver = (e: DragEvent) => {
    if (!isBlockDrag) return;
    e.preventDefault();
    e.stopPropagation();
    setOver(true);
  };

  const handleDragLeave = () => {
    setOver(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    if (!dragPayload) return;
    if (dragPayload.kind === 'new-block') {
      addBlockToSection(sectionId, dragPayload.blockType, insertIndex);
    } else if (dragPayload.kind === 'move-block') {
      moveBlock(dragPayload.fromSectionId, dragPayload.blockId, sectionId, insertIndex);
    }
    setDragPayload(null);
  };

  if (!isBlockDrag && compact) return null;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`font-admin transition-all duration-150 ${
        isBlockDrag
          ? over
            ? 'h-12 border-2 border-dashed border-brand-orange bg-brand-orange/10 rounded flex items-center justify-center text-xs font-semibold text-brand-orange my-2'
            : 'h-7 border border-dashed border-brand-teal/40 bg-brand-teal/5 rounded flex items-center justify-center text-[11px] text-brand-teal/80 my-1.5'
          : 'h-9 border border-dashed border-brand-teal/30 rounded flex items-center justify-center gap-1.5 text-[11px] text-brand-teal/70 hover:bg-brand-teal/5 my-3'
      }`}
    >
      {isBlockDrag ? (
        <span>Solte o componente aqui</span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            addBlockToSection(sectionId, 'text', insertIndex);
          }}
          className="inline-flex items-center gap-1 font-semibold hover:text-brand-teal"
        >
          <Plus size={12} /> Adicionar bloco nesta seção (ou arraste da biblioteca)
        </button>
      )}
    </div>
  );
}

export function SectionBlocksZone({
  sectionId,
  blocks,
}: {
  sectionId: string;
  blocks?: EditorBlock[];
}) {
  const { isEditMode } = useVisualEditor();
  const list = blocks || [];

  if (list.length === 0 && !isEditMode) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-12 mt-10">
      {list.length > 0 && <BlockDropSlot sectionId={sectionId} insertIndex={0} compact />}
      {list.map((block, idx) => (
        <div key={block.id}>
          <BlockRenderer
            block={block}
            sectionId={sectionId}
            index={idx}
            total={list.length}
          />
          <BlockDropSlot sectionId={sectionId} insertIndex={idx + 1} compact />
        </div>
      ))}
      <BlockDropSlot sectionId={sectionId} insertIndex={list.length} />
    </div>
  );
}
