/** A value on a spring. It arrives with a little overshoot, and keeps its speed when it changes its mind. */
export class Spring {
  speed = 0
  constructor(
    public value = 0,
    private stiff = 90,
    private damp = 12,
  ) {}
  to(goal: number, dt: number, still = false) {
    if (still) {
      this.speed = 0
      return (this.value = goal)
    }
    // Small steps keep it stable when a frame takes long.
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120)
      this.speed += ((goal - this.value) * this.stiff - this.speed * this.damp) * step
      this.value += this.speed * step
    }
    return this.value
  }
}
