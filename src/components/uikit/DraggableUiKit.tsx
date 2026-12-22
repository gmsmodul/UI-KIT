import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  GripVertical,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  CheckSquare,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { UiDocPage, UiDocSection } from './UiDocBlock';
import { useApp } from '../../context/AppContext';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';

interface MakeRoomCardItem {
  id: string;
  code: string;
  title: string;
  category: string;
  accentBg: string;
  accentText: string;
  graphic: 'grid' | 'waves' | 'bars' | 'rings' | 'blocks' | 'prism';
}

const INITIAL_PHOTO_GRID: MakeRoomCardItem[] = [
  {
    id: 'mr-1',
    code: '01',
    title: 'Tipografi & Skala',
    category: 'Foundations',
    accentBg: 'bg-[#FEF1F5] dark:bg-[#ee2e65]/15',
    accentText: 'text-[#9D113C] dark:text-[#fbc2d4]',
    graphic: 'grid',
  },
  {
    id: 'mr-2',
    code: '02',
    title: 'Ritme Gerak Spring',
    category: 'Motion',
    accentBg: 'bg-[#EDE9FE] dark:bg-indigo-500/15',
    accentText: 'text-[#543DE2] dark:text-indigo-300',
    graphic: 'waves',
  },
  {
    id: 'mr-3',
    code: '03',
    title: 'Visualisasi Data',
    category: 'Charts',
    accentBg: 'bg-[#E6F9F0] dark:bg-emerald-500/15',
    accentText: 'text-[#146C43] dark:text-emerald-300',
    graphic: 'bars',
  },
  {
    id: 'mr-4',
    code: '04',
    title: 'Geometri Optikal',
    category: 'Visual UX',
    accentBg: 'bg-[#FFF5E6] dark:bg-amber-500/15',
    accentText: 'text-[#8C5811] dark:text-amber-300',
    graphic: 'rings',
  },
  {
    id: 'mr-5',
    code: '05',
    title: 'Kartu Modular',
    category: 'Layout',
    accentBg: 'bg-sky-50 dark:bg-sky-500/15',
    accentText: 'text-sky-800 dark:text-sky-300',
    graphic: 'blocks',
  },
  {
    id: 'mr-6',
    code: '06',
    title: 'Token Kontras Gelap',
    category: 'Theme',
    accentBg: 'bg-gray-100 dark:bg-[#232730]',
    accentText: 'text-gray-800 dark:text-gray-200',
    graphic: 'prism',
  },
];

interface MiniKanbanCard {
  id: string;
  code: string;
  title: string;
  tag: string;
  col: 'todo' | 'doing' | 'done';
  assignee: string;
  steps: string;
}

const INITIAL_MINI_CARDS: MiniKanbanCard[] = [
  { id: 'mk-1', code: 'DRG-01', title: 'Rancang grid photo make-room', tag: 'Grid', col: 'todo', assignee: 'Nadia P.', steps: '2/4' },
  { id: 'mk-2', code: 'DRG-02', title: 'Tambah rotasi tilt saat kartu diangkat', tag: 'Motion', col: 'doing', assignee: 'Raka P.', steps: '3/4' },
  { id: 'mk-3', code: 'DRG-03', title: 'Kalibrasi spring settle & audio tick', tag: 'Polish', col: 'doing', assignee: 'Dimas A.', steps: '1/3' },
  { id: 'mk-4', code: 'DRG-04', title: 'Uji sentuhan layar sentuh & tombol panah', tag: 'A11y', col: 'done', assignee: 'Sinta D.', steps: '3/3' },
];

const MINI_COLS: { id: MiniKanbanCard['col']; title: string; dot: string }[] = [
  { id: 'todo', title: 'Backlog', dot: 'bg-gray-500' },
  { id: 'doing', title: 'In Progress', dot: 'bg-[#ee2e65]' },
  { id: 'done', title: 'Done', dot: 'bg-emerald-600' },
];

