'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

// Mobile: a horizontal swipe strip (scroll-snap) laid out in `rows` rows, with dots and a
// "swipe" hint so people know there is more to the right. Desktop (lg+): a normal aligned grid.
export default function SwipeGrid({
  children, rowsClass, colsClass, label,
}: { children: ReactNode; rowsClass: string; colsClass: string; label: string }) {
  const items = Children.toArray(children);
  const rows = rowsClass.includes('grid-rows-3') ? 3 : rowsClass.includes('grid-rows-2') ? 2 : 1;
  const pages = Math.max(1, Math.ceil(items.length / rows));
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      const ratio = max > 0 ? el.scrollLeft / max : 0;
      setActive(Math.round(ratio * (pages - 1)));
      setAtEnd(max - el.scrollLeft < 8);
    };
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [pages, items.length]);

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pages > 1 ? (max * i) / (pages - 1) : 0, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="relative">
        <div
          ref={ref}
          role="region"
          aria-label={label}
          tabIndex={0}
          className={`grid grid-flow-col auto-cols-[84%] sm:auto-cols-[46%] gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-6 px-6 scroll-px-6 no-scrollbar
            lg:mx-0 lg:px-0 lg:grid-flow-row lg:auto-cols-auto lg:overflow-visible lg:pb-0 ${rowsClass} ${colsClass}`}
        >
          {items.map((child, i) => (
            <div key={i} className="snap-start flex min-w-0">{child}</div>
          ))}
        </div>
        {/* soft edge so the next column visibly peeks in */}
        <div aria-hidden className={`lg:hidden pointer-events-none absolute right-0 top-0 bottom-2 w-10 bg-gradient-to-l from-obsidian to-transparent transition-opacity ${atEnd ? 'opacity-0' : 'opacity-100'}`} />
      </div>
      {pages > 1 && (
        <div className="lg:hidden mt-3 flex items-center justify-center gap-3">
          <div className="flex gap-1.5">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} type="button" onClick={() => go(i)} aria-label={`Go to page ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-accent' : 'w-1.5 bg-hairline-strong'}`} />
            ))}
          </div>
          <span className={`flex items-center text-[11px] text-fg-faint transition-opacity ${active === 0 ? 'opacity-100' : 'opacity-0'}`}>
            Swipe for more <ChevronRight size={12} />
          </span>
        </div>
      )}
    </div>
  );
}
