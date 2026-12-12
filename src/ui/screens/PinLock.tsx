import { useState } from 'preact/hooks';
import { checkPin } from '../../platform/pin';
import { settings, unlocked } from '../../state/store';
import { Icon } from '../components/Icon';

export function PinLock() {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState<string | null>(null);

  const press = async (d: string) => {
    const next = (digits + d).slice(0, 4);
    setDigits(next);
    setError(null);
    if (next.length < 4) return;
    const { pinHash, pinSalt } = settings.value;
    if (pinHash && pinSalt && (await checkPin(next, pinSalt, pinHash))) {
      unlocked.value = true;
    } else {
      setDigits('');
      setError('Senha errada. Tente de novo.');
    }
  };

  return (
    <main class="fullscreen">
      <h1>Digite sua senha</h1>
      <p class="muted">São 4 números.</p>
      <p class="pin-dots" aria-label={`${digits.length} de 4 números digitados`}>
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} data-on={i < digits.length} />
        ))}
      </p>
      {error && (
        <p class="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      <div class="pin-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" class="btn" onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <button type="button" class="btn pin-erase" onClick={() => setDigits(digits.slice(0, -1))}>
          <Icon name="backspace" /> Apagar
        </button>
        <button type="button" class="btn" onClick={() => press('0')}>
          0
        </button>
      </div>
      <p class="muted">
        Esqueceu a senha? Peça ajuda para quem cuida do app: dá para recuperar com a cópia de
        segurança.
      </p>
    </main>
  );
}
