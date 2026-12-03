/**
 * Tinta líquida com simulação FLIP 2D.
 *
 * A parte da simulação (classe Fluid: integrar, separar partículas, P2G/G2P PIC/FLIP, pressão Gauss-Seidel com SOR e
 * correção de deriva por densidade) é portada de "Ten Minute Physics #18 - FLIP fluid" (18-flip.html):
 *
 *   Copyright 2022 Matthias Müller - Ten Minute Physics, www.matthiasMueller.info/tenMinutePhysics
 *   MIT License
 *   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 *   documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
 *   rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 *   permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *   The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
 *   Software.
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 *   WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 *   COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
 *   OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * Adaptações (próprias): grade em px CSS, y para baixo, paredes nos 4 lados, bolha como obstáculo circular que desloca
 * volume (células sólidas + empurra partículas), faixas por borda de bloco .on-ink (líquido + ar), renderização WebGL2
 * (partículas -> textura de densidade -> limiar), ondas ambiente como deslocamento vertical do sistema de coordenadas.
 *
 * Geometria: cada borda livre (topo/base) de um bloco .on-ink tem uma faixa simulada (ar + líquido); abaixo dela o bloco é
 * um retângulo estático. A base é simulada espelhada (gravidade para dentro do bloco).
 */
const H = 6; // px por célula
const AIR = 42; // linhas de ar
const LIQ = 10; // linhas de líquido (máx.)
const G = 2800; // px/s²
const FLIP_RATIO = 0.9;
const ITERS = 20;
const SOR = 1.9;
const PR = 2; // raio da partícula (px)
const KDAMP = 1; // 1/s: amortecimento viscoso (as ondas assentam em ~2 s e a simulação pode congelar sem deixar relevo)
const SETTLE_MS = 2400;
const IDLE_MS = 10000; // sem interação por isto => onda ambiente para e o loop dorme
const SIM_DT = 1 / 60; // a simulação roda a no máx. 60 Hz, mesmo em monitor de 120/144/165 Hz (o desenho segue o monitor)
const DEN = 3; // px CSS por texel da textura de densidade (o campo é suave: sigma ~5 px)
const BUDGET_MS = 12; // custo médio da simulação por quadro acima disto => reduz qualidade (iterações, separação, subpassos)
const ACT = 80; // px/s: limiar de movimento por coluna
const DRIFT = 0.3;
const REST = 4; // partículas por célula (2x2) = densidade de repouso
const SPLAT = 32; // diâmetro (px CSS) da mancha de cada partícula: maior = superfície mais lisa (média sobre mais partículas)
const MAXR = 4; // blocos desenhados ao mesmo tempo (com 1, o bloco anterior ainda perto da tela roubava a vaga do seguinte)
const TAU = Math.PI * 2;
const TEXT = 'textarea,input:not([type=button],[type=submit],[type=checkbox],[type=radio]),[contenteditable]';
const UI = 'a,button,input,select,textarea,summary,label,[role="button"]';
const LEN = [1100, 640, 380, 170];
const WEIGHT = [0.55, 0.32, 0.15, 0.05];
const SPEED = [0.22, -0.17, 0.3, -0.12];
const FLUID = 0;
const AIRC = 1;
const SOLID = 2;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

interface Ob {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
}

/** Fluido FLIP 2D (porte de Ten Minute Physics #18, y para baixo). */
class Fluid {
  nx: number;
  ny: number;
  u: Float32Array;
  v: Float32Array;
  du: Float32Array;
  dv: Float32Array;
  prevU: Float32Array;
  prevV: Float32Array;
  s: Float32Array;
  cellType: Int32Array;
  pdens: Float32Array;
  pos: Float32Array;
  vel: Float32Array;
  np = 0;
  pInv: number;
  pNumX: number;
  pNumY: number;
  numCell: Int32Array;
  firstCell: Int32Array;
  cellIds: Int32Array;
  nSorted = 0;
  sx: Float32Array; // posições ordenadas por célula (pushApart)
  sy: Float32Array;
  c0 = 1; // janela ativa (colunas de células, inclusive); fora dela as partículas ficam congeladas em repouso
  c1 = 1;
  damp = 1;
  iters = ITERS; // adaptativos (ver quality no loop)
  maxSub = 4;
  jMin = 1; // 1ª linha de células com líquido (atualizada em transfer)
  fresh = true; // próxima janela parte do zero
  rest = REST; // densidade de repouso (medida no 1º passo, como na demo original)
  colS: Float32Array;
  colN: Int32Array;
  constructor(nx: number, ny: number, maxP: number) {
    this.nx = nx;
    this.ny = ny;
    const c = nx * ny;
    this.u = new Float32Array(c);
    this.v = new Float32Array(c);
    this.du = new Float32Array(c);
    this.dv = new Float32Array(c);
    this.prevU = new Float32Array(c);
    this.prevV = new Float32Array(c);
    this.s = new Float32Array(c);
    this.cellType = new Int32Array(c);
    this.pdens = new Float32Array(c);
    this.pos = new Float32Array(2 * maxP);
    this.vel = new Float32Array(2 * maxP);
    this.pInv = 1 / (2.2 * PR);
    this.pNumX = Math.floor(nx * H * this.pInv) + 1;
    this.pNumY = Math.floor(ny * H * this.pInv) + 1;
    this.numCell = new Int32Array(this.pNumX * this.pNumY);
    this.firstCell = new Int32Array(this.pNumX * this.pNumY + 1);
    this.cellIds = new Int32Array(maxP);
    this.sx = new Float32Array(maxP);
    this.sy = new Float32Array(maxP);
    this.c1 = nx - 2;
    this.colS = new Float32Array(nx);
    this.colN = new Int32Array(nx);
  }

  /** Paredes: 4 lados do recorte ativo (colunas c0-1 e c1+1, teto e piso). Fora da janela nada é simulado. */
  walls() {
    const { nx, ny, s } = this;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s[i * ny + j] = i < this.c0 - 1 || i > this.c1 + 1 ? 0 : i === this.c0 - 1 || i === this.c1 + 1 || j === 0 || j === ny - 1 ? 0 : 1;
  }

  integrate(dt: number) {
    const { pos, vel } = this;
    const xa = this.c0 * H;
    const xb = (this.c1 + 1) * H;
    for (let i = 0; i < this.np; i++) {
      if (pos[2 * i] < xa || pos[2 * i] >= xb) continue;
      vel[2 * i + 1] += dt * G;
      pos[2 * i] += vel[2 * i] * dt;
      pos[2 * i + 1] += vel[2 * i + 1] * dt;
    }
  }

