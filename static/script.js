let popupStack = [];
let zCounter = 1000;

window.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('prompt');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendPrompt();
    }
  });
});

function showLoader(target) {
  const loader = document.createElement('div');
  loader.className = 'loader';
  target.appendChild(loader);
  return loader;
}

function hideLoader(loader) {
  if (loader && loader.remove) {
    loader.remove();
  }
}

async function sendPrompt() {
  const input = document.getElementById('prompt');
  const prompt = input.value.trim();
  if (!prompt) return;

  addMessage(prompt, 'user');
  input.value = '';

  const chat = document.getElementById('chat');
  const loadingMsg = document.createElement('div');
  loadingMsg.className = 'msg llm';
  const loader = showLoader(loadingMsg);
  chat.appendChild(loadingMsg);
  chat.scrollTop = chat.scrollHeight;

  try {
    const res = await fetch('/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();

    hideLoader(loader);
    loadingMsg.remove();

    const responseDiv = document.createElement('div');
    const reply = data.response || data.error || 'No response received.';
    displayText(reply, responseDiv);
    addMessage(responseDiv, 'llm');
  } catch (error) {
    hideLoader(loader);
    loadingMsg.remove();
    addMessage('Unable to reach the application backend.', 'llm');
  }
}

function addMessage(content, sender) {
  const chat = document.getElementById('chat');
  const msg = document.createElement('div');
  msg.className = `msg ${sender}`;

  if (typeof content === 'string') {
    msg.textContent = content;
  } else {
    msg.appendChild(content);
  }

  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;
}

function displayText(text, container) {
  container.innerHTML = '';
  const selectedWords = [];
  const words = text.split(' ');

  words.forEach((word, i) => {
    const span = document.createElement('span');
    span.textContent = word + ' ';
    span.classList.add('word');
    span.dataset.index = i;

    span.addEventListener('click', () => {
      if (span.classList.contains('selected')) {
        span.classList.remove('selected');
        selectedWords.splice(selectedWords.indexOf(span), 1);
      } else {
        span.classList.add('selected');
        selectedWords.push(span);
      }
    });

    container.appendChild(span);
  });

  const listener = async (e) => {
    if ((e.key === 'e' || e.key === 'Enter') && selectedWords.length > 0) {
      const term = selectedWords.map(w => w.textContent.trim()).join(' ');
      const first = selectedWords[0].getBoundingClientRect();
      await createPopup(term, first.left + window.scrollX, first.top + window.scrollY);

      selectedWords.forEach(span => span.classList.remove('selected'));
      while (selectedWords.length) selectedWords.pop();
      document.removeEventListener('keydown', listener);
    }
  };

  document.addEventListener('keydown', listener);
}

async function createPopup(term, x, y) {
  const popup = document.createElement('div');
  popup.className = 'popup';
  popup.style.left = `${x}px`;
  popup.style.top = `${y}px`;
  popup.style.zIndex = ++zCounter;

  popup.addEventListener('mousedown', () => {
    popup.style.zIndex = ++zCounter;
  });

  const header = document.createElement('div');
  header.className = 'popup-header';
  header.innerHTML = `<strong>${term}</strong>`;

  const buttonGroup = document.createElement('div');

  const minimizeBtn = document.createElement('button');
  minimizeBtn.textContent = '–';
  minimizeBtn.className = 'popup-btn';
  minimizeBtn.onclick = (e) => {
    e.stopPropagation();
    content.style.display = content.style.display === 'none' ? 'block' : 'none';
  };

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '×';
  closeBtn.className = 'popup-btn';
  closeBtn.onclick = (e) => {
    e.stopPropagation();
    popup.remove();
    popupStack = popupStack.filter(p => p !== popup);
  };

  buttonGroup.appendChild(minimizeBtn);
  buttonGroup.appendChild(closeBtn);
  header.appendChild(buttonGroup);

  const content = document.createElement('div');
  content.className = 'popup-content';
  const loader = showLoader(content);

  popup.appendChild(header);
  popup.appendChild(content);
  document.body.appendChild(popup);
  popupStack.push(popup);
  makeDraggable(popup, header);

  try {
    const res = await fetch(`/explain?term=${encodeURIComponent(term)}`);
    const data = await res.json();
    hideLoader(loader);
    content.innerHTML = '';
    displayText(data.response || data.error || 'No explanation available.', content);
  } catch (error) {
    hideLoader(loader);
    content.textContent = 'Unable to load the explanation.';
  }
}

function makeDraggable(popup, dragHandle = popup) {
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  const onMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    popup.style.left = `${e.clientX - offsetX}px`;
    popup.style.top = `${e.clientY - offsetY}px`;
  };

  const onMouseUp = () => {
    isDragging = false;
    popup.style.cursor = 'default';
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  };

  dragHandle.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'BUTTON') return;
    isDragging = true;
    popup.style.zIndex = ++zCounter;
    offsetX = e.clientX - popup.offsetLeft;
    offsetY = e.clientY - popup.offsetTop;
    popup.style.cursor = 'move';

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });
}
