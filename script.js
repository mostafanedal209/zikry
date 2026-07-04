document.addEventListener('DOMContentLoaded', () => {

  const state = {
    data: null,
    currentSection: 'morning',
    currentIndex: 0,
    currentRep: 0,
    tasbihCount: 0
  };

  const tabsNav = document.getElementById('tabsNav');
  const tabIndicator = document.getElementById('tabIndicator');
  const zikrText = document.getElementById('zikrText');
  const zikrIndex = document.getElementById('zikrIndex');
  const zikrTotal = document.getElementById('zikrTotal');
  const repCurrent = document.getElementById('repCurrent');
  const repTotal = document.getElementById('repTotal');
  const zikrCard = document.getElementById('zikrCard');
  const mainZikrBtn = document.getElementById('mainZikrBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  const tasbihZone = document.getElementById('tasbihZone');
  const tasbihReset = document.getElementById('tasbihReset');
  const ringProgress = document.getElementById('ringProgress');
  const tasbihNumber = document.getElementById('tasbihNumber');
  const tasbihLoops = document.getElementById('tasbihLoops');

  const RING_CIRCUMFERENCE = 553;
  const BEADS_PER_LOOP = 33;

  fetch('azkar.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('تعذر تحميل ملف الأذكار');
      }
      return response.json();
    })
    .then(json => {
      state.data = json;
      renderZikr();
      requestAnimationFrame(() => moveTabIndicator());
    })
    .catch(err => {
      zikrText.textContent = 'حدث خطأ أثناء تحميل الأذكار، الرجاء التأكد من وجود ملف azkar.json بجانب الصفحة.';
      console.error(err);
    });

  function getCurrentList() {
    return state.data[state.currentSection];
  }

  function renderZikr() {
    const list = getCurrentList();
    if (!list || list.length === 0) return;

    const item = list[state.currentIndex];

    zikrCard.classList.remove('fade-anim');
    void zikrCard.offsetWidth;
    zikrCard.style.animation = 'none';
    void zikrCard.offsetWidth;
    zikrCard.style.animation = '';

    zikrText.textContent = item.text;
    zikrIndex.textContent = state.currentIndex + 1;
    zikrTotal.textContent = list.length;
    repTotal.textContent = item.count;
    repCurrent.textContent = state.currentRep;
  }

  function goToIndex(newIndex, resetRep = true) {
    const list = getCurrentList();
    if (!list || list.length === 0) return;

    if (newIndex < 0) newIndex = list.length - 1;
    if (newIndex >= list.length) newIndex = 0;

    state.currentIndex = newIndex;
    if (resetRep) {
      state.currentRep = 0;
    }
    renderZikr();
  }

  function handleMainZikrClick() {
    const list = getCurrentList();
    if (!list || list.length === 0) return;

    const item = list[state.currentIndex];

    if (state.currentRep < item.count) {
      state.currentRep += 1;
      repCurrent.textContent = state.currentRep;
    }

    if (state.currentRep >= item.count) {
      setTimeout(() => {
        goToIndex(state.currentIndex + 1, true);
      }, 220);
    }
  }

  function moveTabIndicator() {
    const activeBtn = tabsNav.querySelector('.tab-btn.active');
    if (!activeBtn || !tabIndicator) return;
    tabIndicator.style.width = activeBtn.offsetWidth + 'px';
    tabIndicator.style.left = activeBtn.offsetLeft + 'px';
  }

  function switchSection(sectionKey) {
    if (!state.data || !state.data[sectionKey]) return;
    state.currentSection = sectionKey;
    state.currentIndex = 0;
    state.currentRep = 0;
    renderZikr();

    document.querySelectorAll('.tab-btn').forEach(btn => {
      const isActive = btn.dataset.section === sectionKey;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    moveTabIndicator();
    activeBtnScrollIntoView(sectionKey);
  }

  function activeBtnScrollIntoView(sectionKey) {
    const activeBtn = tabsNav.querySelector(`.tab-btn[data-section="${sectionKey}"]`);
    if (!activeBtn) return;
    activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  tabsNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    switchSection(btn.dataset.section);
  });

  window.addEventListener('resize', moveTabIndicator);

  mainZikrBtn.addEventListener('click', handleMainZikrClick);

  nextBtn.addEventListener('click', () => goToIndex(state.currentIndex + 1, true));
  prevBtn.addEventListener('click', () => goToIndex(state.currentIndex - 1, true));

  function renderTasbihRing() {
    const remainder = state.tasbihCount % BEADS_PER_LOOP;
    const loops = Math.floor(state.tasbihCount / BEADS_PER_LOOP);
    const ratio = state.tasbihCount > 0 && remainder === 0 ? 1 : remainder / BEADS_PER_LOOP;

    ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - ratio);

    tasbihNumber.textContent = state.tasbihCount;
    tasbihNumber.classList.remove('pulse');
    void tasbihNumber.offsetWidth;
    tasbihNumber.classList.add('pulse');

    if (state.tasbihCount === 0) {
      tasbihLoops.textContent = 'ابدأ العدّ';
    } else if (loops === 0) {
      tasbihLoops.textContent = `${remainder} من ${BEADS_PER_LOOP}`;
    } else {
      tasbihLoops.textContent = `أُكملت ${loops} دورة · ${remainder} من ${BEADS_PER_LOOP}`;
    }
  }

  function incrementTasbih() {
    state.tasbihCount += 1;
    renderTasbihRing();
  }

  function resetTasbih() {
    state.tasbihCount = 0;
    renderTasbihRing();
  }

  tasbihZone.addEventListener('click', (e) => {
    if (e.target.closest('#tasbihReset')) return;
    incrementTasbih();
  });

  tasbihReset.addEventListener('click', (e) => {
    e.stopPropagation();
    resetTasbih();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (activeTag === 'BUTTON' || activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        return;
      }
      e.preventDefault();
      incrementTasbih();
    }
  });

});