/* Named Drive Studio layouts: appearance only. Never read route records or capture a staged delivery. */
(() => {
  'use strict';
  const key = 'routeheat.layoutLibrary.v1', limit = 10, nameLimit = 40;
  const doc = document, messageOf = e => e instanceof Error ? e.message : 'Please try again.';
  let host, list, tools, status, field, cancel, commit, selector, hooks, selection = '', operation = '';

  const normalizeName = value => (typeof value === 'string' ? value : '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  const nameKey = name => normalizeName(name).normalize('NFKC').toLowerCase();
  const blank = () => ({version:1, entries:[]});
  const check = (valid, error) => { if (!valid) throw new Error(error); };
  function cleanState(state) {
    check(state && state.version === 1 && Array.isArray(state.entries) && state.entries.length <= limit,
      'The layout collection could not be read. It was not replaced.');
    const ids = new Set(), names = new Set();
    return {version:1, entries:state.entries.map(item => {
      const name = normalizeName(item?.name), folded = nameKey(name);
      check(item && typeof item.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(item.id) && name && name.length <= nameLimit &&
        !ids.has(item.id) && !names.has(folded) && ['pro','standard'].includes(item.mode) && item.appearance?.version === 1,
        'A saved layout is invalid. Your current collection was not replaced.');
      ids.add(item.id); names.add(folded);
      return {id:item.id, name, mode:item.mode, appearance:window.RouteHeatCustomize.normalize(item.appearance)};
    })};
  }
  function read() {
    const raw = (globalThis.RouteHeatPractice?.local??localStorage).getItem(key);
    if (raw == null) return blank();
    try { return cleanState(JSON.parse(raw)); }
    catch { throw new Error('Cannot read your saved layouts. No layouts were replaced.'); }
  }
  // A broken optional preference must never prevent a route backup.
  function exportState() { try { return read(); } catch { return undefined; } }
  function planImport(input) {
    const original = (globalThis.RouteHeatPractice?.local??localStorage).getItem(key);
    if (input == null) return {raw:original, added:0, skipped:0}; // old backups have no library
    const imported = cleanState(input);
    if (!imported.entries.length) return {raw:original, added:0, skipped:0};
    const result = read(), names = new Set(result.entries.map(v => nameKey(v.name)));
    let added = 0, skipped = 0;
    for (const entry of imported.entries) {
      if (result.entries.some(v => v.id === entry.id)) continue; // locally edited copy wins
      // Layout slots are optional; a full shelf must not prevent recovering route history.
      if (result.entries.length >= limit) { skipped++; continue; }
      let name = entry.name, n = 1;
      while (names.has(nameKey(name))) {
        const tail = n++ === 1 ? ' (imported)' : ' (imported ' + (n - 1) + ')';
        name = entry.name.slice(0,nameLimit-tail.length).trimEnd() + tail;
      }
      names.add(nameKey(name)); result.entries.push({...entry, name}); added++;
    }
    return {raw:added ? JSON.stringify(result) : original, added, skipped};
  }
  const importRaw = input => planImport(input).raw;
  function write(next) {
    const raw = JSON.stringify(cleanState(next));
    try {
      (globalThis.RouteHeatPractice?.local??localStorage).setItem(key,raw);
      check((globalThis.RouteHeatPractice?.local??localStorage).getItem(key) === raw,'Write not confirmed.');
    } catch { throw new Error('Layout change was not saved. Check available device storage and try again.'); }
    // The confirmed small mirror is authoritative for this action. Journal is an additional copy.
    try { hooks?.checkpoint(raw); } catch {}
  }
  const uid = () => window.crypto?.randomUUID?.() ?? ('layout-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  function element(tag, props={}, text) {
    const e = doc.createElement(tag);
    Object.assign(e,props); if (text != null) e.textContent = text;
    return e;
  }
  function button(label, action, className='') {
    const e = element('button',{type:'button',className},label);
    e.addEventListener('click', action); return e;
  }
  function report(text, error=false) {
    status.textContent = text; status.classList.toggle('is-error',error);
  }
  function guard(fn) { try { fn(); } catch (e) { report(messageOf(e),true); } }
  function render() {
    const state = read(), rows = state.entries;
    if (!rows.some(v=>v.id === selection)) selection = rows[0]?.id || '';
    selector.replaceChildren(...rows.map(v=>element('option',{value:v.id},v.name)));
    selector.value = selection; list.hidden = !rows.length;
    host.querySelector('.layout-library-count').textContent = rows.length + ' / ' + limit;
    return state;
  }
  function selected(state) {
    const row = state.entries.find(item => item.id === selection);
    check(row, 'Choose a saved layout first.'); return row;
  }
  const editorLabels = {save:'Save layout',rename:'Rename layout',replace:'Replace saved setup',delete:'Delete layout'};
  function closeEditor() { operation=''; tools.hidden=true; }
  function edit(action) {
    guard(() => {
      const state = render(), isNew = action === 'save', row = isNew ? null : selected(state);
      if (isNew) check(state.entries.length < limit,'All ten slots are in use. Replace or delete a saved layout first.');
      operation=action; tools.hidden=false;
      const naming = isNew || action === 'rename';
      field.parentElement.hidden=!naming; field.value=action === 'rename' ? row.name : '';
      commit.textContent=editorLabels[action]; commit.classList.toggle('is-destructive',action==='delete');
      const note = action === 'delete' ? 'Delete “'+row.name+'”? Your current Drive screen will not change.' :
        action === 'replace' ? 'Replace “'+row.name+'” with your current Drive setup?' :
        isNew ? 'Give your current setup a name.' : 'Enter a new name for this saved setup.';
      report(note);
      if (naming) { field.focus(); if (!isNew) field.select(); } else cancel.focus();
    });
  }
  function saveEdit() {
    guard(() => {
      const action=operation;
      if (!action) return;
      const state=read(), isNew=action==='save', row=isNew?null:selected(state);
      let name=row?.name, id=row?.id;
      if (isNew || action==='rename') {
        name=normalizeName(field.value);
        check(name && name.length<=nameLimit,'Enter a layout name from 1 to 40 characters.');
        check(!state.entries.some(v=>v.id!==id && nameKey(v.name)===nameKey(name)),'That name is already in your library. Choose a different name.');
      }
      if (isNew || action==='replace') {
        check(!isNew || state.entries.length<limit,'All ten layout slots are in use.');
        const p=hooks.capture();
        const data={mode:p.mode,appearance:window.RouteHeatCustomize.normalize(p.appearance)};
        if (isNew) { id=uid(); state.entries.push({id,name,...data}); }
        else Object.assign(row,data);
      } else if (action==='rename') row.name=name;
      else if (action==='delete') state.entries=state.entries.filter(v=>v.id!==id);
      write(state); selection = action === 'delete' ? '' : id; closeEditor(); render();
      report(({save:'Saved',replace:'Updated',rename:'Renamed to',delete:'Deleted'})[action]+' “'+name+'”.');
      (selection ? selector : host.querySelector('.layout-library-new')).focus();
    });
  }
  function mount() {
    const after=doc.getElementById('driveStudioPreview'); if (!after) return;
    host=element('section',{className:'studio-section layout-library',id:'driveLayoutLibrary'});
    host.setAttribute('aria-labelledby','driveLibraryTitle');
    const head=element('div',{className:'studio-section-head'}), title=element('h3',{id:'driveLibraryTitle'},'My layouts');
    head.append(title,element('span',{className:'layout-library-count'}));
    const intro=element('p',{className:'layout-library-intro'},'Keep your dial, buttons, readings and Standard or Pro mode together. App colors stay as they are.');
    const add=button('Save current layout',()=>edit('save'),'layout-library-new');
    list=element('div',{className:'layout-library-list'}); selector=element('select',{id:'driveLibrarySelect'});
    selector.setAttribute('aria-label','Saved Drive layouts'); selector.addEventListener('change',()=>{selection=selector.value;closeEditor();report('');});
    const apply=button('Use layout',()=>guard(()=>{ const item=selected(read()); hooks.apply(item); closeEditor();report('Applied “'+item.name+'” to Drive.'); }),'layout-library-apply');
    const manage=element('div',{className:'layout-library-manage'});
    manage.append(button('Rename',()=>edit('rename')),button('Replace',()=>edit('replace')),button('Delete',()=>edit('delete')));
    list.append(selector,apply,manage);
    tools=element('div',{className:'layout-library-edit',hidden:true});
    const label=element('label',{},'Layout name');
    field=element('input',{type:'text',id:'driveLibraryName',maxLength:nameLimit,autocomplete:'off',placeholder:'e.g. Apartment route'});label.append(field);
    cancel=button('Cancel',()=>{closeEditor();report('No changes made.');(selection?selector:add).focus();});
    commit=button('',saveEdit,'layout-library-confirm'); tools.append(label,commit,cancel);
    tools.addEventListener('keydown',e=>{
      if (e.key==='Escape') {e.preventDefault();e.stopPropagation();cancel.click();}
      else if (e.key==='Enter' && e.target===field) {e.preventDefault();saveEdit();}
    });
    status=element('p',{className:'layout-library-status'}); status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    host.append(head,intro,add,list,tools,status);after.after(host);
    function update(){if(host.closest('.modal.open'))guard(()=>{closeEditor();render();});}
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null)update();});
    window.addEventListener('routeheat:backup-imported',update);
  }
  function open(callbacks) {
    hooks=callbacks; if (!host) mount(); if (!host) return;
    closeEditor(); report(''); guard(render);
  }
  window.RouteHeatLayoutLibrary=Object.freeze({key,open,exportState,planImport,importRaw});
})();
