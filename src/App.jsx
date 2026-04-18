import { useMemo, useState } from 'react';
import questionsData from './questions.json';
import './App.css';

const MODULE_SIZE = 10;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildModules() {
  const modules = [];
  for (let i = 0; i < questionsData.length; i += MODULE_SIZE) {
    const slice = questionsData.slice(i, i + MODULE_SIZE);
    modules.push(
      shuffle(slice).map(q => ({ ...q, options: shuffle(q.options) }))
    );
  }
  return modules;
}

function Module({ index, questions, answers, onSelect, submitted, onSubmit, score }) {
  return (
    <section className="module">
      <div className="module-head">
        <h2 className="module-title">Module {index + 1}</h2>
        {submitted ? (
          <span className="score">{score} / {questions.length}</span>
        ) : (
          <button className="btn primary sm" onClick={onSubmit}>Submit module</button>
        )}
      </div>

      <div className="list">
        {questions.map((q, qi) => {
          const picked = answers[qi];
          return (
            <article key={qi} className="card">
              <div className="qrow">
                <span className="qnum">{qi + 1}</span>
                <h3 className="qtext">{q.question}</h3>
              </div>
              <div className="options">
                {q.options.map((opt, oi) => {
                  const isPicked = picked === opt;
                  const isCorrect = opt === q.answer;
                  let cls = 'option';
                  if (submitted) {
                    if (isCorrect) cls += ' correct';
                    else if (isPicked) cls += ' wrong';
                  } else if (isPicked) {
                    cls += ' picked';
                  }
                  return (
                    <button
                      key={oi}
                      className={cls}
                      onClick={() => onSelect(qi, opt)}
                      disabled={submitted}
                    >
                      <span className="bullet">{String.fromCharCode(65 + oi)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {!submitted && (
        <button className="btn primary wide" onClick={onSubmit}>
          Submit Module {index + 1}
        </button>
      )}
    </section>
  );
}

export default function App() {
  const modules = useMemo(buildModules, []);

  const [answers, setAnswers] = useState(() => modules.map(() => ({})));
  const [submitted, setSubmitted] = useState(() => modules.map(() => false));

  const select = (mi, qi, opt) => {
    if (submitted[mi]) return;
    setAnswers(prev => {
      const next = [...prev];
      next[mi] = { ...next[mi], [qi]: opt };
      return next;
    });
  };

  const scoreFor = (mi) =>
    modules[mi].reduce((s, q, qi) => s + (answers[mi][qi] === q.answer ? 1 : 0), 0);

  const submitModule = (mi) => {
    setSubmitted(prev => {
      const next = [...prev];
      next[mi] = true;
      return next;
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: window.scrollY, behavior: 'instant' });
    }
  };

  const totalQuestions = questionsData.length;
  const submittedScore = submitted.reduce(
    (s, done, mi) => s + (done ? scoreFor(mi) : 0),
    0
  );
  const submittedCount = submitted.reduce(
    (s, done, mi) => s + (done ? modules[mi].length : 0),
    0
  );
  const allDone = submitted.every(Boolean);

  const reshuffle = () => window.location.reload();

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>HCI Practice</h1>
          <p className="meta">
            {modules.length} modules · {totalQuestions} questions · randomized
          </p>
        </div>
        <div className="actions">
          <span className="score">
            Total: {submittedScore} / {submittedCount || totalQuestions}
          </span>
          <button className="btn" onClick={reshuffle}>Reshuffle</button>
        </div>
      </header>

      <main>
        {modules.map((mod, mi) => (
          <Module
            key={mi}
            index={mi}
            questions={mod}
            answers={answers[mi]}
            submitted={submitted[mi]}
            score={submitted[mi] ? scoreFor(mi) : 0}
            onSelect={(qi, opt) => select(mi, qi, opt)}
            onSubmit={() => submitModule(mi)}
          />
        ))}
      </main>

      {allDone && (
        <footer className="final">
          <h2>Final score</h2>
          <p className="final-score">
            {submittedScore} <span>/ {totalQuestions}</span>
          </p>
          <button className="btn primary wide" onClick={reshuffle}>
            Reshuffle and start over
          </button>
        </footer>
      )}
    </div>
  );
}
