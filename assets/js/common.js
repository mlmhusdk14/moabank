/**
 * 공통 스크립트 (LAY-01)
 * - 2-08·09 글자 크기 / 2-10 고대비 (localStorage 저장)
 * - 4-01 GNB 2차 메뉴 / 4-04 검색 / 4-06 전체메뉴
 * - 2-03~05 로그인 상태 · 세션 타이머 / MOD-01 세션 만료 모달
 */
(function () {
  'use strict';

  var html = document.documentElement;
  var body = document.body;
  var live = document.getElementById('liveRegion');

  // 화면낭독기 안내
  function announce(msg) {
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 50);
  }

  // 공통 포맷 (설계서 "공통 표시 형식")
  window.MoaFormat = {
    money: function (n) { return n.toLocaleString('ko-KR') + '원'; },
    rate: function (n) { return n.toFixed(2) + '%'; },
    acctNo: function (s) { return s.slice(0, 3) + '-****-' + s.slice(-4); },
    dateTime: function (iso) {
      var d = iso.slice(0, 10).replace(/-/g, '.');
      return d + ' ' + iso.slice(11, 16);
    },
    timer: function (sec) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
  };

  /* ---------- 관심상품 · 비교함 · 오늘 본 상품 저장 (16 퀵메뉴 숫자와 연동) ---------- */
  window.MoaStore = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('moa_' + k)) || []; } catch (e) { return []; } },
    has: function (k, id) { return this.get(k).indexOf(id) > -1; },
    toggle: function (k, id) {
      var arr = this.get(k), i = arr.indexOf(id), added = i < 0;
      if (added) arr.push(id); else arr.splice(i, 1);
      localStorage.setItem('moa_' + k, JSON.stringify(arr));
      updateCounts();
      return added;
    }
  };
  function updateCounts() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var n = MoaStore.get(el.dataset.count).length;
      el.textContent = n;
      el.parentNode.setAttribute('aria-label', el.parentNode.textContent.replace(/\d+$/, '').trim() + ' ' + n + '개');
    });
  }
  updateCounts();

  /* ---------- 고정 헤더 : 스크롤하면 그림자 ---------- */
  var siteHeader = document.getElementById('header');
  var sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  siteHeader.parentNode.insertBefore(sentinel, siteHeader);
  new IntersectionObserver(function (entries) {
    siteHeader.classList.toggle('is-scrolled', !entries[0].isIntersecting);
    body.classList.toggle('is-scrolled', !entries[0].isIntersecting); // TOP 버튼 노출
  }, { rootMargin: '41px 0px 0px 0px' }).observe(sentinel);

  /* ---------- 16 퀵메뉴 TOP : 맨 위로 이동 후 첫 요소에 포커스 ---------- */
  var topBtn = document.querySelector('.quick-bar__top');
  if (topBtn) topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    document.querySelector('.skip-nav a').focus({ preventScroll: true });
  });

  /* ---------- 2-08·09 글자 크기 ---------- */
  var FONT_STEPS = [90, 100, 112.5, 125];
  var fontIdx = Number(localStorage.getItem('fontScale'));
  if (isNaN(fontIdx) || localStorage.getItem('fontScale') === null) fontIdx = 1;

  function applyFont() {
    html.style.fontSize = FONT_STEPS[fontIdx] + '%';
    document.querySelectorAll('[data-font="down"]').forEach(function (b) { b.disabled = fontIdx === 0; });
    document.querySelectorAll('[data-font="up"]').forEach(function (b) { b.disabled = fontIdx === FONT_STEPS.length - 1; });
    localStorage.setItem('fontScale', fontIdx);
  }
  document.querySelectorAll('[data-font]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      fontIdx += btn.dataset.font === 'up' ? 1 : -1;
      fontIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, fontIdx));
      applyFont();
      announce('글자 크기 ' + FONT_STEPS[fontIdx] + '퍼센트');
    });
  });
  applyFont();

  /* ---------- 2-10 고대비 ---------- */
  var contrastBtns = document.querySelectorAll('.btn-contrast');
  function applyContrast(on) {
    body.classList.toggle('is-contrast', on);
    contrastBtns.forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    localStorage.setItem('contrast', on ? '1' : '0');
  }
  contrastBtns.forEach(function (btn) {
    btn.addEventListener('click', function () { applyContrast(!body.classList.contains('is-contrast')); });
  });
  applyContrast(localStorage.getItem('contrast') === '1');

  /* ---------- 4-01 GNB 2차 메뉴 ---------- */
  var gnbItems = document.querySelectorAll('.gnb__item');
  function closeGnb() {
    gnbItems.forEach(function (item) {
      item.querySelector('.gnb__link').setAttribute('aria-expanded', 'false');
      item.querySelector('.gnb__sub').classList.remove('is-open');
    });
  }
  gnbItems.forEach(function (item) {
    var link = item.querySelector('.gnb__link');
    var sub = item.querySelector('.gnb__sub');
    function open() { closeGnb(); link.setAttribute('aria-expanded', 'true'); sub.classList.add('is-open'); }
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', closeGnb);
    link.addEventListener('focus', open);
    // 2차 메뉴 밖으로 포커스가 나가면 닫기
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) closeGnb(); });
  });

  /* ---------- 4-04 통합검색 ---------- */
  var searchBtn = document.querySelector('.btn-search');
  var searchLayer = document.getElementById('searchLayer');
  searchBtn.addEventListener('click', function () {
    var open = !searchLayer.classList.contains('is-open');
    searchLayer.classList.toggle('is-open', open);
    searchBtn.setAttribute('aria-expanded', open);
    if (open) document.getElementById('searchInput').focus();
  });

  /* ---------- 공통: 포커스 가두기 (전체메뉴, 모달) ---------- */
  var FOCUSABLE = 'a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])';
  function trapFocus(layer, e) {
    if (e.key !== 'Tab') return;
    var list = Array.prototype.filter.call(layer.querySelectorAll(FOCUSABLE), function (el) { return el.offsetParent !== null; });
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- 4-06 전체메뉴 ---------- */
  var allBtn = document.querySelector('.btn-allmenu');
  var allMenu = document.getElementById('allMenu');
  function setAllMenu(open) {
    allMenu.classList.toggle('is-open', open);
    allBtn.setAttribute('aria-expanded', open);
    allBtn.setAttribute('aria-label', open ? '전체메뉴 닫기' : '전체메뉴 열기');
    body.style.overflow = open ? 'hidden' : '';
    if (open) allMenu.querySelector('a, button').focus(); else allBtn.focus();
  }
  allBtn.addEventListener('click', function () { setAllMenu(true); });
  allMenu.querySelector('[data-action="close-allmenu"]').addEventListener('click', function () { setAllMenu(false); });
  allMenu.addEventListener('keydown', function (e) { trapFocus(allMenu, e); if (e.key === 'Escape') setAllMenu(false); });

  // ESC: 열린 2차 메뉴·검색 닫기
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeGnb();
    if (searchLayer.classList.contains('is-open')) { searchLayer.classList.remove('is-open'); searchBtn.setAttribute('aria-expanded', 'false'); searchBtn.focus(); }
  });

  /* ---------- 2-03~05 · 7-09 로그인 상태 (데모: ?login) ---------- */
  var session = window.MOCK_SESSION;
  if (/[?&]login/.test(location.search)) session.isLogin = true;

  function bind(key, value) {
    document.querySelectorAll('[data-bind="' + key + '"]').forEach(function (el) { el.textContent = value; });
  }

  if (session.isLogin) {
    body.classList.add('is-login');
    bind('custNm', session.custNm);
    bind('lastLoginDt', MoaFormat.dateTime(session.lastLoginDt));
    bind('mainAcctNm', session.mainAcctNm);
    bind('mainAcctNo', MoaFormat.acctNo(session.mainAcctNo));
    bind('mainAcctBal', MoaFormat.money(session.mainAcctBal));

    // 7-12 잔액 보기
    var balBtn = document.querySelector('.btn-balance');
    balBtn.addEventListener('click', function () {
      var show = balBtn.getAttribute('aria-pressed') !== 'true';
      balBtn.setAttribute('aria-pressed', show);
      balBtn.textContent = show ? '잔액 숨기기' : '잔액 보기';
      document.querySelector('.balance-value').hidden = !show;
      document.querySelector('.balance-mask').hidden = show;
    });

    // 2-05 세션 타이머 + MOD-01
    var remain = /[?&]login=short/.test(location.search) ? 70 : session.remainSec; // 데모: ?login=short 는 70초
    var modal = document.getElementById('sessionModal');
    var lastFocus = null;

    function openModal() {
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.querySelector('[data-action="extend"]').focus();
    }
    function closeModal() {
      modal.classList.remove('is-open');
      if (lastFocus) lastFocus.focus();
    }
    modal.addEventListener('keydown', function (e) { trapFocus(modal, e); if (e.key === 'Escape') closeModal(); });
    modal.querySelector('[data-action="close-modal"]').addEventListener('click', closeModal);

    document.querySelectorAll('[data-action="extend"]').forEach(function (b) {
      b.addEventListener('click', function () { remain = session.remainSec; bind('remainTime', MoaFormat.timer(remain)); closeModal(); announce('로그인 시간이 10분 연장되었습니다.'); });
    });
    document.querySelectorAll('[data-action="logout"]').forEach(function (b) {
      b.addEventListener('click', function () { location.href = location.pathname; });
    });

    bind('remainTime', MoaFormat.timer(remain));
    setInterval(function () {
      remain = Math.max(0, remain - 1);
      bind('remainTime', MoaFormat.timer(remain));
      if (remain === 60) openModal();
      if (remain % 60 === 0 && remain > 0 && remain <= 180) announce('로그인 유지 시간이 ' + remain / 60 + '분 남았습니다.'); // 매초 읽지 않음
      if (remain === 0) { alert('장시간 사용하지 않아 안전하게 로그아웃되었습니다.'); location.href = location.pathname; } // MSG-08
    }, 1000);
  }

  // 8-02·03 비로그인이면 로그인 후 원래 메뉴로 (MSG-09)
  document.querySelectorAll('[data-need-login]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (session.isLogin) return;
      e.preventDefault();
      location.href = 'login.html?returnUrl=' + encodeURIComponent(a.getAttribute('href'));
    });
  });

  window.MoaCommon = { announce: announce };
})();
