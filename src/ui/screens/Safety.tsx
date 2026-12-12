import { ScreenHead } from '../components/ScreenHead';

export function Safety() {
  return (
    <main class="screen">
      <ScreenHead
        title="Cuidado com golpes"
        back="/mais"
        help="Algumas regras simples que protegem seu dinheiro."
      />
      <section class="card prose">
        <h2>O banco nunca pede sua senha</h2>
        <p>
          Nem por telefone, nem por mensagem, nem por WhatsApp. Também não pede o código que chega
          por SMS. Se pedirem, é golpe.
        </p>
      </section>
      <section class="card prose">
        <h2>Desconfie de pressa</h2>
        <p>
          Golpistas dizem que é urgente: "faça o Pix agora", "sua conta vai ser bloqueada". Quem tem
          pressa demais quer que você não pense.
        </p>
      </section>
      <section class="card prose">
        <h2>"Filho com número novo"</h2>
        <p>
          Se alguém disser que é parente e trocou de número, ligue para o número antigo antes de
          mandar qualquer dinheiro.
        </p>
      </section>
      <section class="card prose">
        <h2>Na dúvida, desligue</h2>
        <ul>
          <li>Desligue a ligação ou feche a mensagem.</li>
          <li>Ligue você para o banco, no número que está atrás do cartão.</li>
          <li>Converse com alguém de confiança antes de pagar.</li>
        </ul>
      </section>
      <section class="card prose">
        <h2>Este app é seguro</h2>
        <p>
          O Minhas Contas nunca pede senha de banco nem número de cartão. Seus dados ficam só no seu
          celular.
        </p>
      </section>
    </main>
  );
}
