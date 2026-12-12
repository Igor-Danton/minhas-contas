import { Sheet } from './Sheet';
import { closeSheet, type SheetState } from './state';

export function ConfirmSheet({ state }: { state: Extract<SheetState, { kind: 'confirm' }> }) {
  return (
    <Sheet title={state.title}>
      <p>{state.message}</p>
      <div class="row-actions">
        <button type="button" class="btn" onClick={closeSheet} autoFocus>
          Não, voltar
        </button>
        <button
          type="button"
          class={`btn btn-primary ${state.danger ? 'btn-danger' : ''}`}
          onClick={() => {
            closeSheet();
            state.onConfirm();
          }}
        >
          {state.confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}
