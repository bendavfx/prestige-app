import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AgentAvatar } from './BrandAssets';

const STORAGE_KEY = 'pgf_live_chat_fab_pos';
const BUTTON_SIZE = 58;
const MARGIN = 12;

interface Pos {
  x: number;
  y: number;
}

function clampPos(pos: Pos): Pos {
  if (typeof window === 'undefined') return pos;
  const maxX = Math.max(MARGIN, window.innerWidth - BUTTON_SIZE - MARGIN);
  const maxY = Math.max(MARGIN, window.innerHeight - BUTTON_SIZE - MARGIN);
  return {
    x: Math.min(Math.max(MARGIN, pos.x), maxX),
    y: Math.min(Math.max(MARGIN, pos.y), maxY),
  };
}

function getInitialPos(): Pos {
  if (typeof window === 'undefined') return { x: 24, y: 24 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Pos;
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        return clampPos(parsed);
      }
    }
  } catch {
    // ignore invalid storage
  }
  return clampPos({
    x: window.innerWidth - BUTTON_SIZE - 18,
    y: window.innerHeight - BUTTON_SIZE - 88,
  });
}

export default function MovableLiveChatButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, unreadSupportCount, wsConnected, adminTyping } = useApp();
  const [pos, setPos] = useState<Pos>(getInitialPos);
  const [dragging, setDragging] = useState(false);

  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  useEffect(() => {
    const onResize = () => setPos((prev) => clampPos(prev));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragState.current.active) return;
      const dx = e.clientX - dragState.current.startX;
      const dy = e.clientY - dragState.current.startY;
      if (!dragState.current.moved && Math.hypot(dx, dy) > 6) {
        dragState.current.moved = true;
        setDragging(true);
      }
      if (dragState.current.moved) {
        setPos(
          clampPos({
            x: dragState.current.originX + dx,
            y: dragState.current.originY + dy,
          })
        );
      }
    };

    const handlePointerUp = () => {
      if (!dragState.current.active) return;
      const wasMoved = dragState.current.moved;
      dragState.current.active = false;
      dragState.current.moved = false;
      setDragging(false);
      if (wasMoved) {
        setPos((latest) => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(latest));
          } catch {
            // ignore
          }
          return latest;
        });
      } else {
        navigate('/support');
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [navigate]);

  // Hide on Support page itself and inside Admin console
  if (
    !user ||
    user.isAdmin ||
    location.pathname === '/support' ||
    location.pathname.startsWith('/admin')
  ) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Move or open Live Support Chat"
      title="Drag to move · Tap to open Live Support"
      onPointerDown={(e) => {
        e.preventDefault();
        dragState.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          originX: pos.x,
          originY: pos.y,
          moved: false,
        };
      }}
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        touchAction: 'none',
      }}
      className={`fixed z-[90] w-[58px] h-[58px] rounded-2xl bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] border border-blue-400/35 shadow-[0_14px_30px_-8px_rgba(15,23,42,0.55)] flex items-center justify-center select-none ${
        dragging ? 'cursor-grabbing scale-105 shadow-2xl' : 'cursor-grab hover:scale-105'
      } transition-transform`}
    >
      <AgentAvatar size={42} />
      {adminTyping ? (
        <span
          className="absolute -top-1.5 -right-1.5 px-1.5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center gap-0.5 border-2 border-white dark:border-slate-900 shadow-sm"
          title="Agent is typing..."
        >
          <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1 h-1 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1 h-1 rounded-full bg-white animate-bounce" />
        </span>
      ) : unreadSupportCount > 0 ? (
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
          {unreadSupportCount > 9 ? '9+' : unreadSupportCount}
        </span>
      ) : wsConnected ? (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white dark:border-slate-900 shadow-xs"
          title="Live Support Connected"
        />
      ) : null}
    </button>
  );
}
