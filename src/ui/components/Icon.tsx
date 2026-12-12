import { ICONS, isIconName, type IconName } from './icons';

interface Props {
  name: IconName | string;
  /** Size in em, so icons follow the font-size setting. */
  size?: number;
  class?: string;
}

/** Decorative by design: every icon in the app sits next to a visible text label. */
export function Icon({ name, size = 1.4, class: className }: Props) {
  const paths = isIconName(name) ? ICONS[name] : ICONS.box;
  return (
    <svg
      class={['icon', className].filter(Boolean).join(' ')}
      width={`${size}em`}
      height={`${size}em`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
