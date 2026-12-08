// Client brief pages: send the form to Web3Forms, show progress and the thank-you message,
// and show the "updated details" box only when the client says Google Maps is out of date.
(() => {
  const form = document.querySelector('[data-brief]');
  if (!form) return;
  const done = document.querySelector('[data-brief-done]');
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.brief__status');

  // Google Maps check: reveal and require the updates box on "No, I have updates".
  const updatesWrap = document.getElementById('f-maps-updates-wrap');
  const updates = document.getElementById('f-maps-updates');
  const syncUpdates = () => {
    const picked = form.querySelector('input[name="Google Maps details accurate"]:checked');
    const show = !!picked && picked.value.startsWith('No');
    if (!updatesWrap || !updates) return;
    updatesWrap.hidden = !show;
    updates.required = show;
    if (!show) updates.value = '';
  };
  form.addEventListener('change', (e) => {
    if (e.target.name === 'Google Maps details accurate') syncUpdates();
    // Clear a group's error as soon as the client answers it.
    const group = e.target.closest('.field--group');
    if (group) group.classList.remove('is-invalid');
    if (e.target.classList.contains('field__input')) e.target.closest('.field')?.classList.remove('is-invalid');
  });
  syncUpdates();

  // Mark what is missing, focus the first gap, and say how many are left.
  const check = () => {
    let first = null;
    let missing = 0;
    form.querySelectorAll('.field__input').forEach((input) => {
      const wrap = input.closest('.field');
      if (wrap.hidden) return;
      const ok = input.checkValidity();
      wrap.classList.toggle('is-invalid', !ok);
      if (!ok) { missing++; first ??= input; }
    });
    form.querySelectorAll('.field--group').forEach((group) => {
      if (group.hidden) return;
      const inputs = [...group.querySelectorAll('input')];
      const required = inputs.some((i) => i.required) || group.hasAttribute('data-required-group');
      const ok = !required || inputs.some((i) => i.checked);
      group.classList.toggle('is-invalid', !ok);
      group.querySelector('.field__error').textContent = ok ? '' : 'Please choose one.';
      if (!ok) { missing++; first ??= inputs[0]; }
    });
    if (first) first.focus();
    return missing;
  };

  const setBusy = (busy) => {
    button.disabled = busy;
    button.classList.toggle('is-busy', busy);
    button.textContent = busy ? 'Sending…' : button.dataset.label;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const missing = check();
    if (missing) {
      status.textContent = missing === 1 ? 'One required answer is missing.' : `${missing} required answers are missing.`;
      return;
    }
    // A ticked honeypot means a bot: pretend it worked and send nothing.
    if (form.querySelector('input[name="botcheck"]').checked) {
      form.hidden = true;
      done.hidden = false;
      return;
    }
    setBusy(true);
    try {
      const data = Object.fromEntries(
        [...new FormData(form).entries()].filter(([k, v]) => k !== 'botcheck' && String(v).trim() !== ''),
      );
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || `HTTP ${res.status}`);
      form.hidden = true;
      done.hidden = false;
      done.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setBusy(false);
      status.textContent =
        'The brief did not send. Please try again in a minute, or email your answers to hello@voroninastudio.com.';
    }
  });
})();
