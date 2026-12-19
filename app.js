/* ===== Configuración de contacto =====
   EMAIL: correo que recibe las consultas.
   WHATSAPP: número en formato internacional sin "+" ni espacios (ej. 5492804123456).
   Si WHATSAPP queda vacío, los botones de WhatsApp se ocultan. */
const CONFIG = {
  EMAIL: 'parz1val93@proton.me',
  WHATSAPP: '',
  BRAND: 'Bastión'
};

const SERVICES = {
  'Hogar': [
    'Página web', 'Programa a medida', 'Red y Wi-Fi seguras', 'Protección de cuentas',
    'Puesta a punto de equipos', 'Copias de seguridad', 'Taller de prevención de estafas',
    'Plan Esencial', 'Plan Familia protegida', 'Plan Emprendedor'
  ],
  'Empresa / Estado': [
    'Políticas de seguridad', 'Capacitación y concientización', 'Sitio web institucional',
    'Software a medida', 'Evaluación de vulnerabilidades', 'Respuesta a incidentes y continuidad',
    'Redes e infraestructura', 'Gestión de identidades y accesos', 'Respaldo y recuperación',
    'Asesoramiento en compras de TI', 'Monitoreo y mesa de ayuda', 'Cumplimiento y auditorías',
    'Abono de mantenimiento'
  ],
  'General': ['Consulta inicial', 'Chequeo de seguridad', 'Otro']
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Utilidades de contacto ---------- */
const mailUrl = (subject, body = '') =>
  `mailto:${CONFIG.EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
const waUrl = (text) => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(text)}`;

function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('is-on'), 2600);
}

function openExternal(url) {
  if (url.startsWith('mailto:')) { window.location.href = url; }
  else { window.open(url, '_blank', 'noopener'); }
}

/* Enlaces directos de correo y WhatsApp */
$$('[data-mail]').forEach(a => {
  a.href = mailUrl(a.dataset.subject || `Consulta – ${CONFIG.BRAND}`);
});
if (CONFIG.WHATSAPP) {
  $$('.js-wa').forEach(el => (el.hidden = false));
  $$('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.text || 'Hola'); a.target = '_blank'; a.rel = 'noopener'; });
}
$$('.js-email-text').forEach(el => (el.textContent = CONFIG.EMAIL));

/* Copiar correo */
$$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(CONFIG.EMAIL);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = CONFIG.EMAIL; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
  }
  btn.textContent = 'Copiado';
  toast('Correo copiado al portapapeles');
  setTimeout(() => (btn.textContent = 'Copiar'), 2000);
}));

/* ---------- Menú móvil ---------- */
const menuBtn = $('#menuBtn');
const nav = $('#nav');
function closeMenu() { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menú'); }
menuBtn.addEventListener('click', () => {
  const open = !nav.classList.contains('is-open');
  nav.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
$$('#nav a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* Encabezado con borde al desplazarse */
const header = $('.header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- Pestañas de ramas ---------- */
const tabs = $$('[data-tab]');
function selectBranch(id, focus = false) {
  tabs.forEach(t => {
    const on = t.dataset.tab === id;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
    document.getElementById(t.dataset.tab).hidden = !on;
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectBranch(t.dataset.tab));
  t.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      selectBranch(n.dataset.tab, true);
    }
  });
});
$$('[data-branch-link]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  selectBranch(a.dataset.branchLink);
  $('#servicios').scrollIntoView({ behavior: 'smooth' });
}));
if (location.hash === '#empresa') selectBranch('empresa');

/* ---------- Formulario ---------- */
const form = $('#contactForm');
const serviceSel = $('#f-service');
const status = $('#formStatus');

function fillServices(branch, selected) {
  const list = SERVICES[branch] || SERVICES.General;
  serviceSel.innerHTML = list.map(s => `<option${s === selected ? ' selected' : ''}>${s}</option>`).join('');
  if (selected && !list.includes(selected)) {
    serviceSel.insertAdjacentHTML('afterbegin', `<option selected>${selected}</option>`);
  }
}
fillServices('Hogar');
$$('input[name="branch"]', form).forEach(r => r.addEventListener('change', () => fillServices(r.value)));

/* Botones "Consultar" / "Quiero este plan": preseleccionan rama y servicio */
$$('[data-contact]').forEach(btn => btn.addEventListener('click', e => {
  e.preventDefault();
  const branch = btn.dataset.branch || 'General';
  const service = btn.dataset.service || '';
  const radio = $(`input[name="branch"][value="${branch}"]`, form);
  if (radio) radio.checked = true;
  fillServices(branch, service);
  $('#contacto').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => $('#f-name').focus({ preventScroll: true }), 500);
  status.classList.remove('is-error');
  status.textContent = service ? `Seleccionaste: ${service}` : '';
}));

function validate() {
  let ok = true;
  ['#f-name', '#f-email', '#f-msg'].forEach(sel => {
    const el = $(sel);
    const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
    el.setAttribute('aria-invalid', String(bad));
    if (bad) ok = false;
  });
  if (!ok) {
    status.classList.add('is-error');
    status.textContent = 'Revisá los campos marcados: nombre, correo válido y mensaje.';
    $('[aria-invalid="true"]', form)?.focus();
  }
  return ok;
}
$$('input, textarea', form).forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));

function compose() {
  const d = new FormData(form);
  const branch = d.get('branch');
  const service = d.get('service');
  const subject = `[${branch}] ${service} – ${d.get('name').trim()}`;
  const body =
`Nombre: ${d.get('name').trim()}
Correo: ${d.get('email').trim()}
Tipo de cliente: ${branch}
Servicio: ${service}

${d.get('message').trim()}`;
  return { subject, body };
}

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate()) return;
  const { subject, body } = compose();
  openExternal(mailUrl(subject, body));
  status.classList.remove('is-error');
  status.textContent = 'Abrimos tu aplicación de correo con el mensaje listo. Solo falta presionar Enviar.';
});
$('[data-send="wa"]', form).addEventListener('click', () => {
  if (!validate()) return;
  const { subject, body } = compose();
  openExternal(waUrl(`${subject}\n\n${body}`));
  status.classList.remove('is-error');
  status.textContent = 'Abrimos WhatsApp con tu consulta.';
});