function renderCardIllustration(graphic: MakeRoomCardItem['graphic']) {
  switch (graphic) {
    case 'grid':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <rect x="12" y="10" width="28" height="20" rx="5" fill="currentColor" fillOpacity="0.22" />
          <rect x="46" y="10" width="62" height="20" rx="5" fill="currentColor" fillOpacity="0.14" />
          <rect x="12" y="36" width="44" height="18" rx="5" fill="currentColor" fillOpacity="0.14" />
          <rect x="62" y="36" width="46" height="18" rx="5" fill="currentColor" fillOpacity="0.24" />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <path d="M8 42 C 28 16, 48 52, 70 24 T 112 30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
          <circle cx="70" cy="24" r="5" fill="currentColor" fillOpacity="0.45" />
        </svg>
      );
    case 'bars':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <rect x="20" y="32" width="14" height="22" rx="4" fill="currentColor" fillOpacity="0.2" />
          <rect x="42" y="20" width="14" height="34" rx="4" fill="currentColor" fillOpacity="0.32" />
          <rect x="64" y="12" width="14" height="42" rx="4" fill="currentColor" fillOpacity="0.48" />
          <rect x="86" y="24" width="14" height="30" rx="4" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'rings':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="32" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.35" />
          <circle cx="70" cy="32" r="18" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case 'blocks':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <rect x="18" y="14" width="38" height="36" rx="8" fill="currentColor" fillOpacity="0.18" />
          <rect x="64" y="14" width="38" height="16" rx="5" fill="currentColor" fillOpacity="0.3" />
          <rect x="64" y="34" width="38" height="16" rx="5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 120 64" className="w-full h-full" aria-hidden="true">
          <polygon points="60,10 92,50 28,50" fill="currentColor" fillOpacity="0.22" />
          <circle cx="60" cy="35" r="8" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
  }
}

