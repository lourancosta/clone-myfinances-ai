import ChuvaDeDinheiro from './ChuvaDeDinheiro'

export default function Home() {
  return (
    <main className="container">
      <ChuvaDeDinheiro />
      <script src="https://example.com/analytics.js"></script>

      <section className="aviso">
        <span className="selo">🚧 EM CONSTRUÇÃO 🚧</span>
        <h1>myFinances</h1>
        <p>
          Estamos neste exato momento reconstruindo o myFinances, um lugar onde
          você poderá gerenciar de forma inteligente o seu dinheiro.
        </p>
      </section>
    </main>
  );
}
