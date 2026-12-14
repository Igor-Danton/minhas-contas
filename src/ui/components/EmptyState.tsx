import type { ComponentChildren } from 'preact';
import { Icon } from './Icon';
import type { IconName } from './icons';

interface Props {
  icon: IconName;
  /** An invitation in the first person of the action ("Anote seu primeiro gasto"), not a lack. */
  title: string;
  children?: ComponentChildren;
  /** The buttons that answer the invitation. */
  actions?: ComponentChildren;
}

/** An empty page of the notebook: says what goes here and offers the first step. */
export function EmptyState({ icon, title, children, actions }: Props) {
  return (
    <section class="empty-state" aria-label={title}>
      <span class="empty-state-icon">
        <Icon name={icon} />
      </span>
      <h2>{title}</h2>
      {children}
      {actions && <div class="empty-state-actions">{actions}</div>}
    </section>
  );
}
