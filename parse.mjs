import { readFileSync, writeFileSync } from 'fs';

const raw = readFileSync('questions.txt', 'utf8');
const lines = raw.split('\n').map(l => l.replace(/\r$/, ''));

const questions = [];
let i = 0;

const isSkip = (l) => {
  if (l === '') return true;
  if (/^Score:\s*\d+/.test(l)) return true;
  if (l === 'Accepted Answers:') return true;
  if (l === 'Yes, the answer is correct.') return true;
  if (l === 'No, the answer is incorrect.') return true;
  if (/^\d+\s*point/.test(l)) return true;
  return false;
};

while (i < lines.length) {
  while (i < lines.length && isSkip(lines[i])) i++;
  if (i >= lines.length) break;

  const question = lines[i].trim();
  i++;

  const options = [];
  while (i < lines.length && options.length < 4) {
    const l = lines[i];
    if (isSkip(l)) { i++; continue; }
    if (l.startsWith(' ')) {
      options.push(l.trim());
      i++;
    } else {
      break;
    }
  }

  while (i < lines.length && lines[i] !== 'Accepted Answers:') i++;
  i++;
  while (i < lines.length && isSkip(lines[i])) i++;

  const answer = i < lines.length ? lines[i].trim() : '';
  i++;

  if (question && options.length === 4 && answer) {
    questions.push({ question, options, answer });
  }
}

console.log(`Parsed ${questions.length} questions.`);
const missingMatch = questions.filter(q => !q.options.includes(q.answer));
if (missingMatch.length) {
  console.log(`Warning: ${missingMatch.length} questions where answer not in options:`);
  missingMatch.forEach(q => console.log(' -', q.question, '|| ans:', q.answer));
}

writeFileSync('./src/questions.json', JSON.stringify(questions, null, 2));
console.log('Wrote ./src/questions.json');
