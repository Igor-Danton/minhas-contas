import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Icon } from '../components/Icon';
import { closeSheet } from './state';

interface Props {
  title: string;
  children: ComponentChildren;
}

/** Bottom panel. A tap outside does not close it: nothing typed is lost by accident. */
export function Sheet({ title, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const autofocus = ref.current?.querySelector<HTMLElement>('[autofocus]');
    (autofocus ?? ref.current?.querySelector<HTMLElement>('h2'))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, []);

  return (
    <div class="sheet-backdrop">
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={ref}>
        <div class="sheet-head">
          <h2 id="sheet-title" tabIndex={-1}>
            {title}
          </h2>
          <button type="button" class="btn btn-ghost" onClick={closeSheet}>
            <Icon name="close" /> Fechar
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
