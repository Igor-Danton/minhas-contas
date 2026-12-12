import type { ComponentChildren } from 'preact';
import { goBack } from '../router';
import { Icon } from './Icon';

interface Props {
  title: string;
  /** One sentence telling what the screen is for, in everyday words. */
  help?: ComponentChildren;
  back?: string;
}

export function ScreenHead({ title, help, back }: Props) {
  return (
    <header class="screen-head">
      {back && (
        <button type="button" class="back" onClick={() => goBack(back)}>
          <Icon name="arrowLeft" /> Voltar
        </button>
      )}
      <h1 tabIndex={-1} data-autofocus>
        {title}
      </h1>
      {help && <p>{help}</p>}
    </header>
  );
}
