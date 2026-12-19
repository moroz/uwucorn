const STRIPES = [
  "#ff76aa",
  "#ffae58",
  "#ffe367",
  "#6fe2be",
  "#65ccff",
  "#ac8cff",
];
const LIFETIME = 0.38;

interface Sample {
  x: number;
  y: number;
  age: number;
  nx: number;
  ny: number;
}

// Each sample stores the normal to the path so the bands follow bends.
export class Rainbow {
  private points: Sample[] = [];

  get visible(): boolean {
    return this.points.length > 0;
  }

  update(
    dt: number,
    x: number,
    y: number,
    running: boolean,
    facing: number,
  ): void {
    for (const point of this.points) point.age += dt;
    while (this.points[0] && this.points[0].age >= LIFETIME)
      this.points.shift();
    if (!running) return;

    const prev = this.points.at(-1);
    let nx = 0;
    let ny = 1;
    if (prev) {
      const dx = x - prev.x;
      const dy = y - prev.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) return;
      nx = (-dy * facing) / distance;
      ny = (dx * facing) / distance;
      if (this.points.length === 1) {
        prev.nx = nx;
        prev.ny = ny;
      }
    }
    this.points.push({ x, y, nx, ny, age: 0 });
  }

  draw(ctx: CanvasRenderingContext2D, scale: number): void {
    const last = this.points.at(-1);
    if (!last || this.points.length < 2) return;
    const edge = (point: Sample, index: number) => {
      const offset =
        (index - STRIPES.length / 2) * 3 * scale * (1 - point.age / LIFETIME);
      ctx.lineTo(point.x + point.nx * offset, point.y + point.ny * offset);
    };
    ctx.save();
    ctx.globalAlpha = 0.9 * (1 - last.age / LIFETIME);
    STRIPES.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const point of this.points) edge(point, i);
      for (let j = this.points.length - 1; j >= 0; j--)
        edge(this.points[j]!, i + 1);
      ctx.fill();
    });
    ctx.restore();
  }
}
