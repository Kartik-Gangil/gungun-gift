let highestZ = 1;

class Paper {
  holdingPaper = false;
  mouseX = 0;
  mouseY = 0;
  startMouseX = 0;
  startMouseY = 0;
  startPaperX = 0;
  startPaperY = 0;
  rotation = Math.random() * 30 - 15;
  currentPaperX = 0;
  currentPaperY = 0;
  rotating = false;
  rafId = null;

  init(paper) {
    document.addEventListener("mousemove", (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      if (this.holdingPaper && !this.rotating) {
        this.scheduleUpdate(paper);
      }
    });

    paper.addEventListener("mousedown", (e) => {
      if (this.holdingPaper) return;
      this.holdingPaper = true;

      paper.style.zIndex = highestZ;
      highestZ += 1;

      this.startMouseX = e.clientX;
      this.startMouseY = e.clientY;
      this.startPaperX = this.currentPaperX;
      this.startPaperY = this.currentPaperY;

      if (e.button === 2) {
        this.rotating = true;
      }
    });

    window.addEventListener("mouseup", () => {
      this.holdingPaper = false;
      this.rotating = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    });
  }

  scheduleUpdate(paper) {
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.applyTransform(paper);
    });
  }

  applyTransform(paper) {
    if (!this.holdingPaper) return;

    if (!this.rotating) {
      const dx = this.mouseX - this.startMouseX;
      const dy = this.mouseY - this.startMouseY;
      this.currentPaperX = this.startPaperX + dx;
      this.currentPaperY = this.startPaperY + dy;
    }

    paper.style.transform = `translateX(${this.currentPaperX}px) translateY(${this.currentPaperY}px) rotateZ(${this.rotation}deg)`;
  }
}

const papers = Array.from(document.querySelectorAll(".paper"));

papers.forEach(paper => {
  const p = new Paper();
  p.init(paper);
});
