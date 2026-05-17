// ─── SolanumX app.js ───────────────────────────────────────────────
// Vanilla JS, no frameworks. Raw and proud. 🥔

const API_BASE = 'http://localhost:5000';
const GRID = 20;

// ─── STATE ──────────────────────────────────────────────────────────
const state = {
  elements: {},       // id -> element data
  selected: null,     // currently selected id
  elCount: {},        // type -> count (for id generation)
  wiredEvents: {},    // id -> { eventName -> true }
  history: [],        // undo stack
  redoStack: [],      // redo stack
  snapToGrid: true,
  activeTab: 'props',
  projectName: 'untitled.sxproj'
};

// ─── COMPONENT DEFINITIONS ──────────────────────────────────────────
const COMPONENTS = {
  button: {
    label: 'Button',
    defaultProps: { label: 'Button', width: 110, height: 36, x: 80, y: 80,
      bgColor: '#5b8af0', textColor: '#ffffff', fontSize: 13, borderRadius: 6 },
    events: ['onClick', 'onMouseEnter', 'onMouseLeave'],
    render(p) {
      return `<button class="sx-button" style="background:${p.bgColor};color:${p.textColor};font-size:${p.fontSize}px;border-radius:${p.borderRadius}px">${p.label}</button>`;
    },
    propsUI: ['label','bgColor','textColor','fontSize','borderRadius','width','height','x','y']
  },
  label: {
    label: 'Label',
    defaultProps: { text: 'Label', width: 120, height: 28, x: 80, y: 80,
      color: '#e8eaf0', fontSize: 14, fontWeight: '400' },
    events: ['onClick'],
    render(p) {
      return `<span class="sx-label" style="font-size:${p.fontSize}px;color:${p.color};font-weight:${p.fontWeight}">${p.text}</span>`;
    },
    propsUI: ['text','color','fontSize','fontWeight','width','height','x','y']
  },
  input: {
    label: 'Input',
    defaultProps: { placeholder: 'Enter text...', width: 180, height: 36, x: 80, y: 80, fontSize: 13 },
    events: ['onChange', 'onFocus', 'onBlur', 'onKeyDown'],
    render(p) {
      return `<input class="sx-input" placeholder="${p.placeholder}" style="font-size:${p.fontSize}px" />`;
    },
    propsUI: ['placeholder','fontSize','width','height','x','y']
  },
  textarea: {
    label: 'Textarea',
    defaultProps: { placeholder: 'Enter text...', width: 200, height: 100, x: 80, y: 80, fontSize: 13 },
    events: ['onChange', 'onFocus', 'onBlur'],
    render(p) {
      return `<textarea class="sx-textarea" placeholder="${p.placeholder}" style="font-size:${p.fontSize}px"></textarea>`;
    },
    propsUI: ['placeholder','fontSize','width','height','x','y']
  },
  select: {
    label: 'Select',
    defaultProps: { placeholder: 'Choose option...', width: 160, height: 36, x: 80, y: 80, fontSize: 13 },
    events: ['onChange'],
    render(p) {
      return `<select class="sx-select" style="font-size:${p.fontSize}px"><option>${p.placeholder}</option><option>Option 1</option><option>Option 2</option></select>`;
    },
    propsUI: ['placeholder','fontSize','width','height','x','y']
  },
  checkbox: {
    label: 'Checkbox',
    defaultProps: { label: 'Check me', width: 140, height: 28, x: 80, y: 80, fontSize: 13, checked: false },
    events: ['onChange'],
    render(p) {
      return `<label class="sx-checkbox-wrap" style="font-size:${p.fontSize}px"><input type="checkbox" ${p.checked ? 'checked' : ''}/>${p.label}</label>`;
    },
    propsUI: ['label','fontSize','width','height','x','y']
  },
  card: {
    label: 'Card',
    defaultProps: { title: 'Card Title', body: 'Card content...', width: 220, height: 130, x: 80, y: 80 },
    events: ['onClick'],
    render(p) {
      return `<div class="sx-card"><div class="sx-card-title">${p.title}</div><div class="sx-card-body">${p.body}</div></div>`;
    },
    propsUI: ['title','body','width','height','x','y']
  },
  divider: {
    label: 'Divider',
    defaultProps: { width: 200, height: 1, x: 80, y: 80 },
    events: [],
    render(p) {
      return `<div class="sx-divider"></div>`;
    },
    propsUI: ['width','x','y']
  },
  image: {
    label: 'Image',
    defaultProps: { alt: 'Image placeholder', width: 160, height: 110, x: 80, y: 80, borderRadius: 6 },
    events: ['onClick'],
    render(p) {
      return `<div class="sx-image" style="border-radius:${p.borderRadius}px"><i class="ti ti-photo"></i><span>${p.alt}</span></div>`;
    },
    propsUI: ['alt','borderRadius','width','height','x','y']
  },
  table: {
    label: 'Table',
    defaultProps: { width: 300, height: 140, x: 80, y: 80 },
    events: ['onRowClick'],
    render(p) {
      return `<table class="sx-table"><thead><tr><th>Column A</th><th>Column B</th><th>Column C</th></tr></thead><tbody><tr><td>Row 1A</td><td>Row 1B</td><td>Row 1C</td></tr><tr><td>Row 2A</td><td>Row 2B</td><td>Row 2C</td></tr></tbody></table>`;
    },
    propsUI: ['width','height','x','y']
  },
  badge: {
    label: 'Badge',
    defaultProps: { text: 'Badge', width: 80, height: 26, x: 80, y: 80,
      bgColor: '#1e3a6e', textColor: '#5b8af0', fontSize: 11 },
    events: [],
    render(p) {
      return `<span class="sx-badge" style="background:${p.bgColor};color:${p.textColor};font-size:${p.fontSize}px">${p.text}</span>`;
    },
    propsUI: ['text','bgColor','textColor','fontSize','width','height','x','y']
  }
};

