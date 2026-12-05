(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('contactStatus');
  const message = form.elements.message;
  const count = document.getElementById('messageCount');
  const topicButtons = [...document.querySelectorAll('[data-topic]')];
  for (const button of topicButtons) button.addEventListener('click', () => {
    form.elements.topic.value = button.dataset.topic;
    for (const topic of topicButtons) topic.setAttribute('aria-pressed', String(topic === button));
  });
  message.addEventListener('input', () => { count.textContent = `${message.value.length} / 4000`; });

  function draft() {
    if (!form.reportValidity()) return null;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    const text = String(data.get('message')).trim();
    if (!name || !text) {
      status.textContent = 'Please enter your name and a message.';
      (!name ? form.elements.name : message).focus();
      return null;
    }
    return {
      subject: `${data.get('topic')} · ${data.get('brand')}`,
      body: `From: ${name} (${data.get('email')})\nBrand: ${data.get('brand')}\nTopic: ${data.get('topic')}\n\n${text}`,
    };
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = draft();
    if (!value) return;
    status.textContent = 'Opening an email draft. Nothing has been sent. If your email app does not open, use Copy message.';
    // Retains the existing email-client handoff; there is no website mail service.
    location.href = 'mailto:isaacadigunoluwole@gmail.com?subject=' + encodeURIComponent(value.subject) + '&body=' + encodeURIComponent(value.body);
  });
  document.getElementById('copyMessage').addEventListener('click', async () => {
    const value = draft();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(`${value.subject}\n\n${value.body}`);
      status.textContent = 'Message copied. Choose a contact channel in the footer to send it.';
    } catch {
      status.textContent = 'Clipboard access is unavailable. Select and copy the message below.';
      let fallback = document.getElementById('contactCopyFallback');
      if (!fallback) {
        fallback = document.createElement('textarea');
        fallback.id = 'contactCopyFallback';
        fallback.readOnly = true;
        fallback.setAttribute('aria-label', 'Prepared message to copy');
        status.after(fallback);
      }
      fallback.value = `${value.subject}\n\n${value.body}`;
      fallback.focus();
      fallback.select();
    }
  });
})();
