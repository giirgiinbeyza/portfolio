/* =====================================================
   BEYZA GİRGİN — KİŞİSEL PORTFOLYO
   script.js

   BÖLÜMLER:
   1. DOM Referansları
   2. enterPortfolio()  — karşılama → portfolyo geçişi
   3. showView()        — view değiştirme motoru
   4. setActiveNavLink()
   5. Dropdown mantığı
   6. Hamburger menü
   7. Browser geri/ileri (popstate)
   8. İlk yükleme (init)
===================================================== */


/* ─────────────────────────────────────────────────
   1. DOM REFERANSLARI
───────────────────────────────────────────────────── */
const welcomeScreen        = document.getElementById('welcomeScreen');
const welcomeCta           = document.getElementById('welcomeCta');
const navbar               = document.getElementById('navbar');
const viewContainer        = document.getElementById('viewContainer');
const siteFooter           = document.getElementById('siteFooter');

const allViews             = document.querySelectorAll('.view');
const allNavBtns           = document.querySelectorAll('[data-view]');

const portfolyoBtn         = document.getElementById('portfolyoBtn');
const portfolyoDropdownWrap = document.getElementById('portfolyoDropdownWrap');
const dropdownMenu         = document.getElementById('dropdownMenu');
const dropdownItems        = document.querySelectorAll('.dropdown-item');

const hamburger            = document.getElementById('hamburger');
const navLinks             = document.getElementById('navLinks');

// Portfolyo kapsamındaki view'ler (navbar'da tek dropdown altında)
const ALL_VIEWS = [
  'hakkimda', 'deneyimler', 'liderlik',
  'projeler', 'yetkinlikler', 'iletisim', 'referanslar'
];

const DEFAULT_VIEW = 'hakkimda';

// Karşılama ekranından geçildi mi?
let portfolioEntered = false;


/* ─────────────────────────────────────────────────
   2. enterPortfolio()
   
   Karşılama ekranından portfolyoya geçiş.
   
   Adımlar:
   a) Karşılama ekranına .hiding class ekle → CSS opacity:0 animasyonu
   b) Animasyon bitince (500ms) karşılama ekranını tamamen gizle
   c) Navbar, view-container, footer'ı göster
   d) Başlangıç view'ini aç (hash varsa o, yoksa hakkimda)
───────────────────────────────────────────────────── */
function enterPortfolio(targetView) {
  if (portfolioEntered) return;
  portfolioEntered = true;

  // a) Karşılama ekranı kaybolmaya başlar (CSS transition)
  welcomeScreen.classList.add('hiding');

  // b) Animasyon bitince (style.css'te --t-slow: 0.5s)
  setTimeout(() => {
    welcomeScreen.hidden = true;

    // c) Portfolyo elementleri görünür
    navbar.hidden       = false;
    viewContainer.hidden = false;
    siteFooter.hidden   = false;

    // d) İlgili view'i aç
    const view = targetView || DEFAULT_VIEW;
    showView(view, false);
    history.replaceState({ view, portfolioEntered: true }, '', `#${view}`);

  }, 500); // CSS animasyonuyla eşleşmeli
}


/* ─────────────────────────────────────────────────
   3. showView(viewName, pushHistory)
   
   SPA'nın kalbi. Sadece bir view'i gösterir.
   
   @param {string}  viewName     - Gösterilecek view
   @param {boolean} pushHistory  - URL geçmişine eklensin mi?
───────────────────────────────────────────────────── */
function showView(viewName, pushHistory = true) {

  // Geçersiz view adı kontrolü
  if (!ALL_VIEWS.includes(viewName)) {
    console.warn(`Geçersiz view: "${viewName}"`);
    viewName = DEFAULT_VIEW;
  }

  // Tüm view'leri gizle
  allViews.forEach(v => {
    v.classList.remove('active');
    v.hidden = true;
  });

  // Hedef view'i göster
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.hidden = false;
    // requestAnimationFrame: hidden kaldırılıp
    // bir render döngüsü sonra .active eklenir → CSS animasyonu tetiklenir
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        target.classList.add('active');
      });
    });
  }

  // URL güncelle
  if (pushHistory) {
    history.pushState({ view: viewName, portfolioEntered: true }, '', `#${viewName}`);
  }

  // Navbar aktif linkini güncelle
  setActiveNavLink(viewName);

  // Dropdown ve mobil menüyü kapat
  closeDropdown();
  closeMobileMenu();
}


/* ─────────────────────────────────────────────────
   4. setActiveNavLink(viewName)
   
   Tüm görünümler "Portfolyo" dropdown'ı altında
   olduğu için sadece Portfolyo butonunu aktif yapıyoruz.
   Ayrıca aktif dropdown item'ını da işaretliyoruz.
───────────────────────────────────────────────────── */
function setActiveNavLink(viewName) {
  // Portfolyo butonunu her zaman aktif göster (tüm view'ler onun altında)
  portfolyoBtn.classList.add('active');

  // Dropdown item'larından aktif olanı işaretle
  dropdownItems.forEach(item => {
    if (item.dataset.view === viewName) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}


/* ─────────────────────────────────────────────────
   5. DROPDOWN MANTIĞI
───────────────────────────────────────────────────── */
function openDropdown() {
  portfolyoDropdownWrap.classList.add('open');
  portfolyoBtn.setAttribute('aria-expanded', 'true');
}

function closeDropdown() {
  portfolyoDropdownWrap.classList.remove('open');
  portfolyoBtn.setAttribute('aria-expanded', 'false');
}

// Portfolyo butonuna tıkla → dropdown aç/kapat
portfolyoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (portfolyoDropdownWrap.classList.contains('open')) {
    closeDropdown();
  } else {
    openDropdown();
  }
});

