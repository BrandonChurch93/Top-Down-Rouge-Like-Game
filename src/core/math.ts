// The rules' own mathematics: sin, cos, tan, atan, atan2, asin, acos, exp, log, pow, powInt, hypot, cbrt.
//
// WHAT IT IS FOR. The rules of the game (src/sim/) and the riders (bots/) must give the same state, bit for
// bit, in Node and in every browser. The language leaves Math.sin, cos, tan, atan, atan2, asin, acos, pow,
// exp, log, cbrt (and hypot) to the engine, and the engines differ in the last bit (MEASURED Dec 2, 2026:
// Node 20.20.2 against this machine's Chromium, see tools/mathcheck.mjs). The functions below are built ONLY
// from + - * /, comparisons, Math.sqrt, Math.abs, Math.floor and number literals, each of which IEEE 754 and
// the language fix to the bit; JavaScript never fuses a multiply and an add. No typed array, no bit
// operator, no state, no allocation in a call, no import.
//
// THE ONE RULE. In src/sim/ and bots/ every sin, cos, tan, atan, atan2, asin, acos, pow, exp, log, hypot,
// cbrt comes from here (import { sin } from '<relative path>/core/math'); Math.sqrt, abs, floor, ceil,
// round, trunc, sign, min, max are free. tests/engine-math.test.ts holds the ban.
//
// WHAT WAS PORTED (fdlibm 5.3, Sun Microsystems, with FreeBSD msun's later forms of the two kernels):
//   sin, cos   __kernel_sin and __kernel_cos (k_sin.c, k_cos.c) with their published coefficients S1..S6, C1..C6.
//   reduction  __ieee754_rem_pio2's Cody and Waite reduction in three parts of pi/2 (33 + 33 + 33 bits and a
//              tail, e_rem_pio2.c), all three steps always taken, good for |x| < 2^20 * pi/2 (1,647,099).
//              Past it, to |x| < 2^52: the same subtraction with pi/2 in three whole doubles and error-free
//              products (Dekker 1971, Knuth's two-sum). At 2^52 and past it: NaN (PICK, see below).
//   tan        the two kernels divided, sin / cos or -cos / sin (not fdlibm's __kernel_tan).
//   atan       s_atan.c, coefficients aT0..aT10 and its four break points. atan2: e_atan2.c's case table.
//   asin, acos e_asin.c and e_acos.c, coefficients pS0..pS5 and qS1..qS4; the "low word cleared" of the
//              square root is Veltkamp's split (26 bits), which keeps the same exactness.
//   exp        e_exp.c: Cody and Waite reduction by ln 2 in two parts, coefficients P1..P5.
//   log, pow   one double-double logarithm: log(m) = 2 atanh(s), s = (m - 1) / (m + 1), the identity of
//              e_log.c, with the Taylor coefficients 1/3 .. 1/25 and error-free transforms in the place of
//              e_log.c's and e_pow.c's bit tricks (those need the words of a double). pow(x, y) is
//              exp(y * log x) with the product and the exponential carried in two doubles.
//   cbrt       exp(log(x) / 3), then one Newton step whose remainder is computed without error.
// Every fdlibm constant is written as its shortest decimal that reads back to the same double (17 digits
// at most): the language lets an engine round a literal of more than 20 digits either way.
//
// PICKS (the plan does not speak of these; each is the reading easiest to undo):
//   PICK 1  sin, cos, tan of |x| >= 2^52 (4.5e15) give NaN. Such an angle is a fault of the caller, and a
//           NaN is seen where a wrong but tidy number is not. (Math gives a number there.)
//   PICK 2  pow uses powInt for a whole exponent of |n| <= POW_INT_MAX = 3 (x * (x * x): worst case 1 ulp,
//           1.5 with the division of a negative n); a larger whole exponent takes the general path, which is
//           more exact. powInt itself takes any whole n.
//   PICK 3  powInt of an n that is not whole takes its whole part toward zero; of an n that is not finite, NaN.
//   PICK 4  pow(x, 0.5) is Math.sqrt(x) for a finite x > 0 (correctly rounded).
//
// MEASURED (Dec 2, 2026, Node 20.20.2, tests/core/math.test.ts and tools/mathcheck.mjs):
//   Accuracy: the largest distance from Node's Math on 200,000 seeded arguments a function (Math itself may be
//   an ulp from the truth): sin 1, cos 1, tan 2, atan 0, atan2 1, asin 0, acos 0, exp 1, log 1, pow 2, cbrt 1 ulp;
//   hypot 0 from Math.sqrt(x * x + y * y) (2 from Math.hypot). Far angles, 2^21 <= |x| < 2^52: sin 1, cos 1, tan 2.
//   Good range of the angles: the three-part reduction to |x| < 1,647,099 (the rules reach 1e5), the far
//   reduction from there to 2^52; both under 2 ulp. Monotone on every grid of the test, steps of one ulp among them.
//   Speed, ns a call in Node, this module / Math: sin 46 / 30, cos 58 / 31, tan 54 / 35, atan 43 / 20,
//   atan2 54 / 28, asin 20 / 12, acos 22 / 11, exp 52 / 24, log 55 / 19, pow 90 / 55, hypot 20 / 10, cbrt 138 / 21.
//   Engines (npm run mathcheck): 0 of 200,000 results a function differ between Node 20.20.2 and Chromium
//   159.0.8154.6, plain and minified; Math's own differ there in 5,056 (sin) to 20,582 (atan2) of 200,000.