// ─── PROP UI DEFINITIONS ─────────────────────────────────────────────
const PROP_META = {
  label:        { type: 'text',   label: 'Label' },
  text:         { type: 'text',   label: 'Text' },
  placeholder:  { type: 'text',   label: 'Placeholder' },
  alt:          { type: 'text',   label: 'Alt text' },
  title:        { type: 'text',   label: 'Title' },
  body:         { type: 'text',   label: 'Body' },
  bgColor:      { type: 'color',  label: 'Background' },
  textColor:    { type: 'color',  label: 'Text color' },
  color:        { type: 'color',  label: 'Color' },
  fontSize:     { type: 'number', label: 'Font size',    min: 8,  max: 72 },
  borderRadius: { type: 'number', label: 'Radius',       min: 0,  max: 50 },
  fontWeight:   { type: 'select', label: 'Weight',       options: ['300','400','500','600','700'] },
  width:        { type: 'number', label: 'W',            min: 10, max: 1200 },
  height:       { type: 'number', label: 'H',            min: 4,  max: 800 },
  x:            { type: 'number', label: 'X',            min: 0,  max: 1200 },
  y:            { type: 'number', label: 'Y',            min: 0,  max: 800 },
};

// ─── HELPERS ────────────────────────────────────────────────────────
function snap(v) {
  return state.snapToGrid ? Math.round(v / GRID) * GRID : v;
}

function genId(type) {
  state.elCount[type] = (state.elCount[type] || 0) + 1;
  return `${type}${state.elCount[type]}`;
}

function setStatus(msg, duration = 3000) {
  const el = document.getElementById('status-msg');
  el.textContent = msg;
  if (duration) setTimeout(() => el.textContent = 'Ready — SolanumX v0.1.0 🥔', duration);
}

function updateElCount() {
  const n = Object.keys(state.elements).length;
  document.getElementById('el-count').textContent = `${n} element${n !== 1 ? 's' : ''}`;
  const empty = document.getElementById('canvas-empty');
  if (n > 0) empty.classList.add('hidden');
  else empty.classList.remove('hidden');
}

function pushHistory() {
  state.history.push(JSON.stringify(state.elements));
  state.redoStack = [];
  if (state.history.length > 50) state.history.shift();
}

