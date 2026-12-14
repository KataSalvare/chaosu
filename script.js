const navToggle = document.querySelector('.nav-toggle');
const mainNav = document.querySelector('.main-nav');
const typeButtons = [...document.querySelectorAll('.join-option')];
const applicationForm = document.querySelector('#application-form');
const formSuccess = document.querySelector('#form-success');
const toast = document.querySelector('#download-toast');
let toastTimer;

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const revealGroups = [
    ['.about .section-kicker, .about-layout, .about-bottom'],
    ['.games .section-kicker, .games-heading, .game-card'],
    ['.experience .section-kicker, .experience-header, .feature-card, .app-showcase'],
    ['.companions .section-kicker, .companions-heading, .companion-card, .companions-link'],
    ['.reviews .section-kicker, .reviews-heading, .review-item'],
    ['.download .section-kicker, .download-heading, .platform-row, .download-note'],
    ['.join .section-kicker, .join-intro, .join-option, .join-aside, .application-form'],
    ['.site-footer .footer-main, .site-footer .footer-legal'],
  ];
  const revealItems = revealGroups.flatMap((group) => [...document.querySelectorAll(group.join(','))]);

  revealItems.forEach((element) => {
    element.dataset.reveal = '';
  });

  document.querySelectorAll('.game-card, .feature-card, .companion-card, .review-item, .platform-row, .join-option').forEach((element) => {
    const siblings = [...element.parentElement.children].filter((sibling) => sibling.hasAttribute('data-reveal'));
    const position = siblings.indexOf(element);
    element.style.setProperty('--item-index', Math.min(position, 6));
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  revealItems.forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) {
      element.classList.add('is-visible');
    } else {
      revealObserver.observe(element);
    }
  });

  document.body.classList.add('motion-ready');

  const heroMotion = [
    '.hero .eyebrow', '.hero h1', '.hero-description', '.hero-actions', '.hero-proof',
    '.mascot-card', '.orbit-one', '.orbit-two', '.art-stamp', '.speed-tag',
  ];
  heroMotion.forEach((selector, index) => {
    const element = document.querySelector(selector);
    if (element) element.style.setProperty('--hero-delay', `${index * 80}ms`);
  });
  document.querySelector('.mascot-card')?.style.setProperty('--hero-delay', '400ms');
  document.querySelector('.orbit-one')?.style.setProperty('--hero-delay', '480ms');
  document.querySelector('.orbit-two')?.style.setProperty('--hero-delay', '560ms');

  document.body.classList.add('hero-motion-ready');
}

const gameLogos = [...document.querySelectorAll('.game-logo img')];
gameLogos.forEach((image) => {
  const showFallback = () => image.closest('.game-card')?.classList.add('is-logo-missing');
  image.addEventListener('error', showFallback, { once: true });
});
window.addEventListener('load', () => {
  gameLogos.forEach((image) => {
    if (image.complete && image.naturalWidth === 0) image.closest('.game-card')?.classList.add('is-logo-missing');
  });
}, { once: true });

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  mainNav.classList.toggle('is-open', !isOpen);
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
  });
});

function setApplicationType(type) {
  const isClub = type === 'club';
  typeButtons.forEach((button) => {
    const selected = button.dataset.type === type;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-selected', String(selected));
  });

  document.querySelectorAll('.companion-only').forEach((field) => {
    field.hidden = isClub;
    field.querySelector('input').required = !isClub;
    field.classList.toggle('field-entering', !isClub);
  });
  document.querySelectorAll('.club-only').forEach((field) => {
    field.hidden = !isClub;
    field.querySelector('input').required = isClub;
    field.classList.toggle('field-entering', isClub);
  });

  applicationForm.elements.applicationType.value = isClub ? '俱乐部入驻' : '陪玩伙伴';
  document.querySelector('#form-title').textContent = isClub ? '俱乐部入驻申请' : '陪玩伙伴申请';
  document.querySelector('#form-eyebrow').textContent = isClub ? 'CLUB APPLICATION' : 'PARTNER APPLICATION';
  document.querySelector('#intro-label').innerHTML = `${isClub ? '俱乐部介绍' : '个人简介'} <i>*</i>`;
  applicationForm.elements.intro.placeholder = isClub
    ? '介绍俱乐部情况、团队特点或申请想法'
    : '介绍一下你自己、擅长的游戏或申请想法';
}

typeButtons.forEach((button) => {
  button.addEventListener('click', () => setApplicationType(button.dataset.type));
});

applicationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!applicationForm.reportValidity()) return;
  applicationForm.querySelectorAll('.form-grid, .form-bottom, .form-heading, input[type="hidden"]').forEach((element) => {
    element.hidden = true;
  });
  formSuccess.hidden = false;
  formSuccess.classList.remove('is-entering');
  requestAnimationFrame(() => formSuccess.classList.add('is-entering'));
});

document.querySelector('#submit-another').addEventListener('click', () => {
  applicationForm.reset();
  setApplicationType('companion');
  applicationForm.querySelectorAll('.form-grid, .form-bottom, .form-heading, input[type="hidden"]').forEach((element) => {
    element.hidden = false;
  });
  formSuccess.hidden = true;
  formSuccess.classList.remove('is-entering');
  applicationForm.elements.applicantName.focus();
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

const downloadDialog = document.querySelector('.download-dialog');
document.querySelector('.download-dialog-close').addEventListener('click', () => downloadDialog.close());

document.querySelectorAll('.platform-row').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    if (link.dataset.qr) {
      const qrImage = downloadDialog.querySelector('img');
      qrImage.src = link.dataset.qr;
      qrImage.alt = `${link.dataset.platform}应用下载二维码`;
      downloadDialog.showModal();
    } else {
      showToast(`${link.dataset.platform} 下载地址即将开放，敬请期待。`);
    }
  });
});

const serviceToggle = document.querySelector('#service-toggle');
const servicePanel = document.querySelector('#service-panel');
const serviceClose = document.querySelector('#service-close');
const serviceBackdrop = document.querySelector('#service-backdrop');
const serviceFrame = document.querySelector('#service-frame');
const mobileServiceLayout = window.matchMedia('(max-width: 700px)');

const legalDialog = document.querySelector('#legal-dialog');
const legalDialogTitle = document.querySelector('#legal-dialog-title');
const legalDialogClose = document.querySelector('#legal-dialog-close');
const legalDialogBackdrop = document.querySelector('.legal-dialog-backdrop');
const legalDialogCard = document.querySelector('.legal-dialog-card');
const legalFrame = document.querySelector('#legal-frame');
let lastLegalOpener = null;

function closeLegalDialog() {
  legalDialog.hidden = true;
  legalFrame.src = 'about:blank';
  document.body.classList.remove('legal-open');
  if (lastLegalOpener) lastLegalOpener.focus();
}

document.querySelectorAll('[data-legal]').forEach((button) => {
  button.addEventListener('click', () => {
    lastLegalOpener = button;
    legalDialogTitle.textContent = button.dataset.title;
    legalFrame.title = button.dataset.title;
    legalFrame.src = button.dataset.legal;
    legalDialog.hidden = false;
    document.body.classList.add('legal-open');
    legalDialogClose.focus();
  });
});

legalDialogClose.addEventListener('click', closeLegalDialog);
legalDialogBackdrop.addEventListener('click', closeLegalDialog);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !legalDialog.hidden) closeLegalDialog();
});

function syncServiceLayout() {
  const isOpen = serviceToggle.getAttribute('aria-expanded') === 'true';
  servicePanel.setAttribute('aria-modal', String(mobileServiceLayout.matches));
  serviceBackdrop.hidden = !isOpen || !mobileServiceLayout.matches;
  document.body.classList.toggle('service-open', isOpen && mobileServiceLayout.matches);
}

function setServiceOpen(isOpen) {
  serviceToggle.setAttribute('aria-expanded', String(isOpen));
  serviceToggle.setAttribute('aria-label', isOpen ? '在线客服已打开' : '打开在线客服');
  servicePanel.hidden = !isOpen;
  servicePanel.classList.toggle('is-opening', isOpen);

  if (isOpen && serviceFrame.src === 'about:blank') {
    serviceFrame.src = serviceFrame.dataset.src;
  }

  syncServiceLayout();
  if (isOpen) serviceClose.focus();
  else serviceToggle.focus();
}

serviceToggle.addEventListener('click', () => {
  setServiceOpen(serviceToggle.getAttribute('aria-expanded') !== 'true');
});
serviceClose.addEventListener('click', () => setServiceOpen(false));
serviceBackdrop.addEventListener('click', () => setServiceOpen(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && serviceToggle.getAttribute('aria-expanded') === 'true') {
    setServiceOpen(false);
  }
});
mobileServiceLayout.addEventListener('change', syncServiceLayout);