export const PI = 3.141592653589793;
export const TAU = 6.283185307179586;

// Powers of two, each exact.
const SPLIT = 134217729; // 2^27 + 1, Veltkamp's splitter
const P32 = 4294967296;
const P64 = P32 * P32;
const P128 = P64 * P64;
const P256 = P128 * P128;
const P512 = P256 * P256;
const M16 = 1 / 65536;
const M32 = 1 / P32;
const M64 = 1 / P64;
const M128 = 1 / P128;
const M256 = 1 / P256;
const M512 = 1 / P512;
const P52 = 4503599627370496;
const P53 = 9007199254740992;
const P54 = 18014398509481984;
const P162 = P128 * P32 * 4;
const M162 = 1 / P162;
const M54 = 1 / P54;
const M1000 = M512 * M256 * M128 * M64 * M32 * (1 / 256);
const MIN_NORMAL = 2.2250738585072014e-308;
const SQRT2 = 1.4142135623730951;

// pi/2 and its parts.
const PIO4 = 0.7853981633974483;
const PIO2_HI = 1.5707963267948966;
const PIO2_LO = 6.123233995736766e-17;
const PI_LO = 1.2246467991473532e-16;
const INVPIO2 = 0.6366197723675814;
const PIO2_1 = 1.5707963267341256; // the first 33 bits of pi/2
const PIO2_2 = 6.077100506303966e-11; // the second 33 bits
const PIO2_3 = 2.0222662487111665e-21; // the third 33 bits
const PIO2_3T = 8.4784276603689e-32;
const MEDIUM_MAX = 1048576 * PIO2_HI; // 2^20 * pi/2
// pi/2 in three whole doubles, for the far reduction.
const C1 = PIO2_HI;
const C2 = PIO2_LO;
const C3 = -1.4973849048591698e-33;
const C1H = SPLIT * C1 - (SPLIT * C1 - C1);
const C1L = C1 - C1H;
const C2H = SPLIT * C2 - (SPLIT * C2 - C2);
const C2L = C2 - C2H;

// __kernel_sin, __kernel_cos
const S1 = -0.16666666666666632;
const S2 = 0.00833333333332249;
const S3 = -0.0001984126982985795;
const S4 = 2.7557313707070068e-06;
const S5 = -2.5050760253406863e-08;
const S6 = 1.58969099521155e-10;
const K1 = 0.0416666666666666;
const K2 = -0.001388888888887411;
const K3 = 2.480158728947673e-05;
const K4 = -2.7557314351390663e-07;
const K5 = 2.087572321298175e-09;
const K6 = -1.1359647557788195e-11;

// atan
const ATANHI0 = 0.4636476090008061;
const ATANHI1 = 0.7853981633974483;
const ATANHI2 = 0.982793723247329;
const ATANHI3 = 1.5707963267948966;
const ATANLO0 = 2.2698777452961687e-17;
const ATANLO1 = 3.061616997868383e-17;
const ATANLO2 = 1.3903311031230998e-17;
const ATANLO3 = 6.123233995736766e-17;
const AT0 = 0.3333333333333293;
const AT1 = -0.19999999999876483;
const AT2 = 0.14285714272503466;
const AT3 = -0.11111110405462356;
const AT4 = 0.09090887133436507;
const AT5 = -0.0769187620504483;
const AT6 = 0.06661073137387531;
const AT7 = -0.058335701337905735;
const AT8 = 0.049768779946159324;
const AT9 = -0.036531572744216916;
const AT10 = 0.016285820115365782;

