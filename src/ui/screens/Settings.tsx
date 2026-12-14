import { useState } from 'preact/hooks';
import type { FontSize, Theme } from '../../domain/types';
import { hashPin, isValidPin, newSalt } from '../../platform/pin';
import { canSpeak, speak } from '../../platform/speech';
import { setFeature, settings, showToast, updateSettings } from '../../state/store';
import { Choices } from '../components/Choices';
import { ScreenHead } from '../components/ScreenHead';
import { Toggle } from '../components/Toggle';
import { navigate } from '../router';
import { confirmAction } from '../sheets/state';

export function SettingsScreen() {
  const s = settings.value;
  const [pin, setPin] = useState('');
  const [pinAgain, setPinAgain] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const savePin = async () => {
    if (!isValidPin(pin)) return setPinError('A senha precisa ter 4 números, por exemplo 2580.');
    if (pin !== pinAgain) return setPinError('As duas senhas estão diferentes. Digite de novo.');
    const salt = newSalt();
    updateSettings({ pinSalt: salt, pinHash: await hashPin(pin, salt) });
    setPin('');
    setPinAgain('');
    setPinError(null);
    showToast('Senha criada. Ela vai ser pedida ao abrir o app.');
  };

  return (
    <main class="screen">
      <ScreenHead title="Ajustes" back="/mais" />
      <Choices<FontSize>
        id="font-size"
        label="Tamanho da letra"
        value={s.fontSize}
        onChange={(fontSize) => updateSettings({ fontSize })}
        options={[
          { value: 'normal', label: 'Normal' },
          { value: 'large', label: 'Grande' },
          { value: 'xlarge', label: 'Muito grande' },
        ]}
      />
      <Choices<Theme>
        id="theme"
        label="Cores da tela"
        value={s.theme}
        onChange={(theme) => updateSettings({ theme })}
        options={[
          { value: 'light', label: 'Claro', icon: 'sun' },
          { value: 'dark', label: 'Escuro', icon: 'moon' },
          { value: 'system', label: 'Igual ao celular', icon: 'phone' },
        ]}
      />
      <Toggle
        label="Alto contraste"
        hint="Preto e branco, com bordas mais fortes."
        checked={s.highContrast}
        onChange={(highContrast) => updateSettings({ highContrast })}
      />
      <Toggle
        label="Esconder valores"
        hint="Mostra R$ ••••• no lugar dos números."
        checked={s.hideValues}
        onChange={(hideValues) => updateSettings({ hideValues })}
      />
      {canSpeak() && (
        <Toggle
          label="Ler avisos em voz alta"
          hint="Aparece um botão Ouvir em cada aviso."
          checked={s.speech}
          onChange={(speech) => {
            updateSettings({ speech });
            if (speech) speak('Pronto. Agora os avisos podem ser lidos em voz alta.');
          }}
        />
      )}
      <button type="button" class="btn btn-block" onClick={() => navigate('/mais/limites')}>
        Limites por categoria
      </button>

      <section class="stack" aria-labelledby="extras-title">
        <h2 id="extras-title">Recursos extras</h2>
        <Toggle
          label="Dívidas e prestações"
          hint="Mostra parcelas, consignado e quanto da aposentadoria elas ocupam."
          checked={s.features.debts}
          onChange={(on) => setFeature('debts', on)}
        />
        <Toggle
          label="Relatórios"
          hint="Mostra para onde foi o dinheiro em cada mês."
          checked={s.features.reports}
          onChange={(on) => setFeature('reports', on)}
        />
        <Toggle
          label="Metas"
          hint="Ajuda a guardar dinheiro para uma reserva ou um objetivo."
          checked={s.features.goals}
          onChange={(on) => setFeature('goals', on)}
        />
      </section>

      <section class="card stack" aria-labelledby="pin-title">
        <h2 id="pin-title">Senha para abrir o app</h2>
        <p class="muted">
          Uma senha de 4 números para ninguém abrir o app sem você. É uma proteção simples: não
          substitui a senha do celular.
        </p>
        {s.pinHash ? (
          <button
            type="button"
            class="btn btn-danger"
            onClick={() =>
              confirmAction({
                title: 'Tirar a senha?',
                message: 'O app vai abrir direto, sem pedir a senha.',
                confirmLabel: 'Sim, tirar a senha',
                onConfirm: () => {
                  updateSettings({ pinHash: undefined, pinSalt: undefined });
                  showToast('Senha removida.');
                },
              })
            }
          >
            Tirar a senha
          </button>
        ) : (
          <>
            <div class="field">
              <label for="pin-1">Nova senha (4 números)</label>
              <input
                id="pin-1"
                class="input num"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                value={pin}
                onInput={(e) =>
                  setPin((e.currentTarget as HTMLInputElement).value.replace(/\D/g, ''))
                }
              />
            </div>
            <div class="field">
              <label for="pin-2">Repita a senha</label>
              <input
                id="pin-2"
                class="input num"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                value={pinAgain}
                onInput={(e) =>
                  setPinAgain((e.currentTarget as HTMLInputElement).value.replace(/\D/g, ''))
                }
              />
            </div>
            {pinError && (
              <p class="error" role="alert">
                {pinError}
              </p>
            )}
            <button type="button" class="btn btn-primary" onClick={savePin}>
              Criar senha
            </button>
          </>
        )}
      </section>
    </main>
  );
}