// ─── CREATE ELEMENT ──────────────────────────────────────────────────
function createElement(type, x, y) {
  const def = COMPONENTS[type];
  if (!def) return;
  pushHistory();

  const id = genId(type);
  const props = { ...def.defaultProps, x: snap(x), y: snap(y) };
  state.elements[id] = { id, type, props };
  state.wiredEvents[id] = {};

  const wrap = document.createElement('div');
  wrap.className = 'sx-el';
  wrap.id = 'el-' + id;
  wrap.tabIndex = 0;
  wrap.style.left = props.x + 'px';
  wrap.style.top = props.y + 'px';
  wrap.style.width = props.width + 'px';
  wrap.style.height = props.height + 'px';

  wrap.innerHTML = `
    <div class="el-label">${id}</div>
    <div class="el-inner">${def.render(props)}</div>
    <div class="sel-border"></div>
    <div class="resize-handle"></div>
  `;

  // drag move
  wrap.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    if (e.button === 2) return;
    e.preventDefault();
    selectElement(id);

    const canvas = document.getElementById('canvas');
    const canvasRect = canvas.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = state.elements[id].props.x;
    const origY = state.elements[id].props.y;
    let moved = false;

    const onMove = (e2) => {
      const dx = e2.clientX - startX;
      const dy = e2.clientY - startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
      const nx = snap(Math.max(0, origX + dx));
      const ny = snap(Math.max(0, origY + dy));
      state.elements[id].props.x = nx;
      state.elements[id].props.y = ny;
      wrap.style.left = nx + 'px';
      wrap.style.top = ny + 'px';
      updatePosInputs(id);
    };
    const onUp = () => {
      if (moved) pushHistory();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  // resize
  wrap.querySelector('.resize-handle').addEventListener('mousedown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const startX = e.clientX, startY = e.clientY;
    const startW = state.elements[id].props.width;
    const startH = state.elements[id].props.height;
    const onMove = (e2) => {
      const nw = snap(Math.max(30, startW + e2.clientX - startX));
      const nh = snap(Math.max(14, startH + e2.clientY - startY));
      state.elements[id].props.width = nw;
      state.elements[id].props.height = nh;
      wrap.style.width = nw + 'px';
      wrap.style.height = nh + 'px';
      refreshElement(id);
      if (state.selected === id) updateSizeInputs(id);
    };
    const onUp = () => {
      pushHistory();
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  // context menu
  wrap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    selectElement(id);
    showContextMenu(e.clientX, e.clientY, id);
  });

  document.getElementById('canvas').appendChild(wrap);
  selectElement(id);
  updateElCount();
  setStatus(`Added ${def.label} → ${id}`);
  return id;
}

function refreshElement(id) {
  const el = state.elements[id];
  const wrap = document.getElementById('el-' + id);
  const handle = wrap.querySelector('.resize-handle');
  const selBorder = wrap.querySelector('.sel-border');
  const elLabel = wrap.querySelector('.el-label');
  wrap.querySelector('.el-inner').innerHTML = COMPONENTS[el.type].render(el.props);
}

// ─── SELECTION ───────────────────────────────────────────────────────
function selectElement(id) {
  document.querySelectorAll('.sx-el').forEach(e => e.classList.remove('selected'));
  state.selected = id;
  if (id) {
    document.getElementById('el-' + id)?.classList.add('selected');
    showPropsPanel(id);
    showEventsPanel(id);
    generateCode(id);
  }
}

function deselectAll() {
  document.querySelectorAll('.sx-el').forEach(e => e.classList.remove('selected'));
  state.selected = null;
  document.getElementById('no-selection').style.display = '';
  document.getElementById('props-form').style.display = 'none';
  document.getElementById('no-selection-ev').style.display = '';
  document.getElementById('events-form').style.display = 'none';
  document.getElementById('code-output').textContent = '// Select a component to see generated code';
}

// ─── PROPERTIES PANEL ────────────────────────────────────────────────
function showPropsPanel(id) {
  const el = state.elements[id];
  const def = COMPONENTS[el.type];
  const p = el.props;

  document.getElementById('no-selection').style.display = 'none';
  const form = document.getElementById('props-form');
  form.style.display = 'flex';

  const layoutKeys = ['x','y','width','height'];
  const contentKeys = def.propsUI.filter(k => !layoutKeys.includes(k));

  let html = '';

  // identity
  html += `<div class="prop-section">
    <div class="prop-section-label">Component</div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0">
      <span style="font-family:var(--font-mono);font-size:11px;color:var(--accent)">${id}</span>
      <span style="font-size:11px;color:var(--text-2)">${def.label}</span>
    </div>
  </div>`;

  // content props
  if (contentKeys.length) {
    html += `<div class="prop-section"><div class="prop-section-label">Content</div>`;
    html += renderPropInputs(contentKeys, p);
    html += `</div>`;
  }

  // layout
  html += `<div class="prop-section"><div class="prop-section-label">Layout</div>`;
  html += `<div class="prop-row">`;
  html += renderPropGroup('x', p);
  html += renderPropGroup('y', p);
  html += `</div>`;
  html += `<div class="prop-row">`;
  html += renderPropGroup('width', p);
  html += renderPropGroup('height', p);
  html += `</div>`;
  html += `</div>`;

  form.innerHTML = html;

  // bind changes
  form.querySelectorAll('[data-key]').forEach(input => {
    const handler = () => {
      const key = input.dataset.key;
      let val = input.type === 'number' ? Number(input.value) : input.value;
      // sync color text+picker pairs
      if (input.type === 'color') {
        form.querySelectorAll(`[data-key="${key}"]`).forEach(sibling => sibling.value = val);
      }
      el.props[key] = val;
      const wrap = document.getElementById('el-' + id);
      wrap.style.left = el.props.x + 'px';
      wrap.style.top = el.props.y + 'px';
      wrap.style.width = el.props.width + 'px';
      wrap.style.height = el.props.height + 'px';
      refreshElement(id);
      generateCode(id);
    };
    input.addEventListener('input', handler);
    if (input.type === 'color') input.addEventListener('change', handler);
  });
}

function renderPropInputs(keys, p) {
  return keys.map(key => {
    const meta = PROP_META[key];
    if (!meta) return '';
    if (meta.type === 'color') {
      return `<div class="prop-group" style="margin-bottom:6px">
        <label class="prop-label">${meta.label}</label>
        <div class="prop-color-wrap">
          <input type="color" value="${p[key]}" data-key="${key}" />
          <input type="text" class="prop-input" value="${p[key]}" data-key="${key}" />
        </div>
      </div>`;
    }
    if (meta.type === 'select') {
      const opts = meta.options.map(o => `<option value="${o}" ${p[key]==o?'selected':''}>${o}</option>`).join('');
      return `<div class="prop-group" style="margin-bottom:6px">
        <label class="prop-label">${meta.label}</label>
        <select class="prop-input" data-key="${key}">${opts}</select>
      </div>`;
    }
    return `<div class="prop-group" style="margin-bottom:6px">
      <label class="prop-label">${meta.label}</label>
      <input type="${meta.type}" class="prop-input" value="${p[key]}" data-key="${key}" ${meta.min!==undefined?`min="${meta.min}"`:''}  ${meta.max!==undefined?`max="${meta.max}"`:''}/>
    </div>`;
  }).join('');
}

function renderPropGroup(key, p) {
  const meta = PROP_META[key];
  return `<div class="prop-group">
    <label class="prop-label">${meta.label}</label>
    <input type="number" class="prop-input" value="${Math.round(p[key])}" data-key="${key}" min="${meta.min||0}" />
  </div>`;
}

function updatePosInputs(id) {
  const p = state.elements[id].props;
  const form = document.getElementById('props-form');
  const xIn = form.querySelector('[data-key="x"]');
  const yIn = form.querySelector('[data-key="y"]');
  if (xIn) xIn.value = Math.round(p.x);
  if (yIn) yIn.value = Math.round(p.y);
}

function updateSizeInputs(id) {
  const p = state.elements[id].props;
  const form = document.getElementById('props-form');
  const wIn = form.querySelector('[data-key="width"]');
  const hIn = form.querySelector('[data-key="height"]');
  if (wIn) wIn.value = p.width;
  if (hIn) hIn.value = p.height;
}

// ─── EVENTS PANEL ────────────────────────────────────────────────────
function showEventsPanel(id) {
  const el = state.elements[id];
  const def = COMPONENTS[el.type];
  const evs = def.events;

  document.getElementById('no-selection-ev').style.display = 'none';
  const form = document.getElementById('events-form');
  form.style.display = 'flex';

  if (!evs.length) {
    form.innerHTML = `<p style="font-size:11px;color:var(--text-2);padding:10px">No events for this component.</p>`;
    return;
  }

  form.innerHTML = evs.map(ev => {
    const wired = state.wiredEvents[id][ev];
    return `<div class="ev-item" id="evitem-${id}-${ev}">
      <div class="ev-header">
        <span class="ev-name">${ev}</span>
        <button class="ev-wire-btn ${wired ? 'wired' : ''}" data-id="${id}" data-ev="${ev}">
          ${wired ? '✓ wired' : '+ wire'}
        </button>
      </div>
      <div class="ev-stub ${wired ? 'visible' : ''}">${genStub(id, ev)}</div>
    </div>`;
  }).join('');

  form.querySelectorAll('.ev-wire-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const eid = btn.dataset.id;
      const ev = btn.dataset.ev;
      state.wiredEvents[eid][ev] = !state.wiredEvents[eid][ev];
      showEventsPanel(eid);
      generateCode(eid);
      setStatus(`${state.wiredEvents[eid][ev] ? 'Wired' : 'Unwired'} ${ev} on ${eid}`);
    });
  });
}

