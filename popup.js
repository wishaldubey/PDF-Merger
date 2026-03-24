// ── UI wiring ──────────────────────────────────────────
const dropZone   = document.getElementById('dropZone');
const fileInput  = document.getElementById('fileInput');
const selectBtn  = document.getElementById('selectBtn');
const fileList   = document.getElementById('fileList');
const fileCount  = document.getElementById('fileCount');
const mergeBtn   = document.getElementById('mergeBtn');
const logEl      = document.getElementById('log');
const progressWrap = document.getElementById('progressWrap');
const progressBar  = document.getElementById('progressBar');

let files = [];

function fmt(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/1048576).toFixed(1) + ' MB';
}

function ts() {
  return new Date().toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'});
}

function log(msg, type='dim') {
  const line = document.createElement('div');
  line.className = 'log-line';
  line.innerHTML = `<span class="log-time">${ts()}</span><span class="log-${type}">${msg}</span>`;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

function renderFiles() {
  fileList.innerHTML = '';
  fileCount.className = files.length ? 'file-count visible' : 'file-count';
  fileCount.innerHTML = `<strong>${files.length}</strong> file${files.length!==1?'s':''} selected`;
  files.forEach((f, i) => {
    const item = document.createElement('div');
    item.className = 'file-item';
    item.innerHTML = `<span class="num">${String(i+1).padStart(2,'0')}</span><span class="name">${f.name}</span><span class="size">${fmt(f.size)}</span>`;
    fileList.appendChild(item);
  });
  mergeBtn.disabled = files.length === 0;
}

function addFiles(newFiles) {
  const existing = new Set(files.map(f => f.name));
  [...newFiles].filter(f => f.name.endsWith('.pdf') && !existing.has(f.name))
    .forEach(f => files.push(f));
  renderFiles();
  if (files.length) log(`${files.length} file(s) loaded`, 'info');
}

selectBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
fileInput.addEventListener('change', () => addFiles(fileInput.files));
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  addFiles(e.dataTransfer.files);
});

// Progress helper
function setProgress(pct) {
  progressWrap.classList.add('visible');
  progressBar.style.width = pct + '%';
}

// ── Merge (requires pdf-lib via popup.js or pdf-lib.min.js) ──
mergeBtn.addEventListener('click', async () => {
  if (!files.length) return;

  mergeBtn.disabled = true;
  logEl.innerHTML = '';
  setProgress(0);

  const password = document.getElementById('password').value.trim();
  const outName  = document.getElementById('outputName').value.trim() || 'combined.pdf';

  log(`Starting merge of ${files.length} file(s)…`, 'info');

  try {
    // Check if PDFLib is available
    if (typeof PDFLib === 'undefined') {
      log('pdf-lib not loaded. Include pdf-lib.min.js to enable in-browser merging.', 'err');
      mergeBtn.disabled = false;
      return;
    }

    const { PDFDocument } = PDFLib;
    const merged = await PDFDocument.create();
    let ok = 0, fail = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProgress(Math.round((i / files.length) * 90));
      try {
        const buf = await f.arrayBuffer();
        const src = await PDFDocument.load(buf, {
          password: password || undefined,
          ignoreEncryption: false,
        });
        const indices = src.getPageIndices();
        const copied  = await merged.copyPages(src, indices);
        copied.forEach(p => merged.addPage(p));
        log(`✓ ${f.name} (${indices.length} pages)`, 'ok');
        ok++;
      } catch (e) {
        log(`✗ ${f.name} — ${e.message}`, 'err');
        fail++;
      }
    }

    setProgress(95);
    log(`Writing PDF…`, 'dim');
    const bytes = await merged.save();
    setProgress(100);

    const blob = new Blob([bytes], { type: 'application/pdf' });
    
    try {
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: outName,
          types: [{ description: 'PDF Document', accept: { 'application/pdf': ['.pdf'] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
      } else {
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href = url; a.download = outName; a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        log('Save cancelled by user.', 'dim');
        mergeBtn.disabled = false;
        return;
      }
      throw err;
    }

    const sizeMB = (bytes.length / 1048576).toFixed(1);
    log(`✅ Done! Merged ${ok} files (${sizeMB} MB) → Saved`, 'info');
    if (fail) log(`⚠ ${fail} file(s) failed`, 'err');

  } catch (err) {
    log(`Fatal error: ${err.message}`, 'err');
  }

  mergeBtn.disabled = false;
});
