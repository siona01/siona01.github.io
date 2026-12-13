const key = 'crystalline-six-branches-v1';
const proof = 'answer-pair-v1';
const fields = [[], ['origin','instinct'], ['sense','body'], ['environment','place'],
  ['position','connection'], ['trace','confirmed'], ['place','scale']];
const valid = (id, answer) => fields[id].every(field => field === 'confirmed'
  ? answer?.confirmed === true : typeof answer?.[field] === 'string' && answer[field].trim());

export function readProgress() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}
  const answers = {}, verified = {}, completed = [];
  for (let id = 1; id <= 6; id++) {
    const answer = data.answers?.[id];
    if (!valid(id,answer)) continue;
    if (data.verified?.[id] !== proof && !(Array.isArray(data.completed) && data.completed.includes(id))) continue;
    answers[id] = answer;
    verified[id] = proof;
    completed.push(id);
  }
  return {answers,verified,completed};
}

export function saveAnswer(id,answer) {
  if (!valid(id,answer)) return false;
  const data = readProgress();
  data.answers[id] = answer;
  data.verified[id] = proof;
  data.completed = Object.keys(data.answers).map(Number);
  localStorage.setItem(key,JSON.stringify(data));
  if(data.completed.length===6) {
    const answers=data.answers;
    localStorage.setItem('crystalline-final-profile-v1',JSON.stringify({typeIndex:score(answers),answers,createdAt:Date.now()}));
  }
  return true;
}


export const score = answers => {
    const totals = Array(12).fill(0);
    const vote = (ids, value) => { for (const id of ids) totals[id - 1] += 1; };
    const includes = (value, word) => String(value || '').toUpperCase().includes(word);
    const a = answers[1] || {}, b = answers[2] || {}, c = answers[3] || {}, d = answers[4] || {}, e = answers[5] || {}, f = answers[6] || {};
    if (includes(a.origin,'MEMORY')) vote([1,12]); else if (includes(a.origin,'PERSON')) vote([5,9]); else if (includes(a.origin,'PLACE')) vote([4,6]); else if (includes(a.origin,'CHANGE')) vote([3,11]);
    if (includes(a.instinct,'OBSERVE')) vote([6,8]); else if (includes(a.instinct,'APPROACH')) vote([7,5]); else if (includes(a.instinct,'QUESTION')) vote([12,8]); else if (includes(a.instinct,'FOLLOW')) vote([11,9]);
    if (includes(b.sense,'SEE')) vote([8,2]); else if (includes(b.sense,'HEAR')) vote([5,1]); else if (includes(b.sense,'TOUCH')) vote([1,5]); else if (includes(b.sense,'MOVE')) vote([7,3]);
    if (includes(b.body,'MOVE') || includes(b.body,'FIND')) vote([3,8]);
    if (includes(c.environment,'HOME')) vote([4,1]); else if (includes(c.environment,'NATURE')) vote([8,3]); else if (includes(c.environment,'CULTURE')) vote([9,2]); else if (includes(c.environment,'CHANGE')) vote([3,11]);
    if (includes(c.place,'HOME')) vote([4,6]); else if (includes(c.place,'NATURE')) vote([8,3]); else if (includes(c.place,'CULTURE')) vote([9,2]); else if (includes(c.place,'CHANGE')) vote([3,11]);
    if (includes(d.position,'APPROACH')) vote([7,9]); else if (includes(d.position,'OBSERVE')) vote([6,12]); else if (includes(d.position,'CONNECT')) vote([9,5]); else if (includes(d.position,'WITHDRAW')) vote([6,2]);
    if (includes(d.connection,'FAMILY')) vote([5,10]); else if (includes(d.connection,'FRIEND')) vote([9,5]); else if (includes(d.connection,'COMMUNITY')) vote([9,4]); else if (includes(d.connection,'STRANGER')) vote([3,8]);
    if (includes(e.trace,'SOUND')) vote([7,8]); else if (includes(e.trace,'MEMORY')) vote([12,1]); else if (includes(e.trace,'RELATION')) vote([9,5]); else if (includes(e.trace,'TRACE')) vote([6,10]);
    if (includes(f.place,'INDIVIDUAL')) vote([6,10]); else if (includes(f.place,'CONNECTED')) vote([9,5]); else if (includes(f.place,'SYSTEM')) vote([12,2]); else if (includes(f.place,'UNKNOWN')) vote([11,3]);
    if (includes(f.scale,'PERSON')) vote([1,5]); else if (includes(f.scale,'CITY')) vote([4,9]); else if (includes(f.scale,'EARTH')) vote([8,3]); else if (includes(f.scale,'COSMOS')) vote([11,12]);
    return totals.indexOf(Math.max(...totals));
  };