function genStub(id, ev) {
  const paramMap = {
    onClick: 'event', onChange: 'event', onFocus: 'event',
    onBlur: 'event', onKeyDown: 'event', onMouseEnter: 'event',
    onMouseLeave: 'event', onRowClick: 'row, index'
  };
  const param = paramMap[ev] || 'event';
  return `function ${id}_${ev}(${param}) {\n  // your logic here\n}`;
}

// ─── CODE GENERATOR ──────────────────────────────────────────────────
function generateCode(id) {
  const el = state.elements[id];
  const p = el.props;
  const type = el.type;
  const wired = state.wiredEvents[id] || {};
  const wiredList = Object.keys(wired).filter(k => wired[k]);

  let htmlStr = '';
  const evAttrs = wiredList.map(ev => {
    const domEv = ev.replace(/^on/, 'on').toLowerCase();
    return `${domEv}="${id}_${ev}(event)"`;
  }).join(' ');

  switch(type) {
    case 'button':
      htmlStr = `<button id="${id}"${evAttrs ? ' ' + evAttrs : ''}>\n  ${p.label}\n</button>`;
      break;
    case 'input':
      htmlStr = `<input id="${id}" placeholder="${p.placeholder}"${evAttrs ? ' ' + evAttrs : ''} />`;
      break;
    case 'textarea':
      htmlStr = `<textarea id="${id}" placeholder="${p.placeholder}"${evAttrs ? ' ' + evAttrs : ''}></textarea>`;
      break;
    case 'select':
      htmlStr = `<select id="${id}"${evAttrs ? ' ' + evAttrs : ''}>\n  <option>${p.placeholder}</option>\n</select>`;
      break;
    case 'label':
      htmlStr = `<span id="${id}">${p.text}</span>`;
      break;
    case 'card':
      htmlStr = `<div id="${id}" class="card">\n  <h3>${p.title}</h3>\n  <p>${p.body}</p>\n</div>`;
      break;
    case 'checkbox':
      htmlStr = `<label>\n  <input type="checkbox" id="${id}"${evAttrs ? ' ' + evAttrs : ''} />\n  ${p.label}\n</label>`;
      break;
    case 'badge':
      htmlStr = `<span id="${id}" class="badge">${p.text}</span>`;
      break;
    case 'image':
      htmlStr = `<img id="${id}" src="" alt="${p.alt}"${evAttrs ? ' ' + evAttrs : ''} />`;
      break;
    case 'divider':
      htmlStr = `<hr id="${id}" />`;
      break;
    case 'table':
      htmlStr = `<table id="${id}">\n  <thead>...</thead>\n  <tbody>...</tbody>\n</table>`;
      break;
    default:
      htmlStr = `<div id="${id}"></div>`;
  }

  const cssStr = `#${id} {\n  position: absolute;\n  left: ${Math.round(p.x)}px;\n  top: ${Math.round(p.y)}px;\n  width: ${p.width}px;\n  height: ${p.height}px;\n}`;

  let jsStr = '';
  if (wiredList.length) {
    jsStr = '\n\n// JS — event handlers\n' + wiredList.map(ev => genStub(id, ev)).join('\n\n');
  }

  document.getElementById('code-output').textContent =
    `<!-- HTML -->\n${htmlStr}\n\n/* CSS */\n${cssStr}${jsStr}`;
}

