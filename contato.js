(() => {
  const form = document.querySelector('form');
  const fields = form.elements;
  const status = document.querySelector('#status');
  const draft = document.querySelector('#draft');
  const scenes = document.querySelectorAll('.visual img');
  const initial = status.textContent;
  const destination = document.querySelector('address a[href^="mailto:"]').href;

  function update() {
    const phone = fields.retorno.value === 'Telefone';
    for (const input of [fields.telefone, fields.email]) {
      const active = (input === fields.telefone) === phone;
      input.disabled = !active;
      input.required = active;
      input.closest('label').hidden = !active;
    }
    scenes.forEach((img,i) => img.classList.toggle('active',i === fields.assunto.selectedIndex));
  }
  function validate() {
    const tel = fields.telefone.value.trim();
    const valid = /^[+()0-9.\s-]+$/.test(tel) && /^([0-9]{10,11}|55[0-9]{10,11})$/.test(tel.replace(/\D/g,''));
    fields.telefone.setCustomValidity(tel && !valid ? 'Confira o número e inclua o DDD.' : '');
    const text = fields.mensagem.value;
    fields.mensagem.setCustomValidity(text && !text.trim() ? 'Escreva sua mensagem.' : '');
  }
  function message() {
    const data = new FormData(form);
    const channel = data.get('retorno');
    const lines = [
      'Olá, gostaria de conversar com a Sênior.',
      '', data.get('mensagem').trim(), '',
      'Nome: ' + data.get('nome').trim(),
      'Empresa: ' + data.get('empresa').trim(),
      'Retorno por ' + channel.toLowerCase() + ': ' + (data.get('email') || data.get('telefone')).trim()
    ];
    if (data.get('assunto')) lines.push('Assunto: ' + data.get('assunto'));
    return lines.join('\r\n');
  }
  form.addEventListener('input', () => {
    draft.hidden = true;
    status.textContent = initial;
    validate();
  });
  form.addEventListener('change',update);
  form.addEventListener('submit',event => {
    event.preventDefault();
    const subject = fields.assunto.value || 'Primeira conversa';
    status.textContent = 'Confirme o envio no aplicativo de e-mail. Se ele não abrir, copie a mensagem e envie para seniorconsultoresprsc@gmail.com.';
    location.href = destination + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message());
  });
  document.querySelector('#copy').onclick = async () => {
    if (!form.reportValidity()) return;
    const text = message();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Mensagem copiada. Cole no WhatsApp ou no seu e-mail para enviar.';
    } catch {
      draft.value = text;
      draft.hidden = false;
      draft.select();
      status.textContent = 'Copie o texto selecionado e envie pelo WhatsApp ou e-mail.';
    }
  };
  window.addEventListener('pageshow',update);
  update();
  form.hidden = false;
})();