// Dropdown dışına tıklayınca kapat
document.addEventListener('click', (e) => {
  if (!portfolyoDropdownWrap.contains(e.target)) {
    closeDropdown();
  }
});

// Dropdown item'larına tıklanınca view değiştir
dropdownItems.forEach(item => {
  item.addEventListener('click', () => {
    const viewName = item.dataset.view;
    if (viewName) showView(viewName);
  });
});

// Escape tuşu
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDropdown();
    closeMobileMenu();
  }
});


/* ─────────────────────────────────────────────────
   6. HAMBURGER MENÜ (MOBİL)
───────────────────────────────────────────────────── */
function openMobileMenu() {
  navLinks.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
}

function closeMobileMenu() {
  navLinks.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}

hamburger.addEventListener('click', (e) => {
  e.stopPropagation();
  if (navLinks.classList.contains('open')) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

// Menü dışına tıklayınca kapat
document.addEventListener('click', (e) => {
  if (
    navLinks.classList.contains('open') &&
    !navLinks.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    closeMobileMenu();
  }
});

// Nav logo tıklaması
document.querySelector('.nav-logo')?.addEventListener('click', () => {
  showView('hakkimda');
});


/* ─────────────────────────────────────────────────
   7. BROWSER GERİ/İLERİ (popstate)
   
   Kullanıcı geri/ileri tuşuna basınca:
   - history.state'ten view adını oku
   - Portfolyoya girilmişse view'i değiştir
   - Girilmemişse karşılama ekranına dön
───────────────────────────────────────────────────── */
window.addEventListener('popstate', (e) => {
  const state = e.state;

  if (state?.portfolioEntered) {
    // Portfolyo içinde: view değiştir
    if (!portfolioEntered) {
      // Portfolyoya girmeden geri geldik, tekrar enterPortfolio çalıştır
      enterPortfolio(state.view);
    } else {
      showView(state.view || DEFAULT_VIEW, false);
    }
  } else {
    // Karşılama ekranına dön
    if (portfolioEntered) {
      portfolioEntered = false;
      navbar.hidden        = true;
      viewContainer.hidden = true;
      siteFooter.hidden    = true;
      welcomeScreen.hidden = false;
      welcomeScreen.classList.remove('hiding');
    }
  }
});


/* ─────────────────────────────────────────────────
   8. İLK YÜKLEME (init)
   
   Sayfa açılınca:
   - URL'de hash VE portfolyoEntered state'i varsa → direkt portfolyo aç
   - Yoksa → karşılama ekranını göster, CTA butonunu bekle
───────────────────────────────────────────────────── */
(function init() {

  const hash = window.location.hash.replace('#', '').trim();
  const hasValidHash = hash && ALL_VIEWS.includes(hash);

  // "Portfolyoyu Keşfet" butonuna tıklama
  welcomeCta.addEventListener('click', () => {
    enterPortfolio(DEFAULT_VIEW);
  });

  // URL'de geçerli bir hash varsa direkt aç
  // (Birisi sana link gönderdi ve o linkle geldi)
  if (hasValidHash) {
    enterPortfolio(hash);
  }
  // Yoksa: karşılama ekranı zaten görünür (HTML'de hidden yok)

})();
/* ======================================
   PROJE SLIDER
====================================== */

const projectImages = {

  bom: [
    "images/bom.png",
    "images/bom2.png",

  ],

  erp: [
    "images/erp1.png",
    "images/erp2.png",
    "images/erp3.png"

  ],

  vivafem: [
    "images/vivafem.png",
  ]
};

const modal = document.getElementById("projectModal");
const sliderImage = document.getElementById("sliderImage");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const closeModal = document.getElementById("closeModal");

let currentProject = [];
let currentIndex = 0;

document.querySelectorAll(".project-card").forEach(card => {

  card.addEventListener("click", () => {

    const projectName = card.dataset.project;

    currentProject = projectImages[projectName];

    currentIndex = 0;

    sliderImage.src = currentProject[currentIndex];

    modal.classList.add("active");
  });
});

nextBtn.addEventListener("click", () => {

  currentIndex++;

  if(currentIndex >= currentProject.length){
    currentIndex = 0;
  }

  sliderImage.src = currentProject[currentIndex];
});

prevBtn.addEventListener("click", () => {

  currentIndex--;

  if(currentIndex < 0){
    currentIndex = currentProject.length - 1;
  }

  sliderImage.src = currentProject[currentIndex];
});

closeModal.addEventListener("click", () => {
  modal.classList.remove("active");
});

modal.addEventListener("click", (e) => {

  if(e.target === modal){
    modal.classList.remove("active");
  }
});
