const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

let isPlaying = false;
let hasStarted = false;

function toggleMusic() {
  if (!hasStarted) {
    bgMusic.play().then(() => {
      isPlaying = true;
      hasStarted = true;
      musicBtn.classList.remove('muted');
    }).catch(() => {
      // Autoplay blocked; user must click the button
    });
    return;
  }

  if (isPlaying) {
    bgMusic.pause();
    musicBtn.classList.add('muted');
  } else {
    bgMusic.play();
    musicBtn.classList.remove('muted');
  }
  isPlaying = !isPlaying;
}

musicBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMusic();
});

// Start music on first user interaction anywhere on the page
document.addEventListener('click', () => {
  if (!hasStarted) {
    toggleMusic();
  }
}, { once: true });

document.addEventListener('touchstart', () => {
  if (!hasStarted) {
    toggleMusic();
  }
}, { once: true, passive: true });
