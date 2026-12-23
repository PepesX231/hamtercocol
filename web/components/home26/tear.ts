// The torn top edge of a sheet of paper, 4400 wide, as an svg path. lift = how far this sheet sticks out above the next one.
export const rnd = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };
export const TEAR = (lift: number) => `M0 80V${40 - lift}${Array.from({ length: 110 }, (_, i) => `L${i * 40 + Math.round(rnd(i + 5) * 26)} ${(38 - lift + (rnd(i + 300 + lift) - 0.5) * 9 - 7 * Math.sin(i * 0.23)).toFixed(1)}`).join("")}L4400 ${40 - lift}V80Z`;
