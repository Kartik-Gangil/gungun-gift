let highestZ = 1;

class Paper {
  holding = false;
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
      if (this.holding) return;
      this.holding = true;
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
      if (!this.holding) return;
      e.preventDefault();

      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      this.currentX = this.startPaperX + dx;
      this.currentY = this.startPaperY + dy;

      paper.style.transform = `translateX(${this.currentX}px) translateY(${this.currentY}px) rotateZ(${this.rotation}deg)`;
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