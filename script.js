/* =========================================================
   CIMIENTOS DEL FUTURO — LÓGICA INTERACTIVA DE LA REVISTA
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const pages = Array.from(document.querySelectorAll('.magazine-page'));
  const totalPages = pages.length;

  const navButtons = Array.from(document.querySelectorAll('.nav-btn'));
  const gotoTriggers = Array.from(document.querySelectorAll('[data-goto]'));
  const prevBtn = document.getElementById('prevPage');
  const nextBtn = document.getElementById('nextPage');
  const pageCounter = document.getElementById('pageCounter');
  const pageSelect = document.getElementById('pageSelect');
  const progressBar = document.getElementById('readingProgress');

  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const menuToggle = document.getElementById('menuToggle');
  const sidebarClose = document.getElementById('sidebarClose');

  const themeToggle = document.getElementById('themeToggle');
  const fontDec = document.getElementById('fontDec');
  const fontReset = document.getElementById('fontReset');
  const fontInc = document.getElementById('fontInc');
  const printBtn = document.getElementById('printBtn');

  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const tocItems = Array.from(document.querySelectorAll('.toc-item'));

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const zoomableImages = Array.from(document.querySelectorAll('.zoomable'));

  let currentPage = 1;

  // ---------- Utilidad de formato de número (01, 02...) ----------
  const padPage = (n) => String(n).padStart(2, '0');

  // ---------- Mostrar una página específica ----------
  function showPage(pageNumber, updateHash = true) {
    const target = Math.max(1, Math.min(totalPages, Number(pageNumber) || 1));
    currentPage = target;

    pages.forEach((page) => {
      const pNum = Number(page.dataset.page);
      page.classList.toggle('active', pNum === currentPage);
    });

    navButtons.forEach((btn) => {
      const gotoNum = Number(btn.dataset.goto);
      btn.classList.toggle('active', gotoNum === currentPage);
    });

    if (pageCounter) {
      pageCounter.textContent = `Pág. ${padPage(currentPage)} / ${padPage(totalPages)}`;
    }

    if (pageSelect) {
      pageSelect.value = String(currentPage);
    }

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;

    if (updateHash) {
      history.replaceState(null, '', `#pagina-${currentPage}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    updateReadingProgress();
    closeSidebar();
  }

  // ---------- Eventos de navegación ----------
  gotoTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetPage = Number(trigger.dataset.goto);
      if (targetPage) showPage(targetPage);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) showPage(currentPage - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) showPage(currentPage + 1);
    });
  }

  if (pageSelect) {
    pageSelect.addEventListener('change', (e) => {
      showPage(Number(e.target.value));
    });
  }

  // Navegación con flechas del teclado y Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeSidebar();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'SELECT' || activeTag === 'INPUT' || lightbox.classList.contains('open')) {
      return;
    }

    if (e.key === 'ArrowRight' && currentPage < totalPages) {
      showPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft' && currentPage > 1) {
      showPage(currentPage - 1);
    }
  });

  // ---------- Menú lateral móvil ----------
  function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('open');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('open');
  }

  if (menuToggle) menuToggle.addEventListener('click', openSidebar);
  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  // ---------- Barra de progreso de lectura ----------
  function updateReadingProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${percent}%`;
  }

  window.addEventListener('scroll', updateReadingProgress, { passive: true });

  // ---------- Modo claro / oscuro ----------
  const savedTheme = localStorage.getItem('revista_theme') || 'light';
  applyTheme(savedTheme);

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('revista_theme', theme);
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? '☀ Claro' : '☾ Oscuro';
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // ---------- Control de tamaño de tipografía (A- / A / A+) ----------
  let readingSize = parseFloat(localStorage.getItem('revista_font_size')) || 1.08;
  applyFontSize(readingSize);

  function applyFontSize(size) {
    const clamped = Math.max(0.92, Math.min(1.36, Number(size.toFixed(2))));
    readingSize = clamped;
    document.documentElement.style.setProperty('--reading-size', `${clamped}rem`);
    localStorage.setItem('revista_font_size', String(clamped));
  }

  if (fontDec) fontDec.addEventListener('click', () => applyFontSize(readingSize - 0.08));
  if (fontReset) fontReset.addEventListener('click', () => applyFontSize(1.08));
  if (fontInc) fontInc.addEventListener('click', () => applyFontSize(readingSize + 0.08));

  // ---------- Botón Imprimir / Guardar PDF ----------
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // ---------- Filtros por ODS en el Índice ----------
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      tocItems.forEach((item) => {
        const ods = item.dataset.ods;
        const shouldShow = filter === 'all' || ods === filter;
        item.classList.toggle('hidden', !shouldShow);
      });
    });
  });

  // ---------- Visor de imágenes ampliadas (Lightbox) ----------
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Ilustración editorial';
    lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  zoomableImages.forEach((img) => {
    img.addEventListener('click', () => {
      const figure = img.closest('figure');
      const captionEl = figure ? figure.querySelector('figcaption span:first-child') : null;
      const caption = captionEl ? captionEl.textContent.trim() : img.alt;
      openLightbox(img.src, caption);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // ---------- Cargar página inicial desde hash URL si existe ----------
  function initFromHash() {
    const match = window.location.hash.match(/^#pagina-(\d+)$/);
    if (match) {
      showPage(Number(match[1]), false);
    } else {
      showPage(1, false);
    }
  }

  window.addEventListener('hashchange', initFromHash);
  initFromHash();
});