// ─── DELETE ELEMENT ──────────────────────────────────────────────────
function deleteElement(id) {
  pushHistory();
  const wrap = document.getElementById('el-' + id);
  if (wrap) wrap.remove();
  delete state.elements[id];
  delete state.wiredEvents[id];
  if (state.selected === id) deselectAll();
  updateElCount();
  setStatus(`Deleted ${id}`);
}

// ─── UNDO / REDO ─────────────────────────────────────────────────────
function undo() {
  if (!state.history.length) return;
  state.redoStack.push(JSON.stringify(state.elements));
  const prev = JSON.parse(state.history.pop());
  restoreElements(prev);
  setStatus('Undo');
}

function redo() {
  if (!state.redoStack.length) return;
  state.history.push(JSON.stringify(state.elements));
  const next = JSON.parse(state.redoStack.pop());
  restoreElements(next);
  setStatus('Redo');
}

function restoreElements(els) {
  document.querySelectorAll('.sx-el').forEach(e => e.remove());
  state.elements = {};
  state.selected = null;
  Object.values(els).forEach(el => {
    state.elements[el.id] = el;
    // re-build DOM
    rebuildElementDOM(el);
  });
  deselectAll();
  updateElCount();
}

function rebuildElementDOM(el) {
  // minimal DOM rebuild (no event re-binding for history, good enough for now)
  createElement._skip = true;
  const wrap = document.createElement('div');
  wrap.className = 'sx-el';
  wrap.id = 'el-' + el.id;
  wrap.tabIndex = 0;
  wrap.style.left = el.props.x + 'px';
  wrap.style.top = el.props.y + 'px';
  wrap.style.width = el.props.width + 'px';
  wrap.style.height = el.props.height + 'px';
  wrap.innerHTML = `
    <div class="el-label">${el.id}</div>
    <div class="el-inner">${COMPONENTS[el.type].render(el.props)}</div>
    <div class="sel-border"></div>
    <div class="resize-handle"></div>
  `;
  document.getElementById('canvas').appendChild(wrap);
  // re-attach events by recreating via existing fn pattern (simplified)
  wrap.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    if (e.button === 2) return;
    e.preventDefault();
    selectElement(el.id);
  });
  wrap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    selectElement(el.id);
    showContextMenu(e.clientX, e.clientY, el.id);
  });
}

