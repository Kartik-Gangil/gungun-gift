let highestZ = 1;

class Paper {
  holdingPaper = false;
  startTouchX = 0;
  startTouchY = 0;
  startPaperX = 0;
  startPaperY = 0;
  rotation = Math.random() * 30 - 15;
  currentPaperX = 0;
  currentPaperY = 0;

  init(paper) {
    paper.addEventListener("touchstart", (e) => {
      if (this.holdingPaper) return;
      this.holdingPaper = true;
      e.preventDefault();

      paper.style.zIndex = highestZ;
      highestZ += 1;

      this.startTouchX = e.touches[0].clientX;
      this.startTouchY = e.touches[0].clientY;
      this.startPaperX = this.currentPaperX;
      this.startPaperY = this.currentPaperY;
    }, { passive: false });

    paper.addEventListener("touchmove", (e) => {
      if (!this.holdingPaper) return;
      e.preventDefault();

      const dx = e.touches[0].clientX - this.startTouchX;
      const dy = e.touches[0].clientY - this.startTouchY;
      this.currentPaperX = this.startPaperX + dx;
      this.currentPaperY = this.startPaperY + dy;

      paper.style.transform = `translateX(${this.currentPaperX}px) translateY(${this.currentPaperY}px) rotateZ(${this.rotation}deg)`;
    }, { passive: false });

    paper.addEventListener("touchend", () => {
      this.holdingPaper = false;
    });
  }
}

const papers = Array.from(document.querySelectorAll(".paper"));

papers.forEach(paper => {
  const p = new Paper();
  p.init(paper);
});