  pushApart(iters: number, rebuild: boolean) {
    const { pos, numCell, firstCell, cellIds, sx, sy, pNumX, pNumY, pInv } = this;
    const xa = this.c0 * H;
    const xb = (this.c1 + 1) * H;
    if (rebuild) {
      // a grade de vizinhança só é refeita no 1º subpasso: nos seguintes as partículas andaram < 1 célula (4,4 px), a busca 3x3 cobre
      numCell.fill(0);
      for (let i = 0; i < this.np; i++) {
        if (pos[2 * i] < xa || pos[2 * i] >= xb) continue;
        const xi = clamp(Math.floor(pos[2 * i] * pInv), 0, pNumX - 1);
        const yi = clamp(Math.floor(pos[2 * i + 1] * pInv), 0, pNumY - 1);
        numCell[xi * pNumY + yi]++;
      }
      let first = 0;
      const nc = pNumX * pNumY;
      for (let i = 0; i < nc; i++) {
        first += numCell[i];
        firstCell[i] = first;
      }
      firstCell[nc] = first;
      this.nSorted = first;
      for (let i = 0; i < this.np; i++) {
        if (pos[2 * i] < xa || pos[2 * i] >= xb) continue;
        const xi = clamp(Math.floor(pos[2 * i] * pInv), 0, pNumX - 1);
        const yi = clamp(Math.floor(pos[2 * i + 1] * pInv), 0, pNumY - 1);
        cellIds[--firstCell[xi * pNumY + yi]] = i;
      }
    }
    // trabalha em cópias ordenadas por célula (sx, sy): vizinhos contíguos na memória, sem indireção; devolve a pos no fim
    const cnt = this.nSorted;
    for (let a = 0; a < cnt; a++) {
      const i = cellIds[a];
      sx[a] = pos[2 * i];
      sy[a] = pos[2 * i + 1];
    }
    const minDist = 2 * PR;
    const minDist2 = minDist * minDist;
    for (let iter = 0; iter < iters; iter++) {
      for (let a = 0; a < cnt; a++) {
        const px = sx[a];
        const py = sy[a];
        const pxi = Math.floor(px * pInv);
        const pyi = Math.floor(py * pInv);
        const x0 = pxi > 1 ? pxi - 1 : 0;
        const y0 = pyi > 1 ? pyi - 1 : 0;
        const x1 = pxi + 1 < pNumX ? pxi + 1 : pNumX - 1;
        const y1 = pyi + 1 < pNumY ? pyi + 1 : pNumY - 1;
        let ox = 0;
        let oy = 0;
        // índice = xi*pNumY+yi: as 3 células vizinhas de uma coluna formam um intervalo contíguo
        for (let xi = x0; xi <= x1; xi++) {
          const end = firstCell[xi * pNumY + y1 + 1];
          for (let j = firstCell[xi * pNumY + y0]; j < end; j++) {
            if (j === a) continue;
            let dx = sx[j] - px;
            let dy = sy[j] - py;
            const d2 = dx * dx + dy * dy;
            if (d2 > minDist2 || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const sc = (0.5 * (minDist - d)) / d;
            dx *= sc;
            dy *= sc;
            ox -= dx;
            oy -= dy;
            sx[j] += dx;
            sy[j] += dy;
          }
        }
        sx[a] += ox;
        sy[a] += oy;
      }
    }
    for (let a = 0; a < cnt; a++) {
      const i = cellIds[a];
      pos[2 * i] = sx[a];
      pos[2 * i + 1] = sy[a];
    }
  }

  /** Paredes + bolha: empurra a partícula para fora do círculo e troca a componente normal da velocidade pela do obstáculo. */
  collide(ob: Ob | null) {
    const { pos, vel, nx, ny } = this;
    const minX = this.c0 * H + PR;
    const maxX = (this.c1 + 1) * H - PR;
    // nos limites reais (paredes do bloco) o recorte se estende: partícula que atravessou a parede num passo rápido volta (senão ficava congelada fora = grudada)
    const xa = this.c0 === 1 ? -1e9 : this.c0 * H;
    const xb = this.c1 === nx - 2 ? 1e9 : (this.c1 + 1) * H;
    const minY = H + PR;
    const maxY = (ny - 1) * H - PR;
    const md = ob ? ob.r + PR : 0;
    const md2 = md * md;
    for (let i = 0; i < this.np; i++) {
      let x = pos[2 * i];
      if (x < xa || x >= xb) continue;
      let y = pos[2 * i + 1];
      if (ob) {
        const dx = x - ob.x;
        const dy = y - ob.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < md2) {
          const d = Math.sqrt(d2);
          const nxn = d > 1e-4 ? dx / d : 0;
          const nyn = d > 1e-4 ? dy / d : -1;
          x = ob.x + nxn * md;
          y = ob.y + nyn * md;
          const vn = vel[2 * i] * nxn + vel[2 * i + 1] * nyn;
          const cn = ob.vx * nxn + ob.vy * nyn;
          if (vn < cn) {
            vel[2 * i] += (cn - vn) * nxn;
            vel[2 * i + 1] += (cn - vn) * nyn;
          }
        }
      }
      // paredes free-slip: só a componente normal muda (reflexão leve), a tangencial segue; teto alto = só segurança
      if (x < minX) { x = minX; vel[2 * i] = Math.abs(vel[2 * i]) * 0.3; }
      if (x > maxX) { x = maxX; vel[2 * i] = -Math.abs(vel[2 * i]) * 0.3; }
      if (y < minY) { y = minY; vel[2 * i + 1] = Math.abs(vel[2 * i + 1]) * 0.3; }
      if (y > maxY) { y = maxY; vel[2 * i + 1] = 0; }
      pos[2 * i] = x;
      pos[2 * i + 1] = y;
    }
  }

  setObstacle(ob: Ob | null) {
    const { nx, ny, s, u, v } = this;
    this.walls();
    if (!ob) return;
    for (let i = Math.max(1, this.c0); i <= Math.min(nx - 2, this.c1); i++)
      for (let j = 1; j < ny - 1; j++) {
        const dx = (i + 0.5) * H - ob.x;
        const dy = (j + 0.5) * H - ob.y;
        if (dx * dx + dy * dy < ob.r * ob.r) {
          s[i * ny + j] = 0;
          u[i * ny + j] = u[(i + 1) * ny + j] = ob.vx;
          v[i * ny + j] = v[i * ny + j + 1] = ob.vy;
        }
      }
  }

  density() {
    const { nx, ny, pos, pdens: d } = this;
    const h1 = 1 / H;
    const h2 = 0.5 * H;
    d.fill(0);
    const xa = this.c0 * H;
    const xb = (this.c1 + 1) * H;
    for (let i = 0; i < this.np; i++) {
      if (pos[2 * i] < xa || pos[2 * i] >= xb) continue;
      const x = clamp(pos[2 * i], H, (nx - 1) * H);
      const y = clamp(pos[2 * i + 1], H, (ny - 1) * H);
      const x0 = Math.floor((x - h2) * h1);
      const tx = (x - h2 - x0 * H) * h1;
      const x1 = Math.min(x0 + 1, nx - 2);
      const y0 = Math.floor((y - h2) * h1);
      const ty = (y - h2 - y0 * H) * h1;
      const y1 = Math.min(y0 + 1, ny - 2);
      const sx = 1 - tx;
      const sy = 1 - ty;
      d[x0 * ny + y0] += sx * sy;
      d[x1 * ny + y0] += tx * sy;
      d[x1 * ny + y1] += tx * ty;
      d[x0 * ny + y1] += sx * ty;
    }
  }