// ─── SAVE / LOAD ─────────────────────────────────────────────────────
async function saveProject() {
  const data = {
    projectName: state.projectName,
    elements: state.elements,
    wiredEvents: state.wiredEvents,
    elCount: state.elCount
  };

  // try API first
  try {
    const res = await fetch(`${API_BASE}/api/project/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) { setStatus('Saved to disk via API ✓'); return; }
  } catch {}

  // fallback: download as JSON
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = state.projectName;
  a.click();
  setStatus('Downloaded project file (API offline)');
}

async function loadProject(data) {
  state.elements = {};
  state.wiredEvents = data.wiredEvents || {};
  state.elCount = data.elCount || {};
  state.projectName = data.projectName || 'untitled.sxproj';
  document.getElementById('project-name').textContent = state.projectName;
  document.querySelectorAll('.sx-el').forEach(e => e.remove());
  Object.values(data.elements).forEach(el => {
    state.elements[el.id] = el;
    rebuildElementDOM(el);
  });
  deselectAll();
  updateElCount();
  setStatus(`Loaded ${state.projectName}`);
}

// ─── EXPORT CODE ─────────────────────────────────────────────────────
function exportCode() {
  const els = Object.values(state.elements);
  let html = els.map(el => {
    const p = el.props;
    const wired = state.wiredEvents[el.id] || {};
    const wiredList = Object.keys(wired).filter(k => wired[k]);
    // simplified single-line
    return `  <!-- ${el.id} -->\n  <div id="${el.id}"></div>`;
  }).join('\n');

  let css = els.map(el => {
    const p = el.props;
    return `#${el.id} { position:absolute; left:${Math.round(p.x)}px; top:${Math.round(p.y)}px; width:${p.width}px; height:${p.height}px; }`;
  }).join('\n');

  let js = [];
  els.forEach(el => {
    const wired = state.wiredEvents[el.id] || {};
    Object.keys(wired).filter(k => wired[k]).forEach(ev => {
      js.push(genStub(el.id, ev));
    });
  });

  const full = `<!DOCTYPE html>\n<html>\n<head>\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n<script>\n${js.join('\n\n')}\n</s` + `cript>\n</body>\n</html>`;

  const blob = new Blob([full], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'solanumx-export.html';
  a.click();
  setStatus('Exported HTML/CSS/JS ✓');
}

// ─── CONTEXT MENU ────────────────────────────────────────────────────
function showContextMenu(x, y, id) {
  const menu = document.getElementById('context-menu');
  menu.style.left = x + 'px';
  menu.style.top = y + 'px';
  menu.classList.add('visible');
  menu._targetId = id;
}

function hideContextMenu() {
  document.getElementById('context-menu').classList.remove('visible');
}

document.getElementById('context-menu').addEventListener('click', (e) => {
  const item = e.target.closest('.ctx-item');
  if (!item) return;
  const action = item.dataset.action;
  const id = document.getElementById('context-menu')._targetId;
  hideContextMenu();

  if (action === 'delete') deleteElement(id);
  else if (action === 'duplicate') {
    const el = state.elements[id];
    const newId = createElement(el.type, el.props.x + 20, el.props.y + 20);
    if (newId) {
      Object.assign(state.elements[newId].props, { ...el.props, x: el.props.x + 20, y: el.props.y + 20 });
      refreshElement(newId);
    }
  } else if (action === 'bring-front') {
    const wrap = document.getElementById('el-' + id);
    document.getElementById('canvas').appendChild(wrap);
  } else if (action === 'send-back') {
    const canvas = document.getElementById('canvas');
    canvas.insertBefore(document.getElementById('el-' + id), canvas.firstChild);
  }
});

// ─── API PING ────────────────────────────────────────────────────────
async function pingApi() {
  try {
    const res = await fetch(`${API_BASE}/api/ping`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      document.querySelector('.status-dot').className = 'status-dot online';
      return;
    }
  } catch {}
  document.querySelector('.status-dot').className = 'status-dot offline';
}

// ─── DRAG DROP FROM PALETTE ──────────────────────────────────────────
document.querySelectorAll('.palette-item').forEach(item => {
  item.addEventListener('dragstart', e => {
    e.dataTransfer.setData('sx-type', item.dataset.type);
    e.dataTransfer.effectAllowed = 'copy';
  });
});

const canvas = document.getElementById('canvas');

canvas.addEventListener('dragover', e => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  canvas.classList.add('drag-active');
});
canvas.addEventListener('dragleave', () => canvas.classList.remove('drag-active'));
canvas.addEventListener('drop', e => {
  e.preventDefault();
  canvas.classList.remove('drag-active');
  const type = e.dataTransfer.getData('sx-type');
  if (!type) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left - 55;
  const y = e.clientY - rect.top - 18;
  createElement(type, Math.max(0, x), Math.max(0, y));
});

