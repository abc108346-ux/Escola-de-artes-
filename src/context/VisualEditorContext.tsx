import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useSiteContent } from '../context/SiteContext';
import {
  CORE_SECTION_IDS,
  createDefaultBlock,
  createDefaultCustomSection,
  createNewId,
  sanitizeSiteContent,
  type BlockType,
  type CoreSectionId,
  type DeviceMode,
  type EditorBlock,
  type SiteContent,
  type StyleValues,
} from '../types/siteContent';

export type SelectedKind =
  | 'text'
  | 'button'
  | 'image'
  | 'section'
  | 'card'
  | 'formacao'
  | 'projeto'
  | 'block'
  | 'navbar'
  | 'footer'
  | 'navlink';

export type ContentBinding =
  | { type: 'path'; path: string; label: string; multiline?: boolean }
  | {
      type: 'dualPath';
      path1: string;
      label1: string;
      path2: string;
      label2: string;
    }
  | { type: 'heroTitle' }
  | { type: 'escolaHeading' }
  | { type: 'escolaIntro' }
  | { type: 'button'; textPath: string; urlPath: string; label: string }
  | { type: 'image'; srcPath: string; altPath: string; label: string }
  | { type: 'navLink'; id: string }
  | { type: 'escolaCard'; id: string }
  | { type: 'formacao'; id: string }
  | { type: 'projeto'; id: string }
  | { type: 'espetaculoImg'; id: string }
  | { type: 'bastidoresImg'; id: string }
  | { type: 'manifestoLines' }
  | { type: 'heroPillars' }
  | { type: 'block'; sectionId: string; blockId: string }
  | { type: 'customSection'; sectionId: string }
  | { type: 'coreSection'; sectionId: CoreSectionId }
  | { type: 'navbar' }
  | { type: 'footer' };

export interface SelectedTarget {
  elementId: string;
  kind: SelectedKind;
  label: string;
  essential?: boolean;
  sectionId?: string;
  itemId?: string;
  binding: ContentBinding;
}

export type DragPayload =
  | { kind: 'new-block'; blockType: BlockType }
  | { kind: 'new-section' }
  | { kind: 'move-section'; sectionId: string }
  | { kind: 'move-block'; fromSectionId: string; blockId: string }
  | { kind: 'move-list-item'; listType: 'escola' | 'formacoes' | 'projetos' | 'espetaculo' | 'bastidores'; itemId: string };

interface VisualEditorContextValue {
  isEditorRoute: boolean;
  isEditMode: boolean;
  isPreviewMode: boolean;
  setPreviewMode: (preview: boolean) => void;
  device: DeviceMode;
  setDevice: (d: DeviceMode) => void;
  activeContent: SiteContent;
  draft: SiteContent;
  isDirtyDraft: boolean;
  hasUnpublishedChanges: boolean;
  selected: SelectedTarget | null;
  selectElement: (target: SelectedTarget | null) => void;
  dragPayload: DragPayload | null;
  setDragPayload: (payload: DragPayload | null) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  replaceDraft: (next: SiteContent) => void;
  updateElementStyle: (elementId: string, device: DeviceMode, patch: Partial<StyleValues>) => void;
  resetElementStyle: (elementId: string, device?: DeviceMode) => void;
  addBlockToSection: (sectionId: string, blockType: BlockType, index?: number) => void;
  duplicateBlock: (sectionId: string, blockId: string) => void;
  deleteBlock: (sectionId: string, blockId: string) => void;
  moveBlock: (fromSectionId: string, blockId: string, toSectionId: string, toIndex: number) => void;
  addCustomSection: (atIndex?: number) => void;
  duplicateCustomSection: (sectionId: string) => void;
  deleteCustomSection: (sectionId: string) => void;
  moveSection: (sectionId: string, target: 'up' | 'down' | number) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  moveListItem: (
    listType: 'escola' | 'formacoes' | 'projetos' | 'espetaculo' | 'bastidores',
    itemId: string,
    targetIndexOrDir: 'up' | 'down' | number
  ) => void;
  hasLocalRecovery: boolean;
  recoverLocalDraft: () => void;
  dismissLocalRecovery: () => void;
  clearLocalBackup: () => void;
}

const VisualEditorContext = createContext<VisualEditorContextValue | null>(null);

const LOCAL_BACKUP_PREFIX = 'elac_visual_editor_backup_';
const MAX_HISTORY = 40;

export function getByPath(obj: unknown, path: string): string {
  const parts = path.split('.');
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return '';
    }
  }
  return typeof cur === 'string' ? cur : '';
}

