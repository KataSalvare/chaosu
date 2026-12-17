const navToggle = document.querySelector('.nav-toggle');
const mainNav = document.querySelector('.main-nav');
const typeButtons = [...document.querySelectorAll('.join-option')];
const applicationForm = document.querySelector('#application-form');
const formSuccess = document.querySelector('#form-success');
const toast = document.querySelector('#download-toast');
let toastTimer;

const backTop = document.querySelector('.back-top');
const syncBackTop = () => {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const threshold = Math.min(window.innerHeight, maxScroll * 0.8);
  backTop.hidden = window.scrollY <= 0 || window.scrollY < threshold;
};
window.addEventListener('scroll', syncBackTop, { passive: true });
window.addEventListener('resize', syncBackTop);
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
syncBackTop();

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

applicationForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!applicationForm.reportValidity()) return;
  applicationForm.querySelectorAll('.form-grid, .form-bottom, .form-heading, input[type="hidden"]').forEach((element) => {
    element.hidden = true;
  });
  formSuccess.hidden = false;
  formSuccess.classList.remove('is-entering');
  requestAnimationFrame(() => formSuccess.classList.add('is-entering'));
});

document.querySelector('#submit-another')?.addEventListener('click', () => {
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

document.querySelectorAll('.platform-row[href="#download"]').forEach((link) => {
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

let serviceSdkPromise;
let servicePanelObserver;
let serviceOpenTimer;
const serviceLabel = serviceToggle.querySelector('span');

function setServiceLoading(loading) {
  serviceToggle.disabled = loading;
  serviceLabel.textContent = loading ? '正在连接…' : '在线客服';
  serviceToggle.setAttribute('aria-busy', String(loading));
}

function watchServicePanel() {
  const panel = document.querySelector('#YSF-PANEL-INFO, #YSF-PANEL-CORPINFO, #YSF-PANEL-MOBILE');
  if (!panel) return;
  if (panel.id === 'YSF-PANEL-MOBILE' && !panel.querySelector('.service-mobile-close')) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'service-mobile-close';
    close.setAttribute('aria-label', '关闭在线客服');
    close.textContent = '关闭 ×';
    // The SDK handles clicks on the mobile backdrop to close its panel.
    panel.appendChild(close);
  }
  if (servicePanelObserver) servicePanelObserver.disconnect();
  const sync = () => {
    const isOpen = panel.dataset.switch === '1' && panel.classList.contains('ysf-chat-layeropen');
    serviceToggle.hidden = isOpen;
    serviceToggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      clearTimeout(serviceOpenTimer);
      setServiceLoading(false);
    }
  };
  servicePanelObserver = new MutationObserver(sync);
  servicePanelObserver.observe(panel, { attributes: true, attributeFilter: ['data-switch', 'class'] });
  sync();
}

function loadServiceSdk() {
  if (!serviceSdkPromise) {
    serviceSdkPromise = import('./assets/vendor/qiyu-web-sdk-1.2.0.js?v=fac2f17fb6b7')
      .then(({ default: YSF }) => YSF.init('ea7438647448ee2ebb1f0ec7e9402c2c', { hidden: 1 }))
      .catch((error) => {
        serviceSdkPromise = null;
        throw error;
      });
  }
  return serviceSdkPromise;
}

const isMobileDevice = /iPhone|iPad|iPod|iOS|Android|OpenHarmony/i.test(navigator.userAgent) && !(/OpenHarmony/i.test(navigator.userAgent) && /\bPC\b/i.test(navigator.userAgent));
const useMobileService = () => isMobileDevice || window.matchMedia('(max-width: 700px)').matches;
const mobileServicePanel = document.querySelector('#service-panel');
const mobileServiceBackdrop = document.querySelector('#service-backdrop');
const mobileServiceFrame = document.querySelector('#service-frame');
function closeMobileService() {
  mobileServicePanel.hidden = true;
  mobileServiceBackdrop.hidden = true;
  document.body.classList.remove('service-open', 'service-narrow-desktop');
  serviceToggle.hidden = false;
  serviceToggle.setAttribute('aria-expanded', 'false');
  serviceToggle.focus();
}
document.querySelector('#service-close').addEventListener('click', closeMobileService);
mobileServiceBackdrop.addEventListener('click', closeMobileService);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileServicePanel.hidden) closeMobileService();
});

// Start loading ahead of the first click; retry on demand if initialization fails.
if (!useMobileService()) loadServiceSdk().catch(() => {});

serviceToggle.addEventListener('click', async () => {
  if (useMobileService()) {
    if (mobileServiceFrame.getAttribute('src') === 'about:blank') mobileServiceFrame.src = mobileServiceFrame.dataset.src;
    mobileServicePanel.hidden = false;
    mobileServiceBackdrop.hidden = false;
    document.body.classList.add('service-open');
    document.body.classList.toggle('service-narrow-desktop', !isMobileDevice);
    serviceToggle.hidden = true;
    serviceToggle.setAttribute('aria-expanded', 'true');
    document.querySelector('#service-close').focus();
    return;
  }
  setServiceLoading(true);
  try {
    const ysf = await loadServiceSdk();
    watchServicePanel();
    serviceOpenTimer = window.setTimeout(() => {
      setServiceLoading(false);
      showToast('在线客服连接较慢，请稍后重试。');
    }, 20000);
    ysf('open', {}, 'layer');
  } catch (error) {
    clearTimeout(serviceOpenTimer);
    setServiceLoading(false);
    console.error('在线客服加载失败', error);
    showToast('在线客服暂时无法连接，请稍后重试。');
  }
});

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