canvas.addEventListener('mousedown', e => {
  if (e.target === canvas || e.target.id === 'canvas-empty' || e.target.closest('#canvas-empty')) {
    deselectAll();
  }
  hideContextMenu();
});

document.addEventListener('click', hideContextMenu);
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveProject(); }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (state.selected) deleteElement(state.selected);
  }
  if (e.key === 'Escape') deselectAll();
});

// ─── TOOLBAR BUTTONS ─────────────────────────────────────────────────
document.getElementById('btn-save').addEventListener('click', saveProject);
document.getElementById('btn-export').addEventListener('click', exportCode);
document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);
document.getElementById('btn-delete').addEventListener('click', () => { if (state.selected) deleteElement(state.selected); });
document.getElementById('btn-clear').addEventListener('click', () => {
  if (!confirm('Clear all elements?')) return;
  pushHistory();
  document.querySelectorAll('.sx-el').forEach(e => e.remove());
  state.elements = {}; state.wiredEvents = {}; state.elCount = {};
  deselectAll(); updateElCount(); setStatus('Canvas cleared');
});
document.getElementById('btn-preview').addEventListener('click', () => {
  setStatus('Preview — coming soon 👀', 2000);
});
document.getElementById('snap-toggle').addEventListener('change', e => {
  state.snapToGrid = e.target.checked;
  setStatus(`Snap to grid ${state.snapToGrid ? 'ON' : 'OFF'}`, 1500);
});

// ─── PANEL TABS ──────────────────────────────────────────────────────
document.querySelectorAll('.panel-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel-tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    state.activeTab = tab.dataset.tab;
    if (tab.dataset.tab === 'code' && state.selected) generateCode(state.selected);
  });
});

document.getElementById('btn-copy-code').addEventListener('click', () => {
  navigator.clipboard.writeText(document.getElementById('code-output').textContent);
  setStatus('Code copied to clipboard ✓', 1500);
});

// ─── INIT ────────────────────────────────────────────────────────────
pingApi();
setInterval(pingApi, 5000);
setStatus('Ready — SolanumX v0.1.0 🥔', 0);
