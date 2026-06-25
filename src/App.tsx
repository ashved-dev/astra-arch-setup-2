import './App.css';

export default function App() {
  return (
    <div className="shell">
      <main className="app-shell" aria-label="Todo application shell">
        <h1>Todo App</h1>
        <p className="subtitle">A minimal, local, single-page workspace for task tracking.</p>
        <section className="panel" aria-label="Bootstrap state">
          <p>This project is ready for the todo implementation.</p>
          <label htmlFor="bootstrap-placeholder">
            <span>Quick note</span>
            <input id="bootstrap-placeholder" type="text" placeholder="Type a note while bootstrapping" />
          </label>
        </section>
      </main>
    </div>
  );
}