// asin, acos
const PS0 = 0.16666666666666666;
const PS1 = -0.3255658186224009;
const PS2 = 0.20121253213486293;
const PS3 = -0.04005553450067941;
const PS4 = 0.0007915349942898145;
const PS5 = 3.479331075960212e-05;
const QS1 = -2.403394911734414;
const QS2 = 2.0209457602335057;
const QS3 = -0.6882839716054533;
const QS4 = 0.07703815055590194;

// exp
const LN2_HI = 0.6931471803691238;
const LN2_LO = 1.9082149292705877e-10;
const INVLN2 = 1.4426950408889634;
const P1 = 0.16666666666666602;
const P2 = -0.0027777777777015593;
const P3 = 6.613756321437934e-05;
const P4 = -1.6533902205465252e-06;
const P5 = 4.1381367970572385e-08;

/** pow hands a whole exponent of this size or less to powInt (PICK 2). */
const POW_INT_MAX = 3;

/** 2^k for a whole k from -1022 to 1023, exact. */
function twoPow(k: number): number {
  let p = 1;
  let e = k;
  if (e >= 0) {
    if (e >= 512) { p *= P512; e -= 512; }
    if (e >= 256) { p *= P256; e -= 256; }
    if (e >= 128) { p *= P128; e -= 128; }
    if (e >= 64) { p *= P64; e -= 64; }
    if (e >= 32) { p *= P32; e -= 32; }
    if (e >= 16) { p *= 65536; e -= 16; }
    if (e >= 8) { p *= 256; e -= 8; }
    if (e >= 4) { p *= 16; e -= 4; }
    if (e >= 2) { p *= 4; e -= 2; }
    if (e >= 1) p *= 2;
  } else {
    e = -e;
    if (e >= 512) { p *= M512; e -= 512; }
    if (e >= 256) { p *= M256; e -= 256; }
    if (e >= 128) { p *= M128; e -= 128; }
    if (e >= 64) { p *= M64; e -= 64; }
    if (e >= 32) { p *= M32; e -= 32; }
    if (e >= 16) { p *= M16; e -= 16; }
    if (e >= 8) { p *= 0.00390625; e -= 8; }
    if (e >= 4) { p *= 0.0625; e -= 4; }
    if (e >= 2) { p *= 0.25; e -= 2; }
    if (e >= 1) p *= 0.5;
  }
  return p;
}

/** __kernel_sin: sin(x + y) for |x| <= pi/4, y the tail of x. */
function ksin(x: number, y: number): number {
  const z = x * x;
  const w = z * z;
  const r = S2 + z * (S3 + z * S4) + z * w * (S5 + z * S6);
  const v = z * x;
  if (y === 0) return x + v * (S1 + z * r);
  return x - ((z * (0.5 * y - v * r) - y) - v * S1);
}

/** __kernel_cos: cos(x + y) for |x| <= pi/4, y the tail of x. */
function kcos(x: number, y: number): number {
  const z = x * x;
  let w = z * z;
  const r = z * (K1 + z * (K2 + z * K3)) + w * w * (K4 + z * (K5 + z * K6));
  const hz = 0.5 * z;
  w = 1 - hz;
  return w + (((1 - w) - hz) + (z * r - x * y));
}

/**
 * For ax >= 0: mode 0 gives sin(ax + shift * pi/2), mode 1 gives tan(ax). The argument is brought into
 * [-pi/4, pi/4] as a head and a tail; the quarter turn counted on the way picks the kernel.
 */