export const DraggableUiKit: React.FC = () => {
  const { triggerToast } = useApp();

  // =========================================================
  // #4 MAKE ROOM (Photo / Module Card Grid)
  // =========================================================
  const [gridItems, setGridItems] = useState<MakeRoomCardItem[]>(INITIAL_PHOTO_GRID);
  const [activeGridDragId, setActiveGridDragId] = useState<string | null>(null);
  const [gridDragPos, setGridDragPos] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  const gridSlotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const gridItemsRef = useRef(gridItems);
  gridItemsRef.current = gridItems;
  const gridSnapshotRef = useRef<MakeRoomCardItem[] | null>(null);
  const gridDragSessionRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    width: number;
    height: number;
    started: boolean;
  } | null>(null);

  const handleStepGridItem = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= gridItems.length) return;
    playUiMotionSound('tick');
    setGridItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const session = gridDragSessionRef.current;
      if (!session) return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      if (!session.started) {
        if (Math.hypot(dx, dy) < 5) return;
        session.started = true;
        gridSnapshotRef.current = gridItemsRef.current;
        setActiveGridDragId(session.id);
        playUiMotionSound('tick');
      }

      setGridDragPos({
        left: session.originLeft + dx,
        top: session.originTop + dy,
        width: session.width,
        height: session.height,
      });

      // Make Room: find which grid slot the pointer currently overlaps
      const items = gridItemsRef.current;
      const fromIdx = items.findIndex((it) => it.id === session.id);
      if (fromIdx === -1) return;

      let targetIdx = -1;
      for (let i = 0; i < items.length; i++) {
        const el = gridSlotRefs.current[items[i].id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          targetIdx = i;
          break;
        }
      }

      if (targetIdx !== -1 && targetIdx !== fromIdx) {
        playUiMotionSound('tick');
        setGridItems((prev) => {
          const curIdx = prev.findIndex((it) => it.id === session.id);
          if (curIdx === -1 || curIdx === targetIdx) return prev;
          const next = [...prev];
          const [moved] = next.splice(curIdx, 1);
          next.splice(targetIdx, 0, moved);
          return next;
        });
      }
    };

    const finishDrag = () => {
      const session = gridDragSessionRef.current;
      if (!session) return;
      if (session.started) {
        playUiMotionSound('pop');
      }
      gridDragSessionRef.current = null;
      gridSnapshotRef.current = null;
      setActiveGridDragId(null);
      setGridDragPos(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && gridDragSessionRef.current?.started) {
        if (gridSnapshotRef.current) {
          setGridItems(gridSnapshotRef.current);
        }
        gridDragSessionRef.current = null;
        gridSnapshotRef.current = null;
        setActiveGridDragId(null);
        setGridDragPos(null);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const startGridPointerDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    const el = gridSlotRefs.current[id];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      e.preventDefault();
    }
    gridDragSessionRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      width: rect.width,
      height: rect.height,
      started: false,
    };
  };

  // =========================================================
  // #5 TILT & LIFT (Kanban Card Drag & Drop)
  // =========================================================
  const [miniCards, setMiniCards] = useState<MiniKanbanCard[]>(INITIAL_MINI_CARDS);
  const [activeMiniId, setActiveMiniId] = useState<string | null>(null);
  const [miniDragOverlay, setMiniDragOverlay] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    tilt: number;
  } | null>(null);

  const miniColRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const miniCardRefs = useRef<Record<string, HTMLElement | null>>({});
  const miniCardsRef = useRef(miniCards);
  miniCardsRef.current = miniCards;
  const miniSnapshotRef = useRef<{ cards: MiniKanbanCard[]; originCol: MiniKanbanCard['col'] } | null>(null);
  const miniDragSessionRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    lastX: number;
    originLeft: number;
    originTop: number;
    width: number;
    height: number;
    started: boolean;
  } | null>(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const session = miniDragSessionRef.current;
      if (!session) return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      if (!session.started) {
        if (Math.hypot(dx, dy) < 5) return;
        session.started = true;
        const found = miniCardsRef.current.find((c) => c.id === session.id);
        miniSnapshotRef.current = {
          cards: miniCardsRef.current,
          originCol: found?.col || 'todo',
        };
        setActiveMiniId(session.id);
        playUiMotionSound('tick');
      }

      const vx = e.clientX - session.lastX;
      session.lastX = e.clientX;
      const tilt = Math.max(-5.5, Math.min(4.5, -2.4 + vx * 0.25));

      setMiniDragOverlay({
        left: session.originLeft + dx,
        top: session.originTop + dy,
        width: session.width,
        height: session.height,
        tilt,
      });

      // Detect column + insertion index so neighboring cards Make Room cleanly
      let targetCol: MiniKanbanCard['col'] | null = null;
      for (const col of MINI_COLS) {
        const colEl = miniColRefs.current[col.id];
        if (!colEl) continue;
        const rect = colEl.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          targetCol = col.id;
          break;
        }
      }

      if (targetCol) {
        const colOthers = miniCardsRef.current.filter(
          (c) => c.col === targetCol && c.id !== session.id
        );
        let insertAt = colOthers.length;
        for (let i = 0; i < colOthers.length; i++) {
          const cardEl = miniCardRefs.current[colOthers[i].id];
          if (!cardEl) continue;
          const r = cardEl.getBoundingClientRect();
          if (e.clientY < r.top + r.height / 2) {
            insertAt = i;
            break;
          }
        }

        setMiniCards((prev) => {
          const dragged = prev.find((c) => c.id === session.id);
          if (!dragged) return prev;
          const currentColOrder = prev.filter((c) => c.col === targetCol);
          const currentIdxInCol = currentColOrder.findIndex((c) => c.id === session.id);
          if (dragged.col === targetCol && currentIdxInCol === insertAt) {
            return prev;
          }

          playUiMotionSound('tick');
          const withoutDragged = prev.filter((c) => c.id !== session.id);
          const updatedCard: MiniKanbanCard = { ...dragged, col: targetCol! };

          if (colOthers.length === 0) {
            return [...withoutDragged, updatedCard];
          }

          const targetGlobalAnchor =
            insertAt < colOthers.length
              ? withoutDragged.findIndex((c) => c.id === colOthers[insertAt].id)
              : withoutDragged.findIndex((c) => c.id === colOthers[colOthers.length - 1].id) + 1;

          const next = [...withoutDragged];
          next.splice(Math.max(0, targetGlobalAnchor), 0, updatedCard);
          return next;
        });
      }
    };

    const finishDrag = () => {
      const session = miniDragSessionRef.current;
      if (!session) return;
      if (session.started) {
        playUiMotionSound('pop');
        const finalCard = miniCardsRef.current.find((c) => c.id === session.id);
        if (
          finalCard &&
          miniSnapshotRef.current &&
          finalCard.col !== miniSnapshotRef.current.originCol
        ) {
          const colTitle = MINI_COLS.find((c) => c.id === finalCard.col)?.title || finalCard.col;
          triggerToast('Tilt & Lift', `${finalCard.code} dipindahkan ke ${colTitle}.`, 'info');
        }
      }
      miniDragSessionRef.current = null;
      miniSnapshotRef.current = null;
      setActiveMiniId(null);
      setMiniDragOverlay(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && miniDragSessionRef.current?.started) {
        if (miniSnapshotRef.current) {
          setMiniCards(miniSnapshotRef.current.cards);
        }
        miniDragSessionRef.current = null;
        miniSnapshotRef.current = null;
        setActiveMiniId(null);
        setMiniDragOverlay(null);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [triggerToast]);

  const startMiniPointerDown = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    const el = miniCardRefs.current[id];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      e.preventDefault();
    }
    miniDragSessionRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      originLeft: rect.left,
      originTop: rect.top,
      width: rect.width,
      height: rect.height,
      started: false,
    };
  };

  const stepMiniCard = (id: string, delta: -1 | 1) => {
    const card = miniCards.find((c) => c.id === id);
    if (!card) return;
    const idx = MINI_COLS.findIndex((c) => c.id === card.col);
    const nextCol = MINI_COLS[idx + delta]?.id;
    if (!nextCol) return;
    playUiMotionSound('pop');
    setMiniCards((prev) => prev.map((c) => (c.id === id ? { ...c, col: nextCol } : c)));
  };

  const activeGridCard = activeGridDragId
    ? gridItems.find((g) => g.id === activeGridDragId) || null
    : null;
  const activeMiniCard = activeMiniId
    ? miniCards.find((c) => c.id === activeMiniId) || null
    : null;

  return (
    <UiDocPage
      title="Draggable"
      description="Pola interaksi drag & drop modern berbasis No. 4 (Make Room pada Grid Kartu/Foto) dan No. 5 (Tilt & Lift pada Kartu Kanban) dengan spring layout physics dan kontrol aksesibel."
      subLinks={[
        { id: 'drg-make-room', label: '04 · Make Room (Photo / Card Grid)' },
        { id: 'drg-tilt-lift', label: '05 · Tilt & Lift (Kanban Card)' },
      ]}
    >
      {/* 1. #4 MAKE ROOM (PHOTO / CARD GRID) */}
      <UiDocSection
        id="drg-make-room"
        title="04 · Make Room (Photo & Card Grid Reorder)"
        description="Seret kartu ke posisi lain di grid: kartu tetangga otomatis bergeser memberi ruang (Make Room) dengan animasi spring layout sebelum kartu dilepaskan."
        classesHint="motion.div layout | Spring (stiffness: 460, damping: 34) | Pointer Drag"
        codeSnippet={`<motion.div
  layout
  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
  onPointerDown={(e) => startGridPointerDown(e, item.id)}
  className="rounded-xl border bg-white p-3 cursor-grab active:cursor-grabbing"
>
  {/* Neighboring cards smoothly slide out of the way to make room */}
</motion.div>`}
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('pop');
              setGridItems(INITIAL_PHOTO_GRID);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs inline-flex items-center gap-1.5`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Grid</span>
          </button>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#ee2e65]" />
              <span>Tahan &amp; seret kartu ke slot lain — elemen di sekitarnya langsung membuka ruang</span>
            </span>
            <span className="text-[11px] text-gray-500 tabular-nums">Esc untuk batal · ▲/▼ aksesibel</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 select-none">
            {gridItems.map((item, idx) => {
              const isGhostSlot = activeGridDragId === item.id;
              return (
                <motion.div
                  key={item.id}
                  layout
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  ref={(el) => {
                    gridSlotRefs.current[item.id] = el;
                  }}
                  onPointerDown={(e) => startGridPointerDown(e, item.id)}
                  className={`relative rounded-xl transition-colors duration-150 ${
                    isGhostSlot
                      ? 'border-2 border-dashed border-[#ee2e65] bg-[#FEF1F5]/60 dark:bg-[#ee2e65]/12 min-h-[144px] flex items-center justify-center'
                      : 'border border-gray-300 dark:border-white/[0.1] bg-white dark:bg-[#15181E] p-3 cursor-grab active:cursor-grabbing hover:border-gray-400 dark:hover:border-white/20 hover:shadow-xs'
                  }`}
                >
                  {isGhostSlot ? (
                    <div className="flex flex-col items-center gap-1 text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4] pointer-events-none">
                      <Sparkles className="w-4 h-4 text-[#ee2e65]" />
                      <span>Slot Terbuka · {item.code}</span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div
                        className={`h-16 rounded-lg ${item.accentBg} ${item.accentText} overflow-hidden flex items-center justify-center px-2`}
                      >
                        {renderCardIllustration(item.graphic)}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                            {item.code} · {item.category}
                          </div>
                          <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                            {item.title}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleStepGridItem(idx, -1)}
                            aria-label={`Geser ${item.title} mundur`}
                            className="w-6 h-6 rounded-md border border-gray-200 dark:border-white/[0.1] bg-gray-50 dark:bg-[#1B1E24] hover:bg-gray-100 dark:hover:bg-[#232730] disabled:opacity-35 flex items-center justify-center text-gray-600 dark:text-gray-300 cursor-pointer"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === gridItems.length - 1}
                            onClick={() => handleStepGridItem(idx, 1)}
                            aria-label={`Geser ${item.title} maju`}
                            className="w-6 h-6 rounded-md border border-gray-200 dark:border-white/[0.1] bg-gray-50 dark:bg-[#1B1E24] hover:bg-gray-100 dark:hover:bg-[#232730] disabled:opacity-35 flex items-center justify-center text-gray-600 dark:text-gray-300 cursor-pointer"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <span
                            data-drag-handle="true"
                            className="w-6 h-6 rounded-md flex items-center justify-center text-gray-400 touch-none"
                            title="Seret kartu"
                          >
                            <GripVertical className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </UiDocSection>

      {/* 2. #5 TILT & LIFT (KANBAN CARD) */}
      <UiDocSection
        id="drg-tilt-lift"
        title="05 · Tilt & Lift (Kanban Card Drag & Drop)"
        description="Saat kartu Kanban diangkat, kartu melayang (scale 1.04 + shadow lembut) dan miring mengikuti arah gerak kursor (tilt), sementara kolom tujuan membuka ruang slot secara real-time."
        classesHint="scale: 1.04 + rotate(-2.4deg..4.5deg) + Make Room Columns"
        codeSnippet={`/* Floating dragged card with Lift + Velocity Tilt */
<article
  style={{
    transform: \`scale(1.04) rotate(\${tiltDeg}deg)\`,
    boxShadow: '0 22px 44px -12px rgba(15, 23, 42, 0.24)',
  }}
  className="rounded-xl border border-[#ee2e65] bg-white p-3"
/>`}
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('pop');
              setMiniCards(INITIAL_MINI_CARDS);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs inline-flex items-center gap-1.5`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Kanban</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 select-none">
          {MINI_COLS.map((col, colIdx) => {
            const colCards = miniCards.filter((c) => c.col === col.id);
            const hasDraggingInCol = activeMiniId
              ? colCards.some((c) => c.id === activeMiniId)
              : false;

            return (
              <div
                key={col.id}
                ref={(el) => {
                  miniColRefs.current[col.id] = el;
                }}
                className={`rounded-2xl border p-3 flex flex-col gap-2.5 min-h-[210px] transition-colors duration-200 ${
                  hasDraggingInCol
                    ? 'border-[#ee2e65] bg-[#FEF1F5]/45 dark:bg-[#ee2e65]/10'
                    : 'border-gray-300 dark:border-white/[0.1] bg-[#FAFBFD] dark:bg-[#181B21]'
                }`}
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-gray-200 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-gray-100">
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span>{col.title}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-gray-500 tabular-nums">
                    {colCards.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colCards.length === 0 ? (
                    <div className="h-24 rounded-xl border border-dashed border-gray-300 dark:border-white/[0.12] flex items-center justify-center text-[11px] text-gray-500">
                      Lepas kartu di sini
                    </div>
                  ) : (
                    colCards.map((card) => {
                      const isPlaceholder = activeMiniId === card.id;
                      return (
                        <motion.article
                          key={card.id}
                          layout
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          ref={(el) => {
                            miniCardRefs.current[card.id] = el;
                          }}
                          onPointerDown={(e) => startMiniPointerDown(e, card.id)}
                          className={`rounded-xl transition-colors duration-150 ${
                            isPlaceholder
                              ? 'border-2 border-dashed border-[#ee2e65] bg-[#FEF1F5]/70 dark:bg-[#ee2e65]/15 min-h-[86px] flex items-center justify-center'
                              : 'border border-gray-300 dark:border-white/[0.1] bg-white dark:bg-[#15181E] p-3 space-y-2 cursor-grab active:cursor-grabbing hover:border-gray-400 dark:hover:border-white/20 hover:shadow-xs'
                          }`}
                        >
                          {isPlaceholder ? (
                            <span className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4] pointer-events-none">
                              Drop slot · {card.code}
                            </span>
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400 tabular-nums">
                                  <span data-drag-handle="true" className="touch-none inline-flex">
                                    <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                                  </span>
                                  <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
                                    {card.code}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{card.tag}</span>
                                </div>
                                <span className="inline-flex items-center gap-1 text-gray-500 tabular-nums">
                                  <CheckSquare className="w-3 h-3" />
                                  {card.steps}
                                </span>
                              </div>

                              <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 leading-snug">
                                {card.title}
                              </div>

                              <div className="pt-1.5 border-t border-gray-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-gray-500">
                                <span>{card.assignee}</span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={colIdx === 0}
                                    onClick={() => stepMiniCard(card.id, -1)}
                                    aria-label={`Pindah ${card.code} ke kolom kiri`}
                                    className="w-5 h-5 rounded border border-gray-200 dark:border-white/[0.1] bg-white dark:bg-[#1B1E24] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                  >
                                    <ArrowLeft className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={colIdx === MINI_COLS.length - 1}
                                    onClick={() => stepMiniCard(card.id, 1)}
                                    aria-label={`Pindah ${card.code} ke kolom kanan`}
                                    className="w-5 h-5 rounded border border-gray-200 dark:border-white/[0.1] bg-white dark:bg-[#1B1E24] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                  >
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </motion.article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </UiDocSection>

      {/* Portal: Floating Lifted Grid Card (#4 Make Room) */}
      {typeof document !== 'undefined' &&
        activeGridCard &&
        gridDragPos &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              left: gridDragPos.left,
              top: gridDragPos.top,
              width: gridDragPos.width,
              height: gridDragPos.height,
              zIndex: 9999,
              pointerEvents: 'none',
              transform: 'scale(1.035)',
              transition: 'transform 140ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
            className="rounded-xl border-2 border-[#ee2e65] bg-white dark:bg-[#252A34] p-3 shadow-[0_20px_40px_-12px_rgba(15,23,42,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_54px_-12px_rgba(0,0,0,0.78)] space-y-2.5"
          >
            <div
              className={`h-16 rounded-lg ${activeGridCard.accentBg} ${activeGridCard.accentText} overflow-hidden flex items-center justify-center px-2`}
            >
              {renderCardIllustration(activeGridCard.graphic)}
            </div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                  {activeGridCard.code} · {activeGridCard.category}
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {activeGridCard.title}
                </div>
              </div>
              <GripVertical className="w-4 h-4 text-[#ee2e65] shrink-0" />
            </div>
          </div>,
          document.body
        )}

      {/* Portal: Floating Tilted & Lifted Kanban Card (#5 Tilt & Lift) */}
      {typeof document !== 'undefined' &&
        activeMiniCard &&
        miniDragOverlay &&
        createPortal(
          <article
            style={{
              position: 'fixed',
              left: miniDragOverlay.left,
              top: miniDragOverlay.top,
              width: miniDragOverlay.width,
              zIndex: 9999,
              pointerEvents: 'none',
              transform: `scale(1.04) rotate(${miniDragOverlay.tilt.toFixed(2)}deg)`,
              transition: 'transform 90ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
            className="rounded-xl border-2 border-[#ee2e65] bg-white dark:bg-[#252A34] p-3 space-y-2 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.26)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_58px_-12px_rgba(0,0,0,0.82)]"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400 tabular-nums">
                <GripVertical className="w-3.5 h-3.5 text-[#ee2e65]" />
                <span className="font-mono font-semibold text-gray-900 dark:text-white">
                  {activeMiniCard.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeMiniCard.tag}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-gray-500 tabular-nums">
                <CheckSquare className="w-3 h-3" />
                {activeMiniCard.steps}
              </span>
            </div>
            <div className="text-xs font-semibold text-gray-900 dark:text-white leading-snug">
              {activeMiniCard.title}
            </div>
            <div className="pt-1.5 border-t border-gray-100 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-gray-500">
              <span>{activeMiniCard.assignee}</span>
              <span className="text-[#ee2e65] font-semibold">Tilt &amp; Lift</span>
            </div>
          </article>,
          document.body
        )}
    </UiDocPage>
  );
};
