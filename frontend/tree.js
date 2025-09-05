const API = 'http://localhost:3000';

const qs = new URLSearchParams(location.search);
const userId = qs.get('userId');
if (!userId) {
  alert('Missing userId in URL. Open this page like: tree.html?userId=YOUR_ID');
  throw new Error('no userId');
}

const rootBox = document.getElementById('rootBox');
const parentsBox = document.getElementById('parentsBox');
const siblingsBox = document.getElementById('siblingsBox');
const msg = document.getElementById('msg');

const nameEl = document.getElementById('name');
const ageEl = document.getElementById('age');
const genderEl = document.getElementById('gender');
const relationEl = document.getElementById('relation');
const addBtn = document.getElementById('addBtn');

let rootId = null;

function pill(p) {
  const text = [p.firstName, p.lastName].filter(Boolean).join(' ');
  return `<span class="pill" title="${JSON.stringify(p)}">${text || '(no name)'}${p.age ? ' • ' + p.age : ''}${p.gender ? ' • ' + p.gender : ''}</span>`;
}

async function bootstrap() {
  // get/create this user's Person root
  const res = await fetch(`${API}/people/bootstrap?userId=${encodeURIComponent(userId)}`);
  if (!res.ok) throw new Error('bootstrap failed');
  const data = await res.json();
  rootId = data.root._id;
}

async function loadTree() {
  const res = await fetch(`${API}/tree?rootId=${encodeURIComponent(rootId)}`);
  if (!res.ok) throw new Error('tree fetch failed');
  const tree = await res.json();

  rootBox.innerHTML = pill(tree.root);
  parentsBox.innerHTML = (tree.parents || []).map(pill).join('') || '<span class="muted">No parents yet</span>';
  siblingsBox.innerHTML = (tree.siblings || []).map(pill).join('') || '<span class="muted">No siblings yet</span>';
}

async function addRelation() {
  msg.textContent = '';
  const firstName = (nameEl.value || '').trim();
  const age = ageEl.value ? Number(ageEl.value) : undefined;
  const gender = genderEl.value || undefined;
  const relation = relationEl.value;

  if (!firstName) { msg.textContent = 'Please enter a name'; return; }
  addBtn.disabled = true;

  const body = {
    rootId,
    relation, // mother|father|sister|brother
    person: { firstName, age, gender },
    familyId: 'default',
  };

  try {
    const res = await fetch(`${API}/tree/add-relation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(err);
    }
    // response returns the updated tree – redraw
    await loadTree();
    // clear inputs for the next entry
    nameEl.value = ''; ageEl.value = ''; genderEl.value = '';
  } catch (e) {
    console.error(e);
    msg.textContent = 'Failed: ' + (e.message || e);
  } finally {
    addBtn.disabled = false;
  }
}

addBtn.addEventListener('click', addRelation);

// boot
bootstrap()
  .then(loadTree)
  .catch(err => {
    console.error(err);
    alert('Failed to load: ' + err.message);
  });