function trig(ax: number, shift: number, mode: number): number {
  if (!(ax < P52)) return NaN; // NaN, an infinity, or past the range (PICK 1)
  let y0: number;
  let y1: number;
  let n: number;
  if (ax <= PIO4) {
    y0 = ax;
    y1 = 0;
    n = 0;
  } else if (ax < MEDIUM_MAX) {
    // __ieee754_rem_pio2, the middle path, with all three steps always taken.
    n = Math.floor(ax * INVPIO2 + 0.5);
    const r1 = ax - n * PIO2_1; // exact
    const w2 = n * PIO2_2; // exact
    const r2 = r1 - w2;
    const d2 = (r1 - r2) - w2; // what the last line rounded away
    const w3 = n * PIO2_3; // exact
    const r = r2 - w3;
    const w = n * PIO2_3T - ((r2 - r) - w3) - d2;
    y0 = r - w;
    y1 = (r - y0) - w;
  } else {
    // The far path: x - n * (C1 + C2 + C3), every product and sum without error but the last.
    n = Math.floor(ax * INVPIO2 + 0.5);
    const cn = SPLIT * n;
    const nh = cn - (cn - n);
    const nl = n - nh;
    const ph = n * C1;
    const pl = ((nh * C1H - ph) + nh * C1L + nl * C1H) + nl * C1L;
    const qh = n * C2;
    const ql = ((nh * C2H - qh) + nh * C2L + nl * C2H) + nl * C2L;
    const r0 = ax - ph; // exact
    const s1 = r0 - pl;
    let bb = s1 - r0;
    const e1 = (r0 - (s1 - bb)) + (-pl - bb);
    const s2 = s1 - qh;
    bb = s2 - s1;
    const e2 = (s1 - (s2 - bb)) + (-qh - bb);
    const tail = ((e1 + e2) - ql) - n * C3;
    y0 = s2 + tail;
    y1 = (s2 - y0) + tail;
    // n may be one off when ax * (2/pi) has no room for its fraction: one step puts it right.
    if (y0 > PIO4 || y0 < -PIO4) {
      const d = y0 > 0 ? 1 : -1;
      n += d;
      const a = y0 - d * C1;
      bb = a - y0;
      const ea = (y0 - (a - bb)) + (-d * C1 - bb);
      const lo = (ea + y1) - d * C2;
      y0 = a + lo;
      y1 = (a - y0) + lo;
    }
  }
  if (mode === 1) {
    const s = ksin(y0, y1);
    const c = kcos(y0, y1);
    return n - 2 * Math.floor(n / 2) === 0 ? s / c : -c / s;
  }
  const m = n + shift;
  const q = m - 4 * Math.floor(m / 4);
  if (q === 0) return ksin(y0, y1);
  if (q === 1) return kcos(y0, y1);
  if (q === 2) return -ksin(y0, y1);
  return -kcos(y0, y1);
}

export function sin(x: number): number {
  const ax = Math.abs(x);
  if (ax < 7.450580596923828e-09) return x; // 2^-27: sin(x) is x, and a zero keeps its sign
  return x < 0 ? -trig(ax, 0, 0) : trig(ax, 0, 0);
}

export function cos(x: number): number {
  return trig(Math.abs(x), 1, 0);
}

export function tan(x: number): number {
  const ax = Math.abs(x);
  if (ax < 7.450580596923828e-09) return x;
  return x < 0 ? -trig(ax, 0, 1) : trig(ax, 0, 1);
}

export function atan(x: number): number {
  if (x !== x) return NaN;
  const neg = x < 0;
  let a = neg ? -x : x;
  if (a >= 7.378697629483821e+19) return neg ? -(ATANHI3 + ATANLO3) : ATANHI3 + ATANLO3; // 2^66
  let id: number;
  if (a < 0.4375) {
    if (a < 1.862645149230957e-09) return x; // 2^-29
    id = -1;
    a = x;
  } else if (a < 1.1875) {
    if (a < 0.6875) { id = 0; a = (2 * a - 1) / (2 + a); }
    else { id = 1; a = (a - 1) / (a + 1); }
  } else if (a < 2.4375) { id = 2; a = (a - 1.5) / (1 + 1.5 * a); }
  else { id = 3; a = -1 / a; }
  const z = a * a;
  const w = z * z;
  const s1 = z * (AT0 + w * (AT2 + w * (AT4 + w * (AT6 + w * (AT8 + w * AT10)))));
  const s2 = w * (AT1 + w * (AT3 + w * (AT5 + w * (AT7 + w * AT9))));
  if (id < 0) return a - a * (s1 + s2);
  const hi = id === 0 ? ATANHI0 : id === 1 ? ATANHI1 : id === 2 ? ATANHI2 : ATANHI3;
  const lo = id === 0 ? ATANLO0 : id === 1 ? ATANLO1 : id === 2 ? ATANLO2 : ATANLO3;
  const r = hi - ((a * (s1 + s2) - lo) - a);
  return neg ? -r : r;
}