const orderDialog = document.querySelector('.order-dialog');
let orderOpener;
const gameServices = {
  '三角洲行动': ['行动护航', '烽火地带陪玩', '地图与撤离教学'],
  '永劫无间': ['三排上分陪练', '振刀连招教学', '娱乐开黑'],
  '绝地求生': ['组队吃鸡陪玩', '排位上分陪练', '枪法与战术教学'],
  '无畏契约': ['排位双排陪练', '特工技巧教学', '娱乐开黑'],
  'Apex': ['排位组队陪练', '英雄与枪法教学', '娱乐开黑'],
  '王者荣耀': ['排位上分陪练', '英雄操作教学', '娱乐开黑'],
  '英雄联盟': ['排位双排陪练', '英雄对线教学', '大乱斗陪玩'],
  '魔兽世界': ['大秘境组队', '团本陪玩', '职业玩法教学'],
  '原神': ['世界探索陪玩', '副本联机', '角色配队指导'],
  '崩坏：星穹铁道': ['日常任务代肝', '模拟宇宙代肝', '角色配队指导'],
  '绝区零': ['日常委托代肝', '空洞探索代肝', '角色配队指导'],
};
function setGameServices(game) {
  const names = gameServices[game] || ['娱乐陪玩', '排位上分', '新手教学'];
  const descriptions = ['一起开启游戏', '根据需求安排', '适合想提升体验的玩家'];
  orderDialog.querySelectorAll('.order-services label').forEach((label, index) => {
    label.querySelector('input').value = names[index];
    label.querySelector('b').textContent = names[index];
    label.querySelector('span small').textContent = descriptions[index];
  });
}

document.querySelectorAll('.order-button').forEach((button) => {
  button.addEventListener('click', () => {
    orderOpener = button;
    setGameServices(button.closest('.companion-card').querySelector('.companion-game').textContent.replace('擅长游戏', '').trim());
    orderDialog.querySelector('.order-person').textContent = button.closest('.companion-card').querySelector('h3').textContent;
    orderDialog.querySelector('input[name="service"]').checked = true;
    orderDialog.showModal();
  });
});
orderDialog.querySelector('.order-close').addEventListener('click', () => orderDialog.close());
orderDialog.addEventListener('click', (event) => { if (event.target === orderDialog) orderDialog.close(); });
orderDialog.addEventListener('close', () => { if (movingToPayment) { movingToPayment = false; return; } orderOpener?.focus(); });

// Game cards open the same service selector as companion cards.
document.querySelectorAll('.game-card').forEach((card) => {
  const openGameOrder = () => {
    orderOpener = card;
    setGameServices(card.querySelector('h3').textContent);
    orderDialog.querySelector('.order-person').textContent = card.querySelector('h3').textContent;
    orderDialog.querySelector('input[name="service"]').checked = true;
    orderDialog.showModal();
  };
  card.addEventListener('click', openGameOrder);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openGameOrder();
    }
  });
});

const paymentDialog = document.querySelector('.payment-dialog');
const accountInput = document.querySelector('#order-account');
const countdownText = document.querySelector('.payment-countdown');
let paymentTimer;
let movingToPayment = false;
orderDialog.querySelector('.order-confirm').addEventListener('click', () => {
  if (!accountInput.value.trim()) {
    accountInput.setCustomValidity('请输入您的区服和账号名称');
    accountInput.reportValidity();
    return;
  }
  const selected = orderDialog.querySelector('input[name="service"]:checked');
  const selectedLabel = selected.closest('label');
  paymentDialog.querySelector('#payment-account').textContent = accountInput.value.trim();
  paymentDialog.querySelector('#payment-service').textContent = selected.value;
  paymentDialog.querySelector('#payment-amount').textContent = selectedLabel.querySelector('strong').textContent.trim();
  movingToPayment = true;
  orderDialog.close();
  paymentDialog.showModal();
  const deadline = Date.now() + 10 * 60 * 1000;
  const updateCountdown = () => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    countdownText.textContent = seconds ? `剩余支付时间 ${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}` : '支付时间已结束';
    if (!seconds) clearInterval(paymentTimer);
  };
  updateCountdown();
  paymentTimer = setInterval(updateCountdown, 1000);
});
accountInput.addEventListener('input', () => accountInput.setCustomValidity(''));
paymentDialog.querySelector('.payment-close').addEventListener('click', () => paymentDialog.close());
paymentDialog.addEventListener('click', (event) => { if (event.target === paymentDialog) paymentDialog.close(); });
paymentDialog.addEventListener('close', () => { clearInterval(paymentTimer); orderOpener?.focus(); });