export function setByPath<T extends object>(obj: T, path: string, value: unknown): T {
  const parts = path.split('.');
  const clone = structuredClone(obj) as Record<string, unknown>;
  let cur: Record<string, unknown> = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (!cur[key] || typeof cur[key] !== 'object') {
      cur[key] = {};
    }
    cur = cur[key] as Record<string, unknown>;
  }
  cur[parts[parts.length - 1]] = value;
  return clone as T;
}

export function VisualEditorProvider({
  isEditorRoute,
  children,
}: {
  isEditorRoute: boolean;
  children: ReactNode;
}) {
  const { content, draftContent, user, isAdmin } = useSiteContent();

  const [isPreviewMode, setPreviewMode] = useState(false);
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [history, setHistory] = useState<SiteContent[]>(() => [structuredClone(draftContent)]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selected, setSelected] = useState<SelectedTarget | null>(null);
  const [dragPayload, setDragPayload] = useState<DragPayload | null>(null);
  const [hasLocalRecovery, setHasLocalRecovery] = useState(false);

  const draft = history[historyIndex] ?? draftContent;
  const isEditMode = Boolean(isEditorRoute && isAdmin && !isPreviewMode);

  const backupKey = user?.uid ? `${LOCAL_BACKUP_PREFIX}${user.uid}` : null;

  // Sync initial remote draft when loaded (only if user hasn't started editing in history)
  useEffect(() => {
    if (history.length === 1 && historyIndex === 0) {
      setHistory([structuredClone(draftContent)]);
    }
  }, [draftContent]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check for unsaved localStorage recovery on mount
  useEffect(() => {
    if (!isEditorRoute || !backupKey) return;
    try {
      const savedRaw = localStorage.getItem(backupKey);
      if (savedRaw) {
        const parsed = sanitizeSiteContent(JSON.parse(savedRaw));
        if (JSON.stringify(parsed) !== JSON.stringify(draftContent)) {
          setHasLocalRecovery(true);
        } else {
          localStorage.removeItem(backupKey);
        }
      }
    } catch {
      // Ignore corrupted local storage
    }
  }, [isEditorRoute, backupKey, draftContent]);

  const isDirtyDraft = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(draftContent),
    [draft, draftContent]
  );

  const hasUnpublishedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(content),
    [draft, content]
  );

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!isEditorRoute || !isDirtyDraft) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isEditorRoute, isDirtyDraft]);

  const persistLocalBackup = useCallback(
    (next: SiteContent) => {
      if (!backupKey) return;
      try {
        localStorage.setItem(backupKey, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
    },
    [backupKey]
  );

  const clearLocalBackup = useCallback(() => {
    if (!backupKey) return;
    try {
      localStorage.removeItem(backupKey);
      setHasLocalRecovery(false);
    } catch {
      // Ignore
    }
  }, [backupKey]);

  const recoverLocalDraft = useCallback(() => {
    if (!backupKey) return;
    try {
      const raw = localStorage.getItem(backupKey);
      if (!raw) return;
      const parsed = sanitizeSiteContent(JSON.parse(raw));
      setHistory([parsed]);
      setHistoryIndex(0);
      setHasLocalRecovery(false);
    } catch {
      setHasLocalRecovery(false);
    }
  }, [backupKey]);

  const dismissLocalRecovery = useCallback(() => {
    clearLocalBackup();
  }, [clearLocalBackup]);

  const updateDraft = useCallback(
    (updater: (prev: SiteContent) => SiteContent) => {
      setHistory((prevHist) => {
        const current = prevHist[historyIndex] ?? draftContent;
        const nextRaw = updater(structuredClone(current));
        const next = sanitizeSiteContent(nextRaw);
        if (JSON.stringify(next) === JSON.stringify(current)) return prevHist;
        const truncated = prevHist.slice(0, historyIndex + 1);
        const appended = [...truncated, next].slice(-MAX_HISTORY);
        setHistoryIndex(appended.length - 1);
        persistLocalBackup(next);
        return appended;
      });
    },
    [draftContent, historyIndex, persistLocalBackup]
  );

  const replaceDraft = useCallback(
    (nextRaw: SiteContent) => {
      const next = sanitizeSiteContent(nextRaw);
      setHistory([next]);
      setHistoryIndex(0);
      clearLocalBackup();
    },
    [clearLocalBackup]
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const undo = useCallback(() => {
    setHistoryIndex((i) => Math.max(0, i - 1));
  }, []);

  const redo = useCallback(() => {
    setHistoryIndex((i) => Math.min(history.length - 1, i + 1));
  }, [history.length]);

  const updateElementStyle = useCallback(
    (elementId: string, targetDevice: DeviceMode, patch: Partial<StyleValues>) => {
      updateDraft((prev) => {
        const next = { ...prev, styles: { ...prev.styles } };
        const existingCfg = next.styles[elementId] ? { ...next.styles[elementId] } : {};
        const key = targetDevice === 'desktop' ? 'base' : targetDevice;
        const currentBucket = { ...(existingCfg[key] || {}) } as Record<string, unknown>;
        for (const [k, v] of Object.entries(patch)) {
          if (v === undefined || v === '') {
            delete currentBucket[k];
          } else {
            currentBucket[k] = v;
          }
        }
        if (Object.keys(currentBucket).length === 0) {
          delete existingCfg[key];
        } else {
          existingCfg[key] = currentBucket as StyleValues;
        }
        if (Object.keys(existingCfg).length === 0) {
          delete next.styles[elementId];
        } else {
          next.styles[elementId] = existingCfg;
        }
        return next;
      });
    },
    [updateDraft]
  );

  const resetElementStyle = useCallback(
    (elementId: string, targetDevice?: DeviceMode) => {
      updateDraft((prev) => {
        const next = { ...prev, styles: { ...prev.styles } };
        if (!targetDevice) {
          delete next.styles[elementId];
        } else {
          const existingCfg = next.styles[elementId] ? { ...next.styles[elementId] } : {};
          const key = targetDevice === 'desktop' ? 'base' : targetDevice;
          delete existingCfg[key];
          if (Object.keys(existingCfg).length === 0) {
            delete next.styles[elementId];
          } else {
            next.styles[elementId] = existingCfg;
          }
        }
        return next;
      });
    },
    [updateDraft]
  );

  const addBlockToSection = useCallback(
    (sectionId: string, blockType: BlockType, index?: number) => {
      const newBlock = createDefaultBlock(blockType);
      updateDraft((prev) => {
        const isCustom = prev.customSections.some((s) => s.id === sectionId);
        if (isCustom) {
          return {
            ...prev,
            customSections: prev.customSections.map((sec) => {
              if (sec.id !== sectionId) return sec;
              const blocks = [...sec.blocks];
              const insertAt = typeof index === 'number' ? Math.min(index, blocks.length) : blocks.length;
              blocks.splice(insertAt, 0, newBlock);
              return { ...sec, blocks };
            }),
          };
        }
        const existingBlocks = [...(prev.sectionBlocks[sectionId] || [])];
        const insertAt =
          typeof index === 'number' ? Math.min(index, existingBlocks.length) : existingBlocks.length;
        existingBlocks.splice(insertAt, 0, newBlock);
        return {
          ...prev,
          sectionBlocks: {
            ...prev.sectionBlocks,
            [sectionId]: existingBlocks,
          },
        };
      });
      setSelected({
        elementId: `block.${newBlock.id}`,
        kind: 'block',
        label: `Bloco (${blockType})`,
        sectionId,
        itemId: newBlock.id,
        binding: { type: 'block', sectionId, blockId: newBlock.id },
      });
    },
    [updateDraft]
  );

  const duplicateBlock = useCallback(
    (sectionId: string, blockId: string) => {
      updateDraft((prev) => {
        const dup = (blocks: EditorBlock[]) => {
          const idx = blocks.findIndex((b) => b.id === blockId);
          if (idx === -1) return blocks;
          const copy: EditorBlock = {
            ...structuredClone(blocks[idx]),
            id: createNewId('blk'),
          };
          const res = [...blocks];
          res.splice(idx + 1, 0, copy);
          return res;
        };
        if (prev.customSections.some((s) => s.id === sectionId)) {
          return {
            ...prev,
            customSections: prev.customSections.map((s) =>
              s.id === sectionId ? { ...s, blocks: dup(s.blocks) } : s
            ),
          };
        }
        return {
          ...prev,
          sectionBlocks: {
            ...prev.sectionBlocks,
            [sectionId]: dup(prev.sectionBlocks[sectionId] || []),
          },
        };
      });
    },
    [updateDraft]
  );

  const deleteBlock = useCallback(
    (sectionId: string, blockId: string) => {
      updateDraft((prev) => {
        if (prev.customSections.some((s) => s.id === sectionId)) {
          return {
            ...prev,
            customSections: prev.customSections.map((s) =>
              s.id === sectionId
                ? { ...s, blocks: s.blocks.filter((b) => b.id !== blockId) }
                : s
            ),
          };
        }
        const filtered = (prev.sectionBlocks[sectionId] || []).filter((b) => b.id !== blockId);
        const nextSectionBlocks = { ...prev.sectionBlocks };
        if (filtered.length === 0) {
          delete nextSectionBlocks[sectionId];
        } else {
          nextSectionBlocks[sectionId] = filtered;
        }
        return { ...prev, sectionBlocks: nextSectionBlocks };
      });
      setSelected((cur) => (cur?.itemId === blockId ? null : cur));
    },
    [updateDraft]
  );

  const moveBlock = useCallback(
    (fromSectionId: string, blockId: string, toSectionId: string, toIndex: number) => {
      updateDraft((prev) => {
        const getList = (secId: string): EditorBlock[] => {
          const custom = prev.customSections.find((s) => s.id === secId);
          if (custom) return [...custom.blocks];
          return [...(prev.sectionBlocks[secId] || [])];
        };
        const sourceList = getList(fromSectionId);
        const fromIdx = sourceList.findIndex((b) => b.id === blockId);
        if (fromIdx === -1) return prev;
        const [moved] = sourceList.splice(fromIdx, 1);

        if (fromSectionId === toSectionId) {
          const adjustedIdx = fromIdx < toIndex ? Math.max(0, toIndex - 1) : toIndex;
          sourceList.splice(Math.min(adjustedIdx, sourceList.length), 0, moved);
          if (prev.customSections.some((s) => s.id === fromSectionId)) {
            return {
              ...prev,
              customSections: prev.customSections.map((s) =>
                s.id === fromSectionId ? { ...s, blocks: sourceList } : s
              ),
            };
          }
          return {
            ...prev,
            sectionBlocks: { ...prev.sectionBlocks, [fromSectionId]: sourceList },
          };
        }

        const destList = getList(toSectionId);
        destList.splice(Math.min(toIndex, destList.length), 0, moved);

        let nextCustom = prev.customSections;
        const nextSectionBlocks = { ...prev.sectionBlocks };

        if (nextCustom.some((s) => s.id === fromSectionId)) {
          nextCustom = nextCustom.map((s) =>
            s.id === fromSectionId ? { ...s, blocks: sourceList } : s
          );
        } else if (sourceList.length === 0) {
          delete nextSectionBlocks[fromSectionId];
        } else {
          nextSectionBlocks[fromSectionId] = sourceList;
        }

        if (nextCustom.some((s) => s.id === toSectionId)) {
          nextCustom = nextCustom.map((s) =>
            s.id === toSectionId ? { ...s, blocks: destList } : s
          );
        } else {
          nextSectionBlocks[toSectionId] = destList;
        }

        return {
          ...prev,
          customSections: nextCustom,
          sectionBlocks: nextSectionBlocks,
        };
      });
    },
    [updateDraft]
  );

  const addCustomSection = useCallback(
    (atIndex?: number) => {
      const newSec = createDefaultCustomSection(draft.customSections.length + 1);
      updateDraft((prev) => {
        const order = [...prev.sectionOrder];
        const idx = typeof atIndex === 'number' ? Math.min(atIndex, order.length) : order.length;
        order.splice(idx, 0, newSec.id);
        return {
          ...prev,
          customSections: [...prev.customSections, newSec],
          sectionOrder: order,
        };
      });
      setSelected({
        elementId: `section.${newSec.id}`,
        kind: 'section',
        label: newSec.name,
        sectionId: newSec.id,
        binding: { type: 'customSection', sectionId: newSec.id },
      });
    },
    [draft.customSections.length, updateDraft]
  );

  const duplicateCustomSection = useCallback(
    (sectionId: string) => {
      updateDraft((prev) => {
        const original = prev.customSections.find((s) => s.id === sectionId);
        if (!original) return prev;
        const copyId = createNewId('sec');
        const copy = {
          ...structuredClone(original),
          id: copyId,
          name: `${original.name} (Cópia)`,
          blocks: original.blocks.map((b) => ({ ...b, id: createNewId('blk') })),
        };
        const order = [...prev.sectionOrder];
        const idx = order.indexOf(sectionId);
        order.splice(idx === -1 ? order.length : idx + 1, 0, copyId);
        return {
          ...prev,
          customSections: [...prev.customSections, copy],
          sectionOrder: order,
        };
      });
    },
    [updateDraft]
  );

  const deleteCustomSection = useCallback(
    (sectionId: string) => {
      updateDraft((prev) => ({
        ...prev,
        customSections: prev.customSections.filter((s) => s.id !== sectionId),
        sectionOrder: prev.sectionOrder.filter((id) => id !== sectionId),
      }));
      setSelected((cur) => (cur?.sectionId === sectionId ? null : cur));
    },
    [updateDraft]
  );

  const moveSection = useCallback(
    (sectionId: string, target: 'up' | 'down' | number) => {
      updateDraft((prev) => {
        const order = [...prev.sectionOrder];
        const idx = order.indexOf(sectionId);
        if (idx === -1) return prev;
        let destIdx = idx;
        if (target === 'up') destIdx = Math.max(0, idx - 1);
        else if (target === 'down') destIdx = Math.min(order.length - 1, idx + 1);
        else destIdx = Math.max(0, Math.min(order.length - 1, target));
        if (destIdx === idx) return prev;
        const [moved] = order.splice(idx, 1);
        order.splice(destIdx, 0, moved);
        return { ...prev, sectionOrder: order };
      });
    },
    [updateDraft]
  );

  const toggleSectionVisibility = useCallback(
    (sectionId: string) => {
      updateDraft((prev) => {
        if ((CORE_SECTION_IDS as readonly string[]).includes(sectionId)) {
          if (sectionId === 'hero') return prev; // Hero is essential
          const key = sectionId as Exclude<CoreSectionId, 'hero'>;
          return {
            ...prev,
            [key]: { ...prev[key], visible: !prev[key].visible },
          };
        }
        return {
          ...prev,
          customSections: prev.customSections.map((s) =>
            s.id === sectionId ? { ...s, visible: !s.visible } : s
          ),
        };
      });
    },
    [updateDraft]
  );

  const moveListItem = useCallback(
    (
      listType: 'escola' | 'formacoes' | 'projetos' | 'espetaculo' | 'bastidores',
      itemId: string,
      targetIndexOrDir: 'up' | 'down' | number
    ) => {
      updateDraft((prev) => {
        const reorder = <T extends { id: string }>(arr: T[]): T[] => {
          const idx = arr.findIndex((i) => i.id === itemId);
          if (idx === -1) return arr;
          let dest = idx;
          if (targetIndexOrDir === 'up') dest = Math.max(0, idx - 1);
          else if (targetIndexOrDir === 'down') dest = Math.min(arr.length - 1, idx + 1);
          else dest = Math.max(0, Math.min(arr.length - 1, targetIndexOrDir));
          if (dest === idx) return arr;
          const copy = [...arr];
          const [moved] = copy.splice(idx, 1);
          copy.splice(dest, 0, moved);
          return copy;
        };

        switch (listType) {
          case 'escola':
            return { ...prev, escola: { ...prev.escola, cards: reorder(prev.escola.cards) } };
          case 'formacoes':
            return {
              ...prev,
              formacoes: { ...prev.formacoes, items: reorder(prev.formacoes.items) },
            };
          case 'projetos':
            return {
              ...prev,
              projetos: { ...prev.projetos, items: reorder(prev.projetos.items) },
            };
          case 'espetaculo':
            return {
              ...prev,
              espetaculo: { ...prev.espetaculo, images: reorder(prev.espetaculo.images) },
            };
          case 'bastidores':
            return {
              ...prev,
              bastidores: { ...prev.bastidores, images: reorder(prev.bastidores.images) },
            };
        }
      });
    },
    [updateDraft]
  );

  const activeContent = isEditorRoute && isAdmin ? draft : content;

  return (
    <VisualEditorContext.Provider
      value={{
        isEditorRoute,
        isEditMode,
        isPreviewMode,
        setPreviewMode,
        device,
        setDevice,
        activeContent,
        draft,
        isDirtyDraft,
        hasUnpublishedChanges,
        selected,
        selectElement: setSelected,
        dragPayload,
        setDragPayload,
        canUndo,
        canRedo,
        undo,
        redo,
        updateDraft,
        replaceDraft,
        updateElementStyle,
        resetElementStyle,
        addBlockToSection,
        duplicateBlock,
        deleteBlock,
        moveBlock,
        addCustomSection,
        duplicateCustomSection,
        deleteCustomSection,
        moveSection,
        toggleSectionVisibility,
        moveListItem,
        hasLocalRecovery,
        recoverLocalDraft,
        dismissLocalRecovery,
        clearLocalBackup,
      }}
    >
      {children}
    </VisualEditorContext.Provider>
  );
}

export function useVisualEditor() {
  const ctx = useContext(VisualEditorContext);
  if (!ctx) {
    throw new Error('useVisualEditor must be used inside VisualEditorProvider');
  }
  return ctx;
}