export function atan2(y: number, x: number): number {
  if (x !== x || y !== y) return NaN;
  const yNeg = y < 0 || (y === 0 && 1 / y < 0);
  const xNeg = x < 0 || (x === 0 && 1 / x < 0);
  if (y === 0) return xNeg ? (yNeg ? -PI : PI) : y;
  if (x === 0) return yNeg ? -PIO2_HI : PIO2_HI;
  if (x === Infinity || x === -Infinity) {
    if (y === Infinity || y === -Infinity) {
      const q = xNeg ? 3 * PIO4 : PIO4;
      return yNeg ? -q : q;
    }
    return xNeg ? (yNeg ? -PI : PI) : yNeg ? -0 : 0;
  }
  if (y === Infinity || y === -Infinity) return yNeg ? -PIO2_HI : PIO2_HI;
  const z = atan(Math.abs(y / x));
  if (xNeg) return yNeg ? (z - PI_LO) - PI : PI - (z - PI_LO);
  return yNeg ? -z : z;
}

export function asin(x: number): number {
  const ax = Math.abs(x);
  if (!(ax < 1)) {
    if (ax === 1) return x * PIO2_HI + x * PIO2_LO;
    return NaN;
  }
  if (ax < 0.5) {
    if (ax < 7.450580596923828e-09) return x; // 2^-27
    const t = x * x;
    const p = t * (PS0 + t * (PS1 + t * (PS2 + t * (PS3 + t * (PS4 + t * PS5)))));
    const q = 1 + t * (QS1 + t * (QS2 + t * (QS3 + t * QS4)));
    return x + x * (p / q);
  }
  const t = (1 - ax) * 0.5;
  const p = t * (PS0 + t * (PS1 + t * (PS2 + t * (PS3 + t * (PS4 + t * PS5)))));
  const q = 1 + t * (QS1 + t * (QS2 + t * (QS3 + t * QS4)));
  const s = Math.sqrt(t);
  let r: number;
  if (ax >= 0.975) {
    r = PIO2_HI - (2 * (s + s * (p / q)) - PIO2_LO);
  } else {
    const cs = SPLIT * s;
    const w = cs - (cs - s); // the head of s, 26 bits: w * w is exact
    const c = (t - w * w) / (s + w);
    const pp = 2 * s * (p / q) - (PIO2_LO - 2 * c);
    const qq = PIO4 - 2 * w;
    r = PIO4 - (pp - qq);
  }
  return x < 0 ? -r : r;
}

export function acos(x: number): number {
  const ax = Math.abs(x);
  if (!(ax < 1)) {
    if (x === 1) return 0;
    if (x === -1) return PI + 2 * PIO2_LO;
    return NaN;
  }
  if (ax < 0.5) {
    if (ax < 6.938893903907228e-18) return PIO2_HI + PIO2_LO; // 2^-57
    const z = x * x;
    const p = z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
    const q = 1 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));
    return PIO2_HI - (x - (PIO2_LO - x * (p / q)));
  }
  const z = (1 - ax) * 0.5;
  const p = z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
  const q = 1 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));
  const s = Math.sqrt(z);
  const r = p / q;
  if (x < 0) {
    const w = r * s - PIO2_LO;
    return PI - 2 * (s + w);
  }
  const cs = SPLIT * s;
  const df = cs - (cs - s);
  const c = (z - df * df) / (s + df);
  const w = r * s + c;
  return 2 * (df + w);
}

/** exp(hi0 + lo0) for a finite hi0 and a small lo0: e_exp.c with the tail of the argument carried through. */
function expCore(hi0: number, lo0: number): number {
  if (hi0 > 710) return Infinity;
  if (hi0 < -746) return 0;
  const k = Math.floor(hi0 * INVLN2 + 0.5);
  const hi = hi0 - k * LN2_HI; // exact
  const lo = k * LN2_LO - lo0;
  const r = hi - lo;
  const t = r * r;
  const c = r - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
  const y = 1 - ((lo - (r * c) / (2 - c)) - hi);
  if (k === 0) return y;
  if (k > 1023) return y * 2 * twoPow(k - 1);
  if (k >= -1021) return y * twoPow(k);
  return y * twoPow(k + 1000) * M1000;
}

