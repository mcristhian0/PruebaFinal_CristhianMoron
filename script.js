const $ = (sel)=>document.querySelector(sel);
const $$ = (sel)=>document.querySelectorAll(sel);

const form = $('#form');
const nombre = $('#nombre');
const correo = $('#correo');
const pass = $('#pass');
const pais = $('#pais');

const errNombre = $('#err-nombre');
const errCorreo = $('#err-correo');
const errPass   = $('#err-pass');
const errPais   = $('#err-pais');

const tbody = $('#tbody');
const vacio = $('#vacio');
const limpiarBtn = $('#limpiar');

const burger = $('#burger');
const menu = $('#menu');
const modeBtn = $('#mode');

let usuarios = [];

// Persistencia local 
const load = () => {
  try{
    const raw = localStorage.getItem('usuarios-minimal-2025');
    usuarios = raw ? JSON.parse(raw) : [];
  }catch{ usuarios = []; }
};
const save = () => localStorage.setItem('usuarios-minimal-2025', JSON.stringify(usuarios));


let vueApp, vueCount;
const initVue = () => {
  const { createApp, ref } = window.Vue;
  vueCount = ref(usuarios.length);
  vueApp = createApp({
    setup(){ return { total: vueCount }; }
  });
  vueApp.mount('#users-badge');
};
const refreshVue = () => { if (vueCount) vueCount.value = usuarios.length; };


const render = () => {
  tbody.innerHTML = '';
  if (!usuarios.length) {
    vacio.style.display = 'block';
  } else {
    vacio.style.display = 'none';
    usuarios.forEach(u=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.nombre}</td>
        <td>${u.correo}</td>
        <td>${u.pais}</td>
      `;
      tbody.appendChild(tr);
    });
  }
  refreshVue();
};

// ====== Validaciones en vivo ======
const isEmail = (v)=> /@/.test(String(v || '').trim());
const validate = () => {
  let ok = true;

  if(!nombre.value.trim()){
    errNombre.textContent = 'Ingresa tu nombre completo.'; ok=false;
  } else { errNombre.textContent = ''; }

  if(!correo.value.trim()){
    errCorreo.textContent = 'Ingresa tu correo.'; ok=false;
  } else if(!isEmail(correo.value)){
    errCorreo.textContent = 'El correo debe contener “@”.'; ok=false;
  } else { errCorreo.textContent = ''; }

  if(!pass.value.trim()){
    errPass.textContent = 'Ingresa tu contraseña.'; ok=false;
  } else if(pass.value.length < 6){
    errPass.textContent = 'Mínimo 6 caracteres.'; ok=false;
  } else { errPass.textContent = ''; }

  if(!pais.value.trim()){
    errPais.textContent = 'Selecciona un país.'; ok=false;
  } else { errPais.textContent = ''; }

  return ok;
};

[nombre, correo, pass, pais].forEach(el=>{
  el.addEventListener('input', validate);
  el.addEventListener('blur', validate);
});


form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const ok = validate();
  if(!ok){
    Swal.fire({
      icon: 'error',
      title: 'Corrige los campos',
      text: 'Revisa los mensajes debajo de cada input.',
      confirmButtonText: 'Entendido',
      customClass: { popup: 'swal2-rounded' }
    });
    return;
  }

  const nuevo = {
    nombre: nombre.value.trim(),
    correo: correo.value.trim(),
    pass: pass.value, 
    pais: pais.value
  };
  usuarios.push(nuevo);
  save();
  render();

  form.reset();
  validate();

  Swal.fire({
    icon: 'success',
    title: 'Usuario registrado',
    text: 'Se agregó a la lista correctamente.',
    timer: 1600,
    showConfirmButton: false,
    customClass: { popup: 'swal2-rounded' }
  });
});

limpiarBtn.addEventListener('click', ()=>{
  form.reset();
  validate();
  Swal.fire({
    icon: 'info',
    title: 'Formulario limpio',
    timer: 1000,
    showConfirmButton: false,
    customClass: { popup: 'swal2-rounded' }
  });
});

// Scroll reveal 
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, {threshold:.12, rootMargin:'0px 0px -10% 0px'});
$$('.reveal').forEach(el=>io.observe(el));


const pxElems = [...$$('[data-parallax]')];
const onScroll = ()=>{
  const y = window.scrollY || 0;
  pxElems.forEach(el=>{
    const sp = parseFloat(el.dataset.parallax || 0.08);
    el.style.setProperty('--py', `${Math.round(y*sp)}px`);
    el.classList.add('parallax');
  });
};
document.addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Menú móvil 
burger.addEventListener('click', ()=>{
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
});

// Modo oscuro 
const setMode = (dark)=> {
  document.documentElement.classList.toggle('dark', !!dark);
  localStorage.setItem('minimal-mode-dark', dark ? '1' : '0');
  modeBtn.textContent = dark ? '☀︎' : '☾';
};
modeBtn.addEventListener('click', ()=>{
  const dark = !document.documentElement.classList.contains('dark');
  setMode(dark);
});


(() => {
  // tema
  const darkSaved = localStorage.getItem('minimal-mode-dark') === '1';
  setMode(darkSaved);


  load();
  render();

  initVue();

  
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

    document.removeEventListener('scroll', onScroll, {passive:true});
  }
})();
