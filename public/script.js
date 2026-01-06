document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('uploadForm');
  const fileInput = document.getElementById('fileInput');
  const progress = document.getElementById('progress');
  const progressText = document.getElementById('progressText');
  const progressContainer = document.getElementById('progressContainer');
  const uploadsList = document.getElementById('uploadsList');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!fileInput.files.length) return alert('Choose a file first');
    const file = fileInput.files[0];
    uploadFile(file);
  });

  function uploadFile(file) {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.open('POST', '/upload');

    xhr.upload.addEventListener('progress', (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        progress.value = pct;
        progressText.textContent = pct + '%';
        progressContainer.classList.remove('hidden');
      }
    });

    xhr.addEventListener('load', () => {
      progressContainer.classList.add('hidden');
      fileInput.value = '';
      fetchUploads();
    });

    xhr.addEventListener('error', () => alert('Upload failed'));

    xhr.send(formData);
  }

  function fetchUploads() {
    fetch('/uploads')
      .then(r => r.json())
      .then(list => {
        uploadsList.innerHTML = '';
        list.forEach(name => {
            const li = document.createElement('li');
            const url = `${location.origin}/uploads/${encodeURIComponent(name)}`;

            const span = document.createElement('span');
            span.textContent = name;

            const viewBtn = document.createElement('button');
            viewBtn.textContent = 'View';
            viewBtn.className = 'btn';
            viewBtn.addEventListener('click', () => window.open(url, '_blank'));

            const shareBtn = document.createElement('button');
            shareBtn.textContent = 'Share';
            shareBtn.className = 'btn';
            shareBtn.addEventListener('click', async () => {
              try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  await navigator.clipboard.writeText(url);
                  showCopyMessage(li, url);
                } else {
                  prompt('Copy this link', url);
                }
              } catch (err) {
                console.error(err);
                prompt('Copy this link', url);
              }
            });

            li.appendChild(span);
            li.appendChild(viewBtn);
            li.appendChild(shareBtn);
            uploadsList.appendChild(li);
          });
      })
      .catch(err => console.error(err));
  }

  fetchUploads();
});
  
  function showCopyMessage(parent, url) {
    const existing = parent.querySelector('.copy-notice');
    if (existing) existing.remove();
    const notice = document.createElement('div');
    notice.className = 'copy-notice';
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open link';
    const txt = document.createElement('span');
    txt.textContent = ' — Link copied to clipboard';
    notice.appendChild(link);
    notice.appendChild(txt);
    parent.appendChild(notice);
    setTimeout(() => notice.remove(), 6000);
  }