export function exp(x: number): number {
  if (x !== x) return NaN;
  return expCore(x, 0);
}

/**
 * For a finite ax > 0: the logarithm of ax as two doubles (head and tail, about 2^-64 of it wrong).
 * withPow false: gives the head, log(ax). withPow true: gives exp(y * log(ax)), ax to the power y.
 */
function logPow(ax: number, y: number, withPow: boolean): number {
  // ax = 2^k * m, m in [sqrt(1/2), sqrt(2)): by exact products with powers of two.
  let m = ax;
  let k = 0;
  if (m < MIN_NORMAL) { m *= P54; k = -54; }
  if (m >= 2) {
    if (m >= P512) { m *= M512; k += 512; }
    if (m >= P256) { m *= M256; k += 256; }
    if (m >= P128) { m *= M128; k += 128; }
    if (m >= P64) { m *= M64; k += 64; }
    if (m >= P32) { m *= M32; k += 32; }
    if (m >= 65536) { m *= M16; k += 16; }
    if (m >= 256) { m *= 0.00390625; k += 8; }
    if (m >= 16) { m *= 0.0625; k += 4; }
    if (m >= 4) { m *= 0.25; k += 2; }
    if (m >= 2) { m *= 0.5; k += 1; }
  } else if (m < 1) {
    if (m < 2 * M512) { m *= P512; k -= 512; }
    if (m < 2 * M256) { m *= P256; k -= 256; }
    if (m < 2 * M128) { m *= P128; k -= 128; }
    if (m < 2 * M64) { m *= P64; k -= 64; }
    if (m < 2 * M32) { m *= P32; k -= 32; }
    if (m < 2 * M16) { m *= 65536; k -= 16; }
    if (m < 0.0078125) { m *= 256; k -= 8; }
    if (m < 0.125) { m *= 16; k -= 4; }
    if (m < 0.5) { m *= 4; k -= 2; }
    if (m < 1) { m *= 2; k -= 1; }
  }
  if (m > SQRT2) { m *= 0.5; k += 1; }

  // s = (m - 1) / (m + 1) as sh + sl.
  const f = m - 1; // exact
  const dh = m + 1;
  const dl = m >= 1 ? 1 - (dh - m) : m - (dh - 1);
  const sh = f / dh;
  let cc = SPLIT * sh;
  const ah = cc - (cc - sh);
  const al = sh - ah;
  cc = SPLIT * dh;
  const bh = cc - (cc - dh);
  const bl = dh - bh;
  const ph = sh * dh;
  const pl = ((ah * bh - ph) + ah * bl + al * bh) + al * bl;
  const sl = (((f - ph) - pl) - sh * dl) / dh;
  // z = s * s as qh + ql.
  const qh = sh * sh;
  const ql = (((ah * ah - qh) + 2 * ah * al) + al * al) + 2 * sh * sl;
  // atanh(s) = s + s * (z/3 + z^2/5 + ... + z^12/25): the bracket as th + tl.
  const tt = qh * qh * (1 / 5 + qh * (1 / 7 + qh * (1 / 9 + qh * (1 / 11 + qh * (1 / 13 + qh * (1 / 15 + qh * (1 / 17 + qh * (1 / 19 + qh * (1 / 21 + qh * (1 / 23 + qh * (1 / 25)))))))))));
  const th = qh / 3;
  const tl = (((qh - 2 * th) - th) + ql) / 3 + tt;
  cc = SPLIT * th;
  const ch = cc - (cc - th);
  const cl = th - ch;
  const uh = sh * th;
  const ul = (((ah * ch - uh) + ah * cl + al * ch) + al * cl) + (sh * tl + sl * th);
  const vh = sh + uh;
  const lml = 2 * (((uh - (vh - sh)) + sl) + ul);
  const lmh = 2 * vh;
  // log(ax) = k * ln 2 + log(m) as lh + ll.
  let lh: number;
  let ll: number;
  if (k === 0) {
    lh = lmh + lml;
    ll = lml - (lh - lmh);
  } else {
    const a = k * LN2_HI; // exact
    const b = a + lmh;
    const lo = (lmh - (b - a)) + (lml + k * LN2_LO);
    lh = b + lo;
    ll = lo - (lh - b);
  }
  if (!withPow) return lh;
  // y * (lh + ll) as zh + zl, then the exponential of it.
  cc = SPLIT * y;
  const yh = cc - (cc - y);
  const yl = y - yh;
  cc = SPLIT * lh;
  const gh = cc - (cc - lh);
  const gl = lh - gh;
  const zh = y * lh;
  const zl = (((yh * gh - zh) + yh * gl + yl * gh) + yl * gl) + y * ll;
  return expCore(zh, zl);
}

