'use client';

import React, { useEffect, useState } from 'react';

interface TooltipState {
  text: string;
  x: number;
  y: number;
  placement: 'top' | 'bottom';
}

export const GlobalHoverTooltip: React.FC = () => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointerQuery.matches) return;

    let currentTarget: HTMLElement | null = null;
    let savedNativeTitle: string | null = null;

    const restoreNativeTitle = () => {
      if (currentTarget && savedNativeTitle !== null) {
        currentTarget.setAttribute('title', savedNativeTitle);
      }
      currentTarget = null;
      savedNativeTitle = null;
    };

    const resolveTooltipText = (el: HTMLElement): string | null => {
      const explicit = el.getAttribute('data-tooltip') || el.getAttribute('aria-label');
      if (explicit && explicit.trim()) return explicit.trim();

      const titleAttr = el.getAttribute('title');
      if (titleAttr && titleAttr.trim()) return titleAttr.trim();

      // Provide a clear fallback purpose description for interactive controls
      const tag = el.tagName.toLowerCase();
      const rawText = (el.innerText || '').replace(/\s+/g, ' ').trim();

      if (tag === 'a') {
        const href = el.getAttribute('href') || '';
        if (href.startsWith('tel:')) return `Call ${rawText || href.replace('tel:', '')}`;
        if (href.includes('wa.me') || href.includes('whatsapp')) return 'Chat or share directly on WhatsApp';
        if (href.startsWith('/services')) return rawText ? `Browse ${rawText}` : 'Explore all local services';
        if (href.startsWith('/categories')) return 'View all 24 local service categories';
        if (href.startsWith('/rewards')) return 'View your Monthly Loyalty Rewards progress';
        if (href.startsWith('/businesses')) return 'Explore verified local shops & hardware stores';
        if (href.startsWith('/properties')) return 'Browse zero-brokerage rentals, PGs & plots';
        if (href.startsWith('/dashboard')) return rawText ? `Open ${rawText}` : 'Open your account dashboard';
        if (href.startsWith('/settings')) return 'Open app preferences & account settings';
        if (href.startsWith('/support')) return 'Submit feedback or report an issue';
        if (href.startsWith('/auth')) return 'Sign in or register on A to Z Services';
        if (rawText) return `Open ${rawText}`;
      }

      if (tag === 'button') {
        if (rawText) return `Click to select or activate: ${rawText}`;
        return 'Click to perform this action';
      }

      if (tag === 'input' || tag === 'select' || tag === 'textarea') {
        const placeholder = el.getAttribute('placeholder');
        return placeholder ? `Enter or choose: ${placeholder}` : 'Fill in this field';
      }

      return null;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        '[data-tooltip], [title], button, a, input, select, textarea, [role="button"]'
      ) as HTMLElement | null;

      if (!interactive) {
        restoreNativeTitle();
        setTooltip(null);
        return;
      }

      if (interactive === currentTarget) return;

      restoreNativeTitle();
      const text = resolveTooltipText(interactive);
      if (!text) {
        setTooltip(null);
        return;
      }

      // Suppress browser's slow native title popup while showing styled instant tooltip
      if (interactive.hasAttribute('title')) {
        savedNativeTitle = interactive.getAttribute('title');
        interactive.removeAttribute('title');
      }
      currentTarget = interactive;

      const rect = interactive.getBoundingClientRect();
      const placeBottom = rect.top < 54;
      const centerX = Math.max(110, Math.min(window.innerWidth - 110, rect.left + rect.width / 2));

      setTooltip({
        text: text.length > 96 ? `${text.slice(0, 93)}...` : text,
        x: centerX,
        y: placeBottom ? rect.bottom + 8 : rect.top - 8,
        placement: placeBottom ? 'bottom' : 'top',
      });
    };

    const handleHide = () => {
      restoreNativeTitle();
      setTooltip(null);
    };

    document.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('scroll', handleHide, true);
    document.addEventListener('mouseleave', handleHide);

    return () => {
      restoreNativeTitle();
      document.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('scroll', handleHide, true);
      document.removeEventListener('mouseleave', handleHide);
    };
  }, []);

  if (!tooltip) return null;

  return (
    <div
      role="tooltip"
      style={{
        left: `${tooltip.x}px`,
        top: `${tooltip.y}px`,
        transform: tooltip.placement === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      }}
      className="fixed z-[9999] pointer-events-none px-3 py-1.5 rounded-xl bg-slate-900/95 text-white text-[11px] font-semibold tracking-wide shadow-xl border border-white/15 backdrop-blur-md max-w-[240px] text-center leading-snug animate-in fade-in duration-100"
    >
      {tooltip.text}
    </div>
  );
};
