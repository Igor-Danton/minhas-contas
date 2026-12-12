import { toast } from '../../state/store';

export function Toast() {
  const current = toast.value;
  return (
    <div aria-live="polite" role="status">
      {current && (
        <div class="toast">
          <p>{current.message}</p>
          {current.undo && (
            <button
              type="button"
              class="btn"
              onClick={() => {
                const undo = current.undo;
                toast.value = null;
                undo?.();
              }}
            >
              Desfazer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
