/**
 * 메인 스크립트 (MAIN-01)
 * - 5 메인 배너 캐러셀 (자동 전환 · 정지 · 이전/다음)
 * - 10-03 상품 탭 + 10-05 상품 목록 렌더링
 * - 12 이벤트 배너 (수동 전환)
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 5 메인 배너 ---------- */
  var banner = document.querySelector('.main-banner');
  var slides = banner.querySelectorAll('.main-banner__slide');
  var ctrl = banner.querySelector('.main-banner__ctrl');
  var playBtn = ctrl.querySelector('.btn-play');
  var idx = 0, timer = null;
  var userPaused = reduceMotion.matches; // 동작 줄이기 설정이면 처음부터 정지
  var hoverPaused = false;

  ctrl.querySelector('.total').textContent = slides.length;
  if (slides.length < 2) ctrl.hidden = true; // MSG-01: 배너 1개면 컨트롤 숨김

  function show(n) {
    slides[idx].classList.remove('is-active');
    slides[idx].setAttribute('aria-hidden', 'true');
    slides[idx].inert = true;
    idx = (n + slides.length) % slides.length;
    slides[idx].classList.add('is-active');
    slides[idx].removeAttribute('aria-hidden');
    slides[idx].inert = false;
    ctrl.querySelector('.current').textContent = idx + 1;
  }
  function start() { stop(); if (!userPaused && !hoverPaused) timer = setInterval(function () { show(idx + 1); }, 5000); }
  function stop() { clearInterval(timer); timer = null; }
  function setPlayButton() {
    playBtn.setAttribute('aria-label', userPaused ? '자동 전환 시작' : '자동 전환 멈춤');
    playBtn.querySelector('.ico-pause').hidden = userPaused;
    playBtn.querySelector('.ico-play').hidden = !userPaused;
  }

  slides.forEach(function (s, i) { if (i !== idx) { s.setAttribute('aria-hidden', 'true'); s.inert = true; } });
  playBtn.addEventListener('click', function () { userPaused = !userPaused; setPlayButton(); start(); });
  ctrl.querySelector('.btn-prev').addEventListener('click', function () { show(idx - 1); start(); });
  ctrl.querySelector('.btn-next').addEventListener('click', function () { show(idx + 1); start(); });
  // 마우스 오버 · 포커스가 배너 안에 있으면 멈춤
  banner.addEventListener('mouseenter', function () { hoverPaused = true; stop(); });
  banner.addEventListener('mouseleave', function () { hoverPaused = false; start(); });
  banner.addEventListener('focusin', function () { hoverPaused = true; stop(); });
  banner.addEventListener('focusout', function (e) { if (!banner.contains(e.relatedTarget)) { hoverPaused = false; start(); } });
  reduceMotion.addEventListener('change', function () { userPaused = reduceMotion.matches; setPlayButton(); start(); });
  setPlayButton();
  start();

  /* ---------- 10 금융상품 탭 · 목록 ---------- */
  var RATE_LABEL = { max: '최고', base: '기본', min: '최저' };
  var tabs = document.querySelectorAll('.tab__btn');
  var panel = document.getElementById('prdPanel');
  var list = panel.querySelector('.prd-list__items');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render(type) {
    var items = (window.MOCK_PRODUCTS[type] || []).slice(0, 4); // 탭당 최대 4개
    if (!items.length) { list.innerHTML = '<li class="prd-list__empty">현재 안내할 상품이 없습니다.</li>'; return; } // MSG-02
    list.innerHTML = items.map(function (p) {
      var on = function (k) { return MoaStore.has(k, p.prdCd) ? 'true' : 'false'; };
      return '<li class="prd-list__item">' +
        '<div class="prd-list__name">' +
          (p.tags ? '<p class="prd-list__tags">' + p.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' : '') +
          '<h3><span class="badge">' + esc(p.prdTypeNm) + '</span>' + esc(p.prdNm) + '</h3><p class="prd-list__desc">' + esc(p.prdDesc) + '</p>' +
          '<div class="prd-list__acts">' +
            '<button type="button" class="act act--fav" data-store="fav" data-id="' + esc(p.prdCd) + '" aria-pressed="' + on('fav') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>관심상품<span class="blind"> ' + esc(p.prdNm) + '</span></button>' +
            '<button type="button" class="act act--compare" data-store="compare" data-id="' + esc(p.prdCd) + '" aria-pressed="' + on('compare') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>비교함 담기<span class="blind"> ' + esc(p.prdNm) + '</span></button>' +
          '</div>' +
        '</div>' +
        '<dl><dt>가입기간</dt><dd>' + esc(p.termText) + '</dd></dl>' +
        '<dl class="rate"><dt>' + RATE_LABEL[p.rateType] + '</dt><dd>연 ' + MoaFormat.rate(p.rate) + '</dd>' +
          (p.baseRate ? '<dd class="rate__base">기본 ' + MoaFormat.rate(p.baseRate) + '</dd>' : '') + '</dl>' +
        '<a href="product/detail.html?prdCd=' + encodeURIComponent(p.prdCd) + '" class="btn btn--line btn--s prd-list__go" data-recent="' + esc(p.prdCd) + '">자세히<span class="blind"> ' + esc(p.prdNm) + '</span></a>' +
        '</li>';
    }).join('');
  }

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    render(tab.dataset.type);
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') next = -i; if (e.key === 'End') next = tabs.length - 1 - i;
      if (next === undefined) return;
      e.preventDefault();
      selectTab(tabs[(i + next + tabs.length) % tabs.length], true);
    });
  });
  // 10-13 관심상품 · 10-14 비교함 담기 (최대 3개) · 오늘 본 상품
  list.addEventListener('click', function (e) {
    var act = e.target.closest('[data-store]');
    if (act) {
      var key = act.dataset.store, id = act.dataset.id, name = act.querySelector('.blind').textContent.trim();
      if (!MoaStore.has(key, id) && key === 'compare' && MoaStore.get(key).length >= 3) { MoaCommon.announce('비교함에는 최대 3개까지 담을 수 있습니다.'); alert('비교함에는 최대 3개까지 담을 수 있습니다.'); return; }
      var added = MoaStore.toggle(key, id);
      act.setAttribute('aria-pressed', added);
      MoaCommon.announce(name + (key === 'fav' ? (added ? ' 관심상품에 등록했습니다.' : ' 관심상품에서 뺐습니다.') : (added ? ' 비교함에 담았습니다.' : ' 비교함에서 뺐습니다.')));
      return;
    }
    var go = e.target.closest('[data-recent]');
    if (go && !MoaStore.has('recent', go.dataset.recent)) MoaStore.toggle('recent', go.dataset.recent);
  });
  render('deposit');

  /* ---------- 12 이벤트 (자동 전환 없음) ---------- */
  var ev = document.querySelector('.event');
  var evSlides = ev.querySelectorAll('.event__slide');
  var evCtrl = ev.querySelector('.event__ctrl');
  var evIdx = 0;
  if (evSlides.length < 2) evCtrl.hidden = true;
  function showEvent(n) {
    evSlides[evIdx].classList.remove('is-active'); evSlides[evIdx].hidden = true;
    evIdx = (n + evSlides.length) % evSlides.length;
    evSlides[evIdx].classList.add('is-active'); evSlides[evIdx].hidden = false;
    evCtrl.querySelector('.current').textContent = evIdx + 1;
  }
  evCtrl.querySelector('.btn-prev').addEventListener('click', function () { showEvent(evIdx - 1); });
  evCtrl.querySelector('.btn-next').addEventListener('click', function () { showEvent(evIdx + 1); });

  /* ---------- 14-03 패밀리 사이트 : [이동] 클릭 시에만 새 창 ---------- */
  document.querySelector('.footer__family').addEventListener('submit', function (e) {
    e.preventDefault();
    var url = document.getElementById('familySite').value;
    if (url) window.open(url, '_blank', 'noopener');
  });
})();