export function log(x: number): number {
  if (x !== x || x < 0) return NaN;
  if (x === 0) return -Infinity;
  if (x === Infinity) return Infinity;
  return logPow(x, 0, false);
}

/**
 * x to a whole power n by squaring, the multiplications in one fixed order (the bits of n from the lowest).
 * A negative n gives 1 / powInt(x, -n).
 */
export function powInt(x: number, n: number): number {
  if (n !== n || n === Infinity || n === -Infinity) return NaN; // PICK 3
  let e = Math.floor(Math.abs(n)); // PICK 3: the whole part toward zero
  let b = x;
  let r = 1;
  while (e >= 1) {
    const h = Math.floor(e / 2);
    if (e - 2 * h === 1) r *= b;
    e = h;
    if (e >= 1) b *= b;
  }
  return n < 0 ? 1 / r : r;
}

export function pow(x: number, y: number): number {
  if (y !== y) return NaN;
  if (y === 0) return 1;
  if (x !== x) return NaN;
  if (y === 1) return x;
  if (y === 2) return x * x;
  const ax = Math.abs(x);
  if (y === Infinity || y === -Infinity) {
    if (ax === 1) return NaN;
    return (ax > 1) === (y > 0) ? Infinity : 0;
  }
  const ay = Math.abs(y);
  const whole = Math.floor(y) === y;
  const odd = whole && ay < P53 && Math.floor(y / 2) * 2 !== y;
  if (ax === Infinity || ax === 0) {
    const neg = odd && (x < 0 || (x === 0 && 1 / x < 0));
    if ((ax === Infinity) === (y > 0)) return neg ? -Infinity : Infinity;
    return neg ? -0 : 0;
  }
  if (x < 0 && !whole) return NaN;
  if (y === 0.5) return Math.sqrt(x); // PICK 4
  const sign = x < 0 && odd ? -1 : 1;
  if (whole && ay <= POW_INT_MAX) {
    const p = powInt(ax, ay);
    if (p > 1e-280 && p < 1e280) return sign * (y < 0 ? 1 / p : p);
  }
  if (ax === 1) return sign;
  if (ay > P64) return (ax > 1) === (y > 0) ? sign * Infinity : sign * 0;
  return sign * logPow(ax, y, true);
}

/** Math.sqrt(x * x + y * y); only where that sum leaves the range of a double is it scaled first. */
export function hypot(x: number, y: number): number {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (ax === Infinity || ay === Infinity) return Infinity;
  const s = ax * ax + ay * ay;
  if (s < 1e-280 || s === Infinity) {
    const m = ax > ay ? ax : ay;
    if (m === 0) return 0;
    const a = ax / m;
    const b = ay / m;
    return m * Math.sqrt(a * a + b * b);
  }
  return Math.sqrt(s);
}

export function cbrt(x: number): number {
  if (x !== x || x === 0 || x === Infinity || x === -Infinity) return x;
  let a = Math.abs(x);
  let post = 1;
  if (a < 1e-280) { a *= P162; post = M54; }
  else if (a > 1e280) { a *= M162; post = P54; }
  let t = expCore(logPow(a, 0, false) / 3, 0);
  // One Newton step, t - (t^3 - a) / (3 t^2), the remainder t^3 - a without error.
  let cc = SPLIT * t;
  const th = cc - (cc - t);
  const tl = t - th;
  const t2h = t * t;
  const t2l = ((th * th - t2h) + 2 * th * tl) + tl * tl;
  cc = SPLIT * t2h;
  const uh = cc - (cc - t2h);
  const ul = t2h - uh;
  const t3h = t2h * t;
  const t3l = ((uh * th - t3h) + uh * tl + ul * th) + ul * tl;
  t -= (((t3h - a) + t3l) + t2l * t) / (3 * t2h);
  t *= post;
  return x < 0 ? -t : t;
}