  transfer(toGrid: boolean, flip: number) {
    const { nx, ny, pos, vel, cellType, s, u, v, du, dv, prevU, prevV, pdens } = this;
    const n = ny;
    const h1 = 1 / H;
    const h2 = 0.5 * H;
    const xa = this.c0 * H;
    const xb = (this.c1 + 1) * H;
    const xmax = (nx - 1) * H;
    const ymax = (ny - 1) * H;
    if (toGrid) {
      prevU.set(u);
      prevV.set(v);
      du.fill(0);
      dv.fill(0);
      u.fill(0);
      v.fill(0);
      for (let i = 0; i < nx * ny; i++) cellType[i] = s[i] === 0 ? SOLID : AIRC;
      this.jMin = ny;
    }
    for (let i = 0; i < this.np; i++) {
      const rx = pos[2 * i];
      if (rx < xa || rx >= xb) continue;
      const ry = pos[2 * i + 1];
      if (toGrid) {
        const xi = clamp(Math.floor(rx * h1), 0, nx - 1);
        const yi = clamp(Math.floor(ry * h1), 0, ny - 1);
        if (cellType[xi * n + yi] === AIRC) cellType[xi * n + yi] = FLUID;
        if (yi < this.jMin) this.jMin = yi;
      }
      const x = clamp(rx, H, xmax);
      const y = clamp(ry, H, ymax);
      if (!toGrid && pdens[Math.min(Math.floor(x * h1), nx - 1) * n + Math.min(Math.floor(y * h1), ny - 1)] < 1.2) continue; // respingo isolado: só gravidade (a grade zerava a velocidade junto às paredes = aderência)
      for (let comp = 0; comp < 2; comp++) {
        const dx = comp === 0 ? 0 : h2;
        const dy = comp === 0 ? h2 : 0;
        const x0 = Math.min(Math.floor((x - dx) * h1), nx - 2);
        const tx = (x - dx - x0 * H) * h1;
        const x1 = Math.min(x0 + 1, nx - 2);
        const y0 = Math.min(Math.floor((y - dy) * h1), ny - 2);
        const ty = (y - dy - y0 * H) * h1;
        const y1 = Math.min(y0 + 1, ny - 2);
        const sx = 1 - tx;
        const sy = 1 - ty;
        const d0 = sx * sy;
        const d1 = tx * sy;
        const d2 = tx * ty;
        const d3 = sx * ty;
        const n0 = x0 * n + y0;
        const n1 = x1 * n + y0;
        const n2 = x1 * n + y1;
        const n3 = x0 * n + y1;
        const pv = vel[2 * i + comp];
        if (toGrid) {
          const f = comp === 0 ? u : v;
          const dd = comp === 0 ? du : dv;
          f[n0] += pv * d0; dd[n0] += d0;
          f[n1] += pv * d1; dd[n1] += d1;
          f[n2] += pv * d2; dd[n2] += d2;
          f[n3] += pv * d3; dd[n3] += d3;
        } else {
          const f = comp === 0 ? u : v;
          const prevF = comp === 0 ? prevU : prevV;
          const off = comp === 0 ? n : 1;
          const v0 = cellType[n0] !== AIRC || cellType[n0 - off] !== AIRC ? d0 : 0;
          const v1 = cellType[n1] !== AIRC || cellType[n1 - off] !== AIRC ? d1 : 0;
          const v2 = cellType[n2] !== AIRC || cellType[n2 - off] !== AIRC ? d2 : 0;
          const v3 = cellType[n3] !== AIRC || cellType[n3 - off] !== AIRC ? d3 : 0;
          const d = v0 + v1 + v2 + v3;
          if (d > 0) {
            const pic = (v0 * f[n0] + v1 * f[n1] + v2 * f[n2] + v3 * f[n3]) / d;
            const corr = (v0 * (f[n0] - prevF[n0]) + v1 * (f[n1] - prevF[n1]) + v2 * (f[n2] - prevF[n2]) + v3 * (f[n3] - prevF[n3])) / d;
            vel[2 * i + comp] = ((1 - flip) * pic + flip * (pv + corr)) * this.damp;
          }
        }
      }
    }
    if (toGrid) {
      for (let c = 0; c < 2; c++) {
        const f = c === 0 ? u : v;
        const dd = c === 0 ? du : dv;
        for (let i = 0; i < f.length; i++) if (dd[i] > 0) f[i] /= dd[i];
      }
      for (let i = Math.max(0, this.c0 - 1); i <= Math.min(nx - 1, this.c1 + 1); i++)
        for (let j = 0; j < ny; j++) {
          const solid = cellType[i * n + j] === SOLID;
          if (solid || (i > 0 && cellType[(i - 1) * n + j] === SOLID)) u[i * n + j] = prevU[i * n + j];
          if (solid || (j > 0 && cellType[i * n + j - 1] === SOLID)) v[i * n + j] = prevV[i * n + j];
        }
    }
  }

  solve(iters: number, dt: number) {
    const kc = (DRIFT * H) / (dt * REST); // px/s de divergência por unidade de compressão (a demo original usa k=1 em unidades de metro)
    const { ny, u, v, s, cellType, pdens } = this;
    const n = ny;
    this.prevU.set(u); // FLIP: diferença = velocidade depois da pressão - antes
    this.prevV.set(v);
    const j0 = Math.max(1, this.jMin); // acima da 1ª linha com líquido só há ar
    for (let iter = 0; iter < iters; iter++)
      for (let i = this.c0; i <= this.c1; i++)
        for (let j = j0; j < ny - 1; j++) {
          const c = i * n + j;
          if (cellType[c] !== FLUID) continue;
          const l = c - n;
          const r = c + n;
          const b = c - 1;
          const t = c + 1;
          const sx0 = s[l];
          const sx1 = s[r];
          const sy0 = s[b];
          const sy1 = s[t];
          const ss = sx0 + sx1 + sy0 + sy1;
          if (ss === 0) continue;
          let div = u[r] - u[c] + v[t] - v[c];
          const comp = pdens[c] - this.rest; // correção de deriva: partículas muito juntas -> expande
          if (comp > 0) div -= comp * kc;
          const p = (-div / ss) * SOR;
          u[c] -= sx0 * p;
          u[r] += sx1 * p;
          v[c] -= sy0 * p;
          v[t] += sy1 * p;
        }
  }

  step(dt: number, ob: Ob | null) {
    const n = ob ? clamp(Math.ceil((Math.hypot(ob.vx, ob.vy) * dt) / H), 1, this.maxSub) : 1;
    const sdt = dt / n;
    this.damp = Math.exp(-KDAMP * sdt);
    for (let k = 0; k < n; k++) {
      this.setObstacle(ob);
      this.integrate(sdt);
      this.pushApart(2, k === 0);
      this.collide(ob);
      this.transfer(true, 0);
      this.density();
      this.solve(this.iters, sdt);
      this.transfer(false, FLIP_RATIO);
    }
  }

