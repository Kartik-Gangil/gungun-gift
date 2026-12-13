let highestZ = 1;

const mobileQuery = window.matchMedia('(max-width: 768px)');
const slideSound = document.getElementById('slideSound');
let slideAudioReady = false;
let audioCtx = null;

if (slideSound) {
  slideSound.addEventListener('canplaythrough', () => {
    slideAudioReady = true;
  }, { once: true });
  slideSound.addEventListener('error', () => {
    slideAudioReady = false;
  });
}

function playSynthPaperSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  const duration = 0.22;
  const sampleRate = audioCtx.sampleRate;
  const frameCount = Math.floor(sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.4, audioCtx.currentTime);
  filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2600, audioCtx.currentTime + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  noise.start();
  noise.stop(audioCtx.currentTime + duration);
}

function playSlideSound() {
  if (slideSound && slideAudioReady) {
    slideSound.currentTime = 0;
    slideSound.play().catch(() => {
      playSynthPaperSound();
    });
    return;
  }
  playSynthPaperSound();
}

class Paper {
  holding = false;
  hasMoved = false;
  startX = 0;
  startY = 0;
  startPaperX = 0;
  startPaperY = 0;
  rotation = Math.random() * 30 - 15;
  currentX = 0;
  currentY = 0;
  rotating = false;

  init(paper) {
    paper.addEventListener('pointerdown', (e) => {
      // Restrict card dragging in mobile view
      if (mobileQuery.matches) return;
      if (this.holding) return;
      this.holding = true;
      this.hasMoved = false;
      e.preventDefault();

      paper.style.zIndex = highestZ;
      highestZ += 1;

      this.startX = e.clientX;
      this.startY = e.clientY;
      this.startPaperX = this.currentX;
      this.startPaperY = this.currentY;

      if (e.button === 2) {
        this.rotating = true;
      }
    }, { passive: false });

    document.addEventListener('pointermove', (e) => {
      if (!this.holding || mobileQuery.matches) return;
      e.preventDefault();

      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      this.currentX = this.startPaperX + dx;
      this.currentY = this.startPaperY + dy;

      paper.style.transform = `translateX(${this.currentX}px) translateY(${this.currentY}px) rotateZ(${this.rotation}deg)`;

      // Play paper sliding sound once per desktop drag
      if (!this.hasMoved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        this.hasMoved = true;
        playSlideSound();
      }
    }, { passive: false });

    document.addEventListener('pointerup', () => {
      this.holding = false;
      this.rotating = false;
    });

    document.addEventListener('pointercancel', () => {
      this.holding = false;
      this.rotating = false;
    });
  }
}

const papers = Array.from(document.querySelectorAll('.paper'));

papers.forEach(paper => {
  const p = new Paper();
  p.init(paper);
});

// Mobile: slide off and hide the top card on button click (keep in DOM)
const slideBtn = document.getElementById('slideBtn');
let topIndex = papers.length - 1;

function syncMobileStack() {
  for (let i = 0; i < papers.length; i++) {
    papers[i].classList.remove('card-out', 'card-out-right', 'card-out-left', 'card-hidden', 'card-behind');
    papers[i].style.transform = '';
    papers[i].style.zIndex = '';
  }

  topIndex = papers.length - 1;

  if (mobileQuery.matches) {
    // Keep all cards behind the current top card hidden so surprises aren't spoiled
    for (let i = 0; i < topIndex; i++) {
      papers[i].classList.add('card-behind');
    }
  }

  if (slideBtn) {
    slideBtn.textContent = '▶';
    slideBtn.setAttribute('aria-label', 'Hide top card');
  }
}

function hideTopCard() {
  if (!mobileQuery.matches) return;

  if (topIndex < 1) {
    playSlideSound();
    syncMobileStack();
    return;
  }

  const card = papers[topIndex];
  const directionClass = (papers.length - 1 - topIndex) % 2 === 0 ? 'card-out-right' : 'card-out-left';
  topIndex -= 1;
  playSlideSound();

  // Reveal only the single next card directly underneath
  if (papers[topIndex]) {
    papers[topIndex].classList.remove('card-behind');
  }

  card.classList.add('card-out', directionClass);

  let finalized = false;
  const finalizeHide = () => {
    if (finalized) return;
    finalized = true;
    if (card.classList.contains('card-out')) {
      card.classList.add('card-hidden');
    }
  };

  card.addEventListener('transitionend', finalizeHide, { once: true });
  setTimeout(finalizeHide, 350);

  if (topIndex < 1 && slideBtn) {
    slideBtn.textContent = '↺';
    slideBtn.setAttribute('aria-label', 'Show all cards');
  }
}

syncMobileStack();

if (slideBtn) {
  slideBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    hideTopCard();
  });
}

mobileQuery.addEventListener('change', () => {
  syncMobileStack();
});