  /** Define a janela ativa: colunas com movimento (velocidade média da coluna > ACT px/s; o ruído de partícula isolada não conta) + margem, e a bolha (colunas bc±br). Devolve false se nada se move. */
  window(bc: number, br: number, bubMoving: boolean): boolean {
    const M = 6;
    const { pos, vel, colS, colN } = this;
    const xa = this.c0 * H;
    const xb = (this.c1 + 1) * H;
    colS.fill(0);
    colN.fill(0);
    for (let i = 0; i < this.np; i++) {
      const x = pos[2 * i];
      if (x < xa || x >= xb) continue;
      const c = Math.floor(x / H);
      colS[c] += Math.abs(vel[2 * i]) + Math.abs(vel[2 * i + 1]);
      colN[c]++;
    }
    let lo = 1e9;
    let hi = -1;
    for (let c = this.c0; c <= this.c1; c++)
      if (colN[c] > 0 && colS[c] > ACT * colN[c]) {
        if (c < lo) lo = c;
        if (c > hi) hi = c;
      }
    const moving = hi >= 0;
    if (br >= 0) {
      lo = Math.min(lo, bc - br);
      hi = Math.max(hi, bc + br);
    }
    if (hi < 0) {
      if (this.fresh) this.c0 = this.c1 = clamp(this.c0, 1, this.nx - 2); // nada se move: 1 coluna (custo ~0)
      return false;
    }
    const nlo = clamp(lo - M, 1, this.nx - 2);
    const nhi = clamp(hi + M, 1, this.nx - 2);
    // a janela só cresce enquanto acordada (onda em ponto de inversão não pode ser congelada no meio); reinicia ao dormir
    this.c0 = this.fresh ? nlo : Math.min(this.c0, nlo);
    this.c1 = this.fresh ? nhi : Math.max(this.c1, nhi);
    this.fresh = false;
    return moving || (br >= 0 && bubMoving);
  }
  stop() {
    this.vel.fill(0);
    this.fresh = true;
  }
}

interface Rect {
  x0: number;
  x1: number;
  top: number;
  bot: number;
  a: [number, number, number, number];
  ph: [number, number];
  Lt: number; // linhas de líquido de cada faixa
  Lb: number;
  pdT: number;
  pdB: number;
}
interface Sim {
  f: Fluid;
  r: Rect;
  topEdge: boolean;
  L: number;
  vao: WebGLVertexArrayObject;
  buf: WebGLBuffer;
  awake: boolean;
  awakeT: number;
  lx: number; // última posição da bolha na simulação
  ly: number;
}

/** Partículas em lattice 2x2 por célula (nx x ny), com leve jitter. */
function fillLattice(f: Fluid, L: number) {
  let k = 0;
  for (let i = 1; i < f.nx - 1; i++)
    for (let j = AIR + 1; j <= AIR + L; j++)
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 2; b++) {
          f.pos[2 * k] = (i + 0.25 + 0.5 * a) * H + (Math.random() - 0.5) * 0.8;
          f.pos[2 * k + 1] = (j + 0.25 + 0.5 * b) * H + (Math.random() - 0.5) * 0.8;
          k++;
        }
  f.np = k;
}
const TILE = 8; // colunas do padrão repetido
const templates = new Map<number, { pts: Float32Array; rest: number }>();
/** Estado de repouso (hidrostático) de L linhas de líquido: assenta uma faixa estreita e devolve um bloco de TILE colunas, repetível em x.
 *  Evita "afundamentos" locais (a lattice inicial não está em equilíbrio) que apareceriam só onde a simulação acordou. */
function restTemplate(L: number): { pts: Float32Array; rest: number } {
  let t = templates.get(L);
  if (t) return t;
  const f = new Fluid(2 * TILE + 2, AIR + L + 2, (2 * TILE) * L * 4);
  fillLattice(f, L);
  // densidade de repouso = média nas células com líquido do lattice inicial (como a demo original)
  f.walls();
  f.transfer(true, 0);
  f.density();
  let sum = 0;
  let nf = 0;
  for (let c = 0; c < f.nx * f.ny; c++) if (f.cellType[c] === FLUID) { sum += f.pdens[c]; nf++; }
  f.rest = sum / nf;
  for (let k = 0; k < 90; k++) f.step(1 / 60, null);
  const out: number[] = [];
  for (let i = 0; i < f.np; i++) {
    const x = f.pos[2 * i] - (TILE / 2 + 1) * H;
    if (x >= 0 && x < TILE * H) out.push(x, f.pos[2 * i + 1]);
  }
  t = { pts: Float32Array.from(out), rest: f.rest };
  templates.set(L, t);
  return t;
}

const VERT_FS = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(p*2.-1.,0.,1.); }`;
const PVERT = `#version 300 es
in vec2 a; uniform vec2 uOrg; uniform float uFlip; uniform vec2 uRes; uniform float uPt;
void main(){ vec2 vp = vec2(uOrg.x + a.x, uOrg.y + uFlip*a.y); gl_Position = vec4(vp.x/uRes.x*2.-1., 1.-vp.y/uRes.y*2., 0., 1.); gl_PointSize = uPt; }`;
const PFRAG = `#version 300 es
precision highp float; out vec4 o;
void main(){ vec2 c = gl_PointCoord*2.-1.; float r2 = dot(c,c); if (r2>1.) discard; o = vec4(vec3(exp(-4.5*r2)*${(0.0897 * (32 / SPLAT) ** 2).toFixed(5)}), 1.); }`;
const DRAW = `#version 300 es
precision highp float;
uniform sampler2D uDen; uniform vec2 uRes; uniform float uDpr; uniform float uT;
uniform int uN; uniform vec4 uR[${MAXR}]; uniform vec4 uA[${MAXR}]; uniform vec2 uP[${MAXR}]; uniform vec2 uL[${MAXR}];
out vec4 o;
const float TAU = 6.2831853;
const float AIRPX = ${AIR * H}.;
float sat(float raw, float ou, float in_){ return raw>0. ? (ou>0. ? ou*tanh(raw/ou) : 0.) : (in_>0. ? -in_*tanh(-raw/in_) : 0.); }
float amb(float x, float ph, float ou, float in_){
  if (ou+in_ <= 0.) return 0.;
  float v = .55*sin(x*TAU/1100.+ph*1.3+uT*.22) + .32*sin(x*TAU/640.+ph*2.3-uT*.17)
          + .15*sin(x*TAU/380.+ph*3.3+uT*.3) + .05*sin(x*TAU/170.+ph*4.3-uT*.12);
  v = tanh(v*1.7);
  return sat(v>0. ? v*ou : v*in_, ou, in_);
}
float dens(vec2 q){ return texture(uDen, vec2(q.x/uRes.x, 1.-q.y/uRes.y)).r; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y*uDpr - gl_FragCoord.y) / uDpr;
  float aa = 1./uDpr;
  float a = 0.;
  for (int i=0;i<${MAXR};i++){
    if (i>=uN) break;
    vec4 r = uR[i];
    if (p.y < r.y-AIRPX-60. || p.y > r.w+AIRPX+60.) continue;
    float xc = clamp(.5+(p.x-r.x)/aa,0.,1.) * clamp(.5+(r.z-p.x)/aa,0.,1.);
    if (xc <= 0.) continue;
    float tc, bc;
    float xs = clamp(p.x, r.x+${SPLAT / 2}., r.z-${SPLAT / 2}.); // junto às paredes metade da mancha cairia fora: prolonga a superfície de dentro (senão o canto arredonda)
    float ot = amb(p.x, uP[i].x, uA[i].x, uA[i].y);
    float ob = amb(p.x, uP[i].y, uA[i].z, uA[i].w);
    if (uL[i].x > 0.) {
      float yp = p.y + ot; float L = uL[i].x;
      float st = clamp(.5+(yp-(r.y+L-12.))/aa,0.,1.); // estático começa um pouco antes do piso
      float fl = smoothstep(r.y+L-44., r.y+L-12., yp); // piso de densidade com feather: cavidade que chega ao fundo fica arredondada e se une ao líquido
      float m = step(r.y-AIRPX, yp) * step(yp, r.y+L);
      tc = max(st, m*smoothstep(.42,.58,dens(vec2(xs, yp))+fl));
    } else tc = clamp(.5+(p.y-r.y)/aa,0.,1.);
    if (uL[i].y > 0.) {
      float yp = p.y - ob; float L = uL[i].y;
      float st = clamp(.5+((r.w-L+12.)-yp)/aa,0.,1.);
      float fl = smoothstep(r.w-L+44., r.w-L+12., yp);
      float m = step(r.w-L, yp) * step(yp, r.w+AIRPX);
      bc = max(st, m*smoothstep(.42,.58,dens(vec2(xs, yp))+fl));
    } else bc = clamp(.5+(r.w-p.y)/aa,0.,1.);
    a = max(a, xc*tc*bc);
  }
  o = vec4(vec3(11./255.)*a, a);
}`;

/** Inicia o efeito. Devolve false (sem tocar na página) se não houver WebGL2 com render em float. */
function start(): boolean {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return false;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return false;
  const html = document.documentElement;
  canvas.className = 'liquid';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const smooth = (a: number, b: number, v: number) => {
    const x = clamp((v - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };

  // ---------- GL ----------
  let pP: WebGLProgram, dP: WebGLProgram;
  let denTex: WebGLTexture, denFbo: WebGLFramebuffer;
  let lost = false;
  const U: Record<string, WebGLUniformLocation | null> = {};
  const loc = (p: WebGLProgram, k: string) => (U[`${p === pP ? 'p' : 'd'}.${k}`] ??= gl.getUniformLocation(p, k));
  const mk = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    return p;
  };
  let W = 0;
  let VH = 0; // altura da viewport
  let CH = 0; // altura do canvas: viewport + sobra acima/abaixo (ver oy no frame)
  let docH = 0;
  let oy = 0; // topo do canvas no documento
  let dpr = 1;
  let dw = 1;
  let dh = 1;
  const sims = new Map<string, Sim>();
  function allocDen() {
    if (denTex) gl!.deleteTexture(denTex);
    if (denFbo) gl!.deleteFramebuffer(denFbo);
    denTex = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, denTex);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA16F, dw, dh, 0, gl!.RGBA, gl!.HALF_FLOAT, null);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    denFbo = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, denFbo);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, denTex, 0);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
  }
  function buildGL() {
    for (const k in U) delete U[k];
    pP = mk(PVERT, PFRAG);
    dP = mk(VERT_FS, DRAW);
    gl!.enable(gl!.BLEND);
    allocDen();
  }
  try {
    buildGL();
  } catch (e) {
    console.warn('liquid: GL indisponível, mantendo o visual sólido', e);
    canvas.remove();
    return false;
  }

  // ---------- Estado ----------
  let rects: Rect[] = [];
  let raf = 0;
  let lastF = 0;
  let lastD = 0;
  let drawn = false;
  let ready = false;
  let denDirty = true;
  let lastSy = -1;
  let acc = 0; // tempo acumulado desde o último passo da simulação
  let clock = 0; // relógio da onda ambiente (s): só anda com o loop rodando, então pausar não dá salto na forma
  let lastInput = 0; // último scroll/ponteiro/resize (ms)
  let load = 0; // EMA (ms) do custo de um passo de simulação
  let quality = 0; // 0 = cheio; 1 e 2 = degradado
  let qualityT = 0;
  const ptr = { x: 0, y: 0, active: false, overUI: false, text: false };
  const bub = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, cvx: 0, cvy: 0, q: 0, qv: 0, w: 0, bell: 0, s: 0, d: clamp(innerWidth * 0.03, 28, 48) };
  const dot = matchMedia('(pointer: fine)').matches ? document.createElement('div') : null;
  if (dot) {
    dot.className = 'liquid-cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(dot);
  }

  function chainPad(el: HTMLElement, side: 'Top' | 'Bottom'): number {
    let sum = 0;
    let e: Element | null = el;
    for (let d = 0; e && d < 3; d++) {
      sum += parseFloat(getComputedStyle(e)[`padding${side}`]) || 0;
      e = side === 'Top' ? e.firstElementChild : e.lastElementChild;
    }
    return sum;
  }

  function disposeSims() {
    for (const s of sims.values()) {
      gl!.deleteBuffer(s.buf);
      gl!.deleteVertexArray(s.vao);
    }
    sims.clear();
  }

  function layout() {
    const A = clamp(innerWidth * 0.034, 20, 52);
    html.style.setProperty('--liquid-amp', `${A}px`);
    bub.d = clamp(innerWidth * 0.03, 28, 48);
    if (dot) dot.style.width = dot.style.height = `${bub.d}px`;
    const nW = html.clientWidth;
    const nH = html.clientHeight;
    // ponytail: DPR 1.5 e sobra de 1/4 de tela por lado; borda já é suavizada no shader. Subir se aparecer serrilhado/borda na rolagem rápida.
    const nDpr = Math.min(devicePixelRatio || 1, 1.5);
    docH = Math.ceil(document.body.getBoundingClientRect().height);
    const nCH = Math.min(Math.round(nH * 1.5), docH);
    if (nW !== W || nH !== VH || nDpr !== dpr || nCH !== CH) {
      W = nW;
      VH = nH;
      CH = nCH;
      lastSy = -1; // redimensionar apaga o canvas: força redesenho no próximo quadro
      dpr = nDpr;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(CH * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${CH}px`;
      dw = Math.ceil(W / DEN);
      dh = Math.ceil(CH / DEN);
      if (!lost) allocDen();
    }
    const headerH = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0;
    const sy0 = scrollY;
    const raw = [...document.querySelectorAll<HTMLElement>('.on-ink')].map((el) => {
      const r = el.getBoundingClientRect();
      let top = r.top + sy0;
      let padTop = chainPad(el, 'Top');
      const line = el.classList.contains('hero__bottom') ? el.parentElement?.querySelector<HTMLElement>('.hero__line--ink') : null;
      if (line) {
        top = line.getBoundingClientRect().top + sy0;
        padTop = chainPad(line, 'Top');
      }
      return { x0: r.left, x1: r.right, top, bot: r.bottom + sy0, padTop, padBot: chainPad(el, 'Bottom'), el, line };
    });
    const Aout = Math.min(A, 44);
    disposeSims(); // reinicializa a simulação no resize/relayout
    rects = raw.map((r, i) => {
      // colado no cabeçalho (estudos de caso) = borda reta: a onda para dentro abria um vão de papel logo abaixo dele
      const topFlat = r.top - headerH < 4 || raw.some((o, j) => j !== i && Math.abs(o.bot - r.top) < 4);
      const botFlat = r.bot > docH - 4 || raw.some((o, j) => j !== i && Math.abs(o.top - r.bot) < 4);
      const lim = (flat: boolean, pad: number): [number, number] => (flat ? [0, 0] : [Aout, clamp(Math.min(A, pad - 8), 0, A)]);
      const [tO, tI] = lim(topFlat, r.padTop);
      const [bO, bI] = lim(botFlat, r.padBot);
      // Fundo sólido sob o interior do bloco: só a faixa das bordas onduladas depende do canvas, então um quadro de atraso
      // (rolagem rápida, aba voltando, contexto perdido) nunca deixa uma área preta invisível.
      const inT = topFlat ? 0 : Math.max(tI, Math.min(100, (r.bot - r.top) / 2 - 1));
      const inB = botFlat ? 0 : Math.max(bI, Math.min(100, (r.bot - r.top) / 2 - 1));
      if (r.line) {
        r.el.style.setProperty('--ink-t', '0px');
        r.line.style.setProperty('--ink-t', `${inT}px`);
      } else r.el.style.setProperty('--ink-t', `${inT}px`);
      r.el.style.setProperty('--ink-b', `${inB}px`);
      const free = (tO + tI > 0 ? 1 : 0) + (bO + bI > 0 ? 1 : 0);
      const rows = clamp(Math.floor(((r.bot - r.top) / Math.max(free, 1) - 6) / H), 2, LIQ);
      return { x0: r.x0, x1: r.x1, top: r.top, bot: r.bot, a: [tO, tI, bO, bI], ph: [i * 1.7, i * 1.7 + 2.3], Lt: rows, Lb: rows, pdT: NaN, pdB: NaN };
    });
  }

  const sat = (raw: number, o: number, n: number) => (raw > 0 ? (o > 0 ? o * Math.tanh(raw / o) : 0) : n > 0 ? -n * Math.tanh(-raw / n) : 0);
  function amb(x: number, ph: number, o: number, n: number, t: number): number {
    if (o + n <= 0) return 0;
    let v = 0;
    for (let k = 0; k < 4; k++) v += WEIGHT[k] * Math.sin((x * TAU) / LEN[k] + ph * (k + 1.3) + t * SPEED[k]);
    v = Math.tanh(v * 1.7);
    return sat(v > 0 ? v * o : v * n, o, n);
  }
  const yTop = (r: Rect, x: number, t: number) => r.top - amb(x, r.ph[0], r.a[0], r.a[1], t);
  const yBot = (r: Rect, x: number, t: number) => r.bot + amb(x, r.ph[1], r.a[2], r.a[3], t);
  const live = (r: Rect, top: boolean) => (top ? r.a[0] + r.a[1] : r.a[2] + r.a[3]) > 0;

  function getSim(ri: number, r: Rect, topEdge: boolean): Sim {
    const key = `${ri}${topEdge ? 't' : 'b'}`;
    let s = sims.get(key);
    if (s) return s;
    const L = topEdge ? r.Lt : r.Lb;
    const nx = Math.ceil((r.x1 - r.x0) / H) + 2;
    const ny = AIR + L + 2;
    const maxP = (nx - 2) * L * 4 + 4 * TILE * L;
    const f = new Fluid(nx, ny, maxP);
    f.iters = quality ? (quality === 1 ? 12 : 8) : ITERS;
    f.maxSub = quality === 2 ? 2 : 4;
    const tpl = restTemplate(L);
    const tp = tpl.pts;
    f.rest = tpl.rest;
    let k = 0;
    for (let x0 = H; x0 < (nx - 1) * H; x0 += TILE * H)
      for (let q = 0; q < tp.length; q += 2) {
        const x = x0 + tp[q];
        if (x >= (nx - 1) * H) continue;
        f.pos[2 * k] = x;
        f.pos[2 * k + 1] = tp[q + 1];
        k++;
      }
    f.np = k;
    const vao = gl!.createVertexArray()!;
    const buf = gl!.createBuffer()!;
    gl!.bindVertexArray(vao);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
    gl!.bufferData(gl!.ARRAY_BUFFER, f.pos.byteLength, gl!.DYNAMIC_DRAW);
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, f.pos, 0, 2 * k);
    gl!.enableVertexAttribArray(0);
    gl!.vertexAttribPointer(0, 2, gl!.FLOAT, false, 0, 0);
    gl!.bindVertexArray(null);
    s = { f, r, topEdge, L, vao, buf, awake: false, awakeT: 0, lx: -1e9, ly: -1e9 };
    sims.set(key, s);
    denDirty = true;
    return s;
  }

  const rBuf = new Float32Array(MAXR * 4);
  const aBuf = new Float32Array(MAXR * 4);
  const pBuf = new Float32Array(MAXR * 2);
  const lBuf = new Float32Array(MAXR * 2);

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - lastF) / 1000, 1 / 30);
    lastF = now;
    acc += dt;
    clock += dt;
    let stepDt = 0; // passo fixo de 1/60 s (quadros intermediários só redesenham); se o monitor for lento (< 30 Hz) o passo cobre o tempo todo, no máx. 1/30 s
    if (acc >= SIM_DT - 0.0005) {
      stepDt = acc < 2 * SIM_DT ? SIM_DT : Math.min(acc, 1 / 30);
      acc = acc < 2 * SIM_DT ? acc - SIM_DT : 0;
    }

    // ---- bolha (física; velocidade de cursor para o fluido = Δpos/dt com EMA 0,5)
    if (dot) {
      const want = ptr.active && !ptr.text ? (ptr.overUI ? 1.5 : 1) : 0;
      if (bub.s < 0.02 && want) {
        bub.x = bub.px = ptr.x;
        bub.y = bub.py = ptr.y;
        bub.vx = bub.vy = bub.q = bub.qv = bub.cvx = bub.cvy = 0;
      }
      // colada no ponteiro (sem mola); a velocidade ainda é medida para a física da tinta
      if (dt > 0) {
        bub.vx = (ptr.x - bub.x) / dt;
        bub.vy = (ptr.y - bub.y) / dt;
      }
      bub.x = ptr.x;
      bub.y = ptr.y;
      bub.s += (want - bub.s) * Math.min(1, dt * 14);
      if (bub.s < 0.01) bub.s = 0;
      bub.qv += (-320 * bub.q - 14 * bub.qv) * dt;
      bub.q = clamp(bub.q + bub.qv * dt, -0.35, 0.35);
      dot.style.transform = `translate3d(${bub.x - bub.d / 2}px,${bub.y - bub.d / 2}px,0) scale(${(1 + 0.55 * bub.q) * bub.s},${(1 - bub.q) * bub.s})`;
      dot.style.opacity = bub.s ? '1' : '0';
      if (dt > 0) {
        bub.cvx = 0.5 * bub.cvx + 0.5 * ((bub.x - bub.px) / dt);
        bub.cvy = 0.5 * bub.cvy + 0.5 * ((bub.y - bub.py) / dt);
      }
      bub.px = bub.x;
      bub.py = bub.y;
      const cs = Math.hypot(bub.cvx, bub.cvy);
      if (cs < 15) bub.cvx = bub.cvy = 0; // parou: não gruda
      else if (cs > 1800) {
        bub.cvx *= 1800 / cs;
        bub.cvy *= 1800 / cs;
      }
    }

    const sy = scrollY;
    // O canvas fica no documento (absolute), não fixo na tela: a rolagem o move junto com o conteúdo no compositor, sem esperar
    // o próximo quadro do JS (com fixed a tinta ficava 1+ quadro atrás e descolava ao rolar rápido). A sobra de meia tela
    // acima/abaixo cobre a rolagem entre dois quadros; ele é recentrado a cada desenho.
    const oyT = clamp(Math.round(sy - (CH - VH) / 2), 0, Math.max(0, docH - CH));
    const vis = rects.map((r, i) => ({ r, i })).filter(({ r }) => r.bot - oyT + 100 + AIR * H >= 0 && r.top - oyT - 100 - AIR * H <= CH).slice(0, MAXR);
    if (!vis.length) {
      if (drawn) {
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
        gl!.clearColor(0, 0, 0, 0);
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        drawn = false;
      }
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }

    const t = clock * 1.6; // = ms/625
    const on = !!dot && bub.s > 0.3;
    const Rr = (bub.d / 2) * bub.s;
    const rx = Rr * (1 + 0.55 * bub.q);
    const ry = Rr * (1 - bub.q);
    const Rb = Rr + 2;
    const bx = bub.x;
    const by = bub.y;
    const spd = Math.hypot(bub.vx, bub.vy);

    // ---- profundidade da bolha (arrasto na tinta, aperto/esticada ao cruzar a superfície); a água em si é a simulação
    bub.w = bub.bell = 0;
    for (const { r } of vis) {
      if (!on || bx < r.x0 - Rb * 2 || bx > r.x1 + Rb * 2) {
        r.pdT = r.pdB = NaN;
        continue;
      }
      const yt = yTop(r, bx, t) - sy;
      const yb = yBot(r, bx, t) - sy;
      if (bx >= r.x0 && bx <= r.x1 && by > yt && by < yb) bub.w = Math.max(bub.w, smooth(0, 0.9 * Rb, Math.min(by - yt, yb - by)));
      for (const top of [true, false]) {
        if (!live(r, top)) continue;
        const d = top ? by - yt : yb - by;
        const pd = top ? r.pdT : r.pdB;
        if (!Number.isNaN(pd) && spd > 40 && pd < 0 !== d < 0) bub.qv += (d > 0 ? 10 : -8) * clamp(spd / 500, 0.4, 1);
        if (top) r.pdT = d;
        else r.pdB = d;
        bub.bell = Math.max(bub.bell, Math.exp(-((d / (0.45 * Rb)) ** 2)));
      }
    }

    // ---- simulações: cria as faixas visíveis, acorda as que a bolha alcança, dorme as calmas
    let stepped = false;
    let simT = 0;
    const rad = Math.sqrt(Math.max(rx, 0.01) * Math.max(ry, 0.01)); // raio equivalente da bolha deformada
    for (const { r, i } of vis)
      for (const top of [true, false]) {
        if (!live(r, top)) continue;
        const s = getSim(i, r, top);
        const stripH = (AIR + s.L) * H;
        const y0 = (top ? r.top - AIR * H : r.bot - s.L * H) - sy - 50 - Rb;
        const near = on && bx > r.x0 - Rb - 40 && bx < r.x1 + Rb + 40 && by > y0 && by < y0 + stripH + 100 + 2 * Rb;
        let ob: Ob | null = null;
        let touching = false;
        if (near) {
          // coordenadas da simulação: X = x - x0 + H; Y = distância (para dentro do bloco) da borda do ar + H
          // o deslocamento ambiente a(x,t) entra como translação vertical do sistema (a bolha vive no sistema achatado)
          const a = top ? amb(bx, r.ph[0], r.a[0], r.a[1], t) : amb(bx, r.ph[1], r.a[2], r.a[3], t);
          const yflat = top ? by + sy + a : by + sy - a;
          const Y = (top ? yflat - (r.top - AIR * H) : r.bot + AIR * H - yflat) + H;
          // bem fundo (perto do piso da faixa) a bolha vira "tinta": o vazio encolhe para não esmagar o líquido contra o piso
          const rEff = rad * (1 - smooth(0.2 * s.L * H, 0.65 * s.L * H, Y - (AIR + 1) * H));
          ob = { x: bx - r.x0 + H, y: Y, r: Math.max(rEff, 0.5), vx: bub.cvx, vy: top ? bub.cvy : -bub.cvy };
          // acorda quando a bolha se move (ou mudou de lugar) perto da faixa
          touching = ob.y + ob.r > (AIR + 1) * H - 24; // só mexe na água quando a bolha chega perto da superfície
          if (touching && (spd > 8 || Math.hypot(ob.x - s.lx, ob.y - s.ly) > 1)) {
            s.awake = true;
            s.awakeT = now;
          }
        }
        if (!s.awake || !stepDt) continue;
        const bc = ob ? Math.floor(ob.x / H) : 0;
        const br = ob && touching ? Math.ceil((ob.r + 2 * PR) / H) + 2 : -1;
        const act = s.f.window(bc, br, !!ob && (spd > 8 || Math.hypot(ob.x - s.lx, ob.y - s.ly) > 1));
        if (act) s.awakeT = now; // movimento (ou bolha tocando e se movendo): renova; sem isso congela depois de SETTLE_MS
        if (now - s.awakeT > SETTLE_MS) {
          s.awake = false; // calmo: congela em repouso
          s.f.stop();
          continue;
        }
        if (ob) {
          s.lx = ob.x;
          s.ly = ob.y;
        }
        const ts = performance.now();
        s.f.step(stepDt, ob);
        simT += performance.now() - ts;
        stepped = true;
        gl!.bindBuffer(gl!.ARRAY_BUFFER, s.buf);
        gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, s.f.pos, 0, 2 * s.f.np);
      }
    if (stepped) {
      load += 0.1 * (simT - load);
      if (now - qualityT > 700) {
        const q = load > BUDGET_MS ? Math.min(quality + 1, 2) : load < BUDGET_MS * 0.5 ? Math.max(quality - 1, 0) : quality;
        if (q !== quality) {
          quality = q;
          qualityT = now;
          for (const s of sims.values()) {
            s.f.iters = quality ? (quality === 1 ? 12 : 8) : ITERS;
            s.f.maxSub = quality === 2 ? 2 : 4;
          }
        }
      }
      denDirty = true;
    }

    // ocioso (sem simulação acordada nem entrada há IDLE_MS): onda congela e o loop dorme até o próximo scroll/ponteiro
    if (!stepped && oyT === lastSy && now - lastInput > IDLE_MS && ![...sims.values()].some((s) => s.awake)) {
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    if (!stepped && oyT === lastSy && now - lastD < 50) return; // sem passo novo nem recentrar: só a onda ambiente, ~20 fps (a bolha é DOM, não entra no canvas)
    lastD = now;
    if (oyT !== lastSy) {
      denDirty = true;
      oy = oyT;
      canvas.style.transform = `translate3d(0,${oy}px,0)`;
    }
    lastSy = oyT;

    // ---- textura de densidade (partículas, gaussiana aditiva)
    if (denDirty) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, denFbo);
      gl!.viewport(0, 0, dw, dh);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.blendFunc(gl!.ONE, gl!.ONE);
      gl!.useProgram(pP);
      gl!.uniform2f(loc(pP, 'uRes'), W, CH);
      gl!.uniform1f(loc(pP, 'uPt'), SPLAT / DEN); // mesmo raio em px CSS qualquer que seja a resolução da textura
      for (const s of sims.values()) {
        const r = s.r;
        const yy = (s.topEdge ? r.top - AIR * H : r.bot - s.L * H) - oy;
        if (yy > CH + 100 || yy + (AIR + s.L) * H < -100) continue;
        gl!.uniform2f(loc(pP, 'uOrg'), r.x0 - H, s.topEdge ? r.top - AIR * H - oy - H : r.bot + AIR * H - oy + H);
        gl!.uniform1f(loc(pP, 'uFlip'), s.topEdge ? 1 : -1);
        gl!.bindVertexArray(s.vao);
        gl!.drawArrays(gl!.POINTS, 0, s.f.np);
      }
      gl!.bindVertexArray(null);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      denDirty = false;
    }

    // ---- composição
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    gl!.useProgram(dP);
    rBuf.fill(0);
    lBuf.fill(0);
    vis.forEach(({ r }, k) => {
      rBuf.set([r.x0, r.top - oy, r.x1, r.bot - oy], k * 4);
      aBuf.set(r.a, k * 4);
      pBuf.set(r.ph, k * 2);
      lBuf.set([live(r, true) ? r.Lt * H : 0, live(r, false) ? r.Lb * H : 0], k * 2);
    });
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, denTex);
    gl!.uniform1i(loc(dP, 'uDen'), 0);
    gl!.uniform2f(loc(dP, 'uRes'), W, CH);
    gl!.uniform1f(loc(dP, 'uDpr'), canvas.width / W);
    gl!.uniform1f(loc(dP, 'uT'), t);
    gl!.uniform1i(loc(dP, 'uN'), vis.length);
    gl!.uniform4fv(loc(dP, 'uR'), rBuf);
    gl!.uniform4fv(loc(dP, 'uA'), aBuf);
    gl!.uniform2fv(loc(dP, 'uP'), pBuf);
    gl!.uniform2fv(loc(dP, 'uL'), lBuf);
    // só as faixas das bordas dependem do canvas (o interior sólido é do DOM, ver --ink-t/--ink-b): scissor nelas, o resto da tela não gasta fragmento
    const bands: number[][] = [];
    for (const { r } of vis) {
      bands.push(live(r, true) ? [r.top - oy - AIR * H - 8, r.top - oy + 110] : [r.top - oy - 4, r.top - oy + 4]);
      bands.push(live(r, false) ? [r.bot - oy - 110, r.bot - oy + AIR * H + 8] : [r.bot - oy - 4, r.bot - oy + 4]);
    }
    bands.sort((a, b) => a[0] - b[0]);
    gl!.enable(gl!.SCISSOR_TEST);
    const sc = canvas.height / CH;
    let cur: number[] | null = null;
    const flush = () => {
      if (!cur || cur[1] <= 0 || cur[0] >= CH) return;
      const y0 = Math.max(0, cur[0]);
      const y1 = Math.min(CH, cur[1]);
      gl!.scissor(0, Math.floor((CH - y1) * sc), canvas.width, Math.ceil((y1 - y0) * sc) + 1);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    };
    for (const b of bands) {
      if (cur && b[0] <= cur[1]) cur[1] = Math.max(cur[1], b[1]);
      else {
        flush();
        cur = [b[0], b[1]];
      }
    }
    flush();
    gl!.disable(gl!.SCISSOR_TEST);
    drawn = true;
    if (!ready) {
      ready = true;
      html.classList.add('liquid-ready');
    }
  }

  function wake() {
    lastInput = performance.now();
    if (!raf && !lost && !document.hidden) raf = requestAnimationFrame(frame);
  }
  if (dot) {
    addEventListener(
      'pointermove',
      (ev) => {
        if (ev.pointerType === 'touch') return;
        ptr.x = ev.clientX;
        ptr.y = ev.clientY;
        ptr.overUI = ev.target instanceof Element && !!ev.target.closest(UI);
        ptr.text = ev.target instanceof Element && !!ev.target.closest(TEXT);
        if (!ptr.active) {
          ptr.active = true;
          html.classList.add('liquid-bubble');
        }
        wake();
      },
      { passive: true },
    );
    document.addEventListener('pointerout', (ev) => {
      if (!ev.relatedTarget) {
        ptr.active = false;
        html.classList.remove('liquid-bubble');
      }
    });
    addEventListener('blur', () => {
      ptr.active = false;
      html.classList.remove('liquid-bubble');
    });
  }
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      lastF = performance.now(); // sem salto de dt ao voltar
      wake();
    }
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    ready = false;
    html.classList.remove('liquid-ready');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    try {
      disposeSims();
      buildGL();
      drawn = false;
      denDirty = true;
      wake();
    } catch {
      /* mantém o visual sólido */
    }
  });
  // ponytail: faixa simulada de largura total do bloco mesmo parada (dorme congelada); janela local seria o próximo corte de custo.
  // ponytail: a bolha vive no sistema "achatado" (sem a ondulação ambiente); com inclinação alta o contorno do vazio deforma poucos px.
  new ResizeObserver(() => {
    layout();
    denDirty = true;
    wake();
  }).observe(document.body);
  return true;
}

// desfaz o que o script inline do layout adicionou: visual sólido
const off = () => document.documentElement.classList.remove('liquid-on');
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('ResizeObserver' in window)) off();
else {
  // fora do caminho crítico do carregamento: até o canvas desenhar, o fundo sólido do DOM cobre (liquid-ready só entra depois)
  const boot = () => start() || off();
  if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1500 });
  else setTimeout(boot, 200);
}
