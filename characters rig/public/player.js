"use strict";
var Island = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/character.ts
  var character_exports = {};
  __export(character_exports, {
    draw: () => draw
  });
  var projected = /* @__PURE__ */ new WeakMap();
  var textures = /* @__PURE__ */ new Map();
  var strip = document.createElement("canvas");
  strip.width = 480;
  strip.height = 540;
  var pi = Math.PI;
  var ink = "#180e13";
  var black = "#100b10";
  var gold = "#e2ad59";
  function draw(c, r, f, person, thumb = false) {
    const { style, id, color } = person, has = (v) => style.split(" ").includes(v);
    const tall = has("chef") || has("wizard");
    const child = has("kid"), chief = id === 0, white = "#fffaf2", red = "#dc463b", navy = "#34435a";
    const complexion = ["#ef9966", "#e79561", "#d78a5d", "#f4ae77", "#ffc18b", "#e99d64", "#ab6541", "#f8b982", "#a8613c"][id % 9];
    const locks = has("silver") || has("gray") ? "#b6aba3" : has("viking") ? "#bb5523" : has("blond") ? "#e8a344" : ["#37221e", "#37201d", "#462922", "#6c3425", "#21171b"][id % 5];
    const accent = has("cross") || has("chef") || has("sailor") ? red : has("apron") ? "#634438" : has("helmet") ? "#fac248" : has("sun") ? "#eac070" : has("brim") ? "#825238" : has("beret") ? red : color;
    const { time, action, face, angle, bones, zoom } = f;
    const j = new Float64Array(r.memory.buffer, r.pose(time, action, angle), 48);
    const x = (i) => j[i * 3], y = (i) => j[i * 3 + 1], z = (i) => j[i * 3 + 2];
    const { width: w, height: h } = c.canvas;
    c.resetTransform();
    c.clearRect(0, 0, w, h);
    const scale = thumb ? Math.min(w / 298, h / 255) : (child ? 0.79 : 1) * Math.min(h / ((action === 3 ? 630 : 575) + (tall ? 50 : 0)), w / 432) * zoom;
    c.translate(w / 2, h / 2);
    c.scale(scale, scale);
    c.translate(0, thumb ? -(tall ? 57 : has("viking") || has("crown") ? 80 : 102) : (action === 3 ? -203 : -241) + (tall ? 30 : 0));
    c.lineJoin = "round";
    c.lineCap = "round";
    function paint(p, fill, width = 0, color2 = ink) {
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = color2;
        c.stroke(p);
      }
      return p;
    }
    function path(d, fill, width = 2.6, color2 = ink) {
      return paint(new Path2D(d), fill, width, color2);
    }
    function line(d, width = 2, color2 = ink) {
      path(d, void 0, width, color2);
    }
    function oval(a, b, rx, ry, fill, width = 0, color2 = ink) {
      const p = new Path2D();
      p.ellipse(a, b, rx, ry, 0, 0, pi * 2);
      return paint(p, fill, width, color2);
    }
    function grad(a, b, d, e, ...colors) {
      const g = c.createLinearGradient(a, b, d, e);
      colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
      return g;
    }
    const sin = Math.sin, cos = Math.cos, side = sin(angle), front = cos(angle);
    const yaw = Math.atan2(side, front);
    function wrapLayer(name, radius, top, height, art, rotation = yaw) {
      const key = id + ":" + name;
      let tex = textures.get(key);
      const half = Math.ceil(pi * radius * 2);
      if (!tex) {
        tex = document.createElement("canvas");
        tex.width = 2 * half;
        tex.height = height * 2;
        const original = c;
        c = tex.getContext("2d", { willReadFrequently: true });
        c.setTransform(2, 0, 0, 2, half, -2 * top);
        c.lineJoin = "round";
        c.lineCap = "round";
        art();
        c = original;
        if (textures.size >= 18) textures.delete(textures.keys().next().value);
        textures.set(key, tex);
      }
      const previous = projected.get(tex);
      if (previous?.angle === rotation) {
        c.drawImage(previous.image, -radius, top, radius * 2, height);
        return;
      }
      const out = strip.getContext("2d", { willReadFrequently: true }), width = radius * 4, h2 = height * 2;
      out.clearRect(0, 0, width, h2);
      for (let i = 0; i < width; i++) {
        const rad = Math.asin((i + 0.5) / (2 * radius) - 1) - rotation;
        const u = (rad / (2 * pi) + 1.5) % 1 * tex.width;
        out.drawImage(tex, Math.max(0, Math.min(tex.width - 1, u - 0.5)), 0, 1, h2, i, 0, 1, h2);
      }
      const image = previous?.image ?? document.createElement("canvas");
      if (!previous) {
        image.width = width;
        image.height = h2;
      }
      const target = image.getContext("2d", { willReadFrequently: true });
      target.clearRect(0, 0, width, h2);
      target.drawImage(strip, 0, 0);
      projected.set(tex, { angle: rotation, image });
      c.drawImage(image, -radius, top, radius * 2, height);
    }
    function local(a, b, rot = 0, sx = 1, sy = 1) {
      c.save();
      c.translate(a, b);
      c.rotate(rot);
      c.scale(sx, sy);
    }
    const end = () => c.restore();
    const pair = (i) => `${x(i)} ${y(i)}`;
    oval(0, 485, 105 - j[47] * 25, 13, "#37201024");
    for (const i of [3, 9]) {
      const toe = side * 38 + (i === 3 ? -1 : 1) * 6 * front;
      line(`M${pair(i)} Q${2 * x(i + 1) - (x(i) + x(i + 2)) / 2} ${2 * y(i + 1) - (y(i) + y(i + 2)) / 2} ${pair(i + 2)} l${toe} 2`, 7, black);
    }
    function arm(i) {
      const a = i + 1, b = i + 2;
      line(`M${pair(i)} Q${2 * x(a) - (x(i) + x(b)) / 2} ${2 * y(a) - (y(i) + y(b)) / 2} ${pair(b)}`, 6.8, black);
    }
    for (const i of [6, 12]) {
      const d = i === 6 ? -1 : 1;
      const offset = d * front * (8 - 17 * Math.tanh(z(i) / 22));
      j[3 * i] += offset * 0.25;
      j[3 * (i + 1)] += offset;
      j[3 * (i + 2)] += offset;
    }
    const far = (i) => z(i) < -2;
    for (const i of [6, 12]) if (far(i)) arm(i);
    local(x(0), y(0), j[45] * front);
    c.translate(0, -343);
    if (!chief) {
      const pants = has("dress") ? color : has("suit") ? color : navy;
      if (!has("dress")) path("M-96 303 L-91 365 Q-87 381 86 370 L96 300Z", pants, 3.5);
      const shape = has("dress") ? "M-54 137 Q-102 186 -99 362 Q-6 382 99 362 Q102 198 54 137Z" : "M-55 137 Q-100 166 -100 331 Q-6 350 99 331 Q98 171 55 137Z";
      const cloth = path(shape, color, 3.5);
      c.save();
      c.clip(cloth);
      if (has("stripe")) for (let i = 0; i < 4; i++) line(`M-100 ${212 + i * 34} q100 14 200 0`, 12, "#fff9e8cc");
      if (has("dress") || has("badge") || has("fur")) {
        line("M-102 255 Q0 271 102 255", 14);
        line("M-102 255 Q0 271 102 255", 9, has("dress") ? "#ffe5aa" : "#643d2b");
      }
      wrapLayer("outfit", 100, 130, 240, () => {
        path("M-40 145 L0 193 L40 145Z", complexion, 2);
        path("M-52 148 L-68 192 Q-41 177 0 193 L-33 148 M52 148 L68 192 Q41 177 0 193 L33 148", has("polo") || has("tie") ? white : color, 2);
        if (has("apron")) path("M-50 145 L-36 145 L-32 207 H32 L36 145 H50 L51 201 L89 303 V360 H-89 V303 L-51 201Z", accent);
        if (has("hood")) {
          path("M-70 143 Q-81 201 0 201 Q81 201 70 143 L0 185Z", color);
          line("M-8 202L-10 243 M8 202L12 235", 4, white);
        }
        if (has("sash")) path("M-85 160 L95 307 L90 336 L-94 188Z", "#e9ad55");
        if (has("vest") || has("suit") || has("tie") || has("medic")) {
          path("M-52 141 L0 273 L52 141Z", has("medic") ? "#70b6cf" : white);
          if (!has("medic")) path("M-12 162 H12 L6 181 L16 245 L0 265 L-16 245 L-6 181Z", has("tie") ? navy : red);
          for (const d of [-1, 1]) {
            local(0, 0, 0, d, 1);
            path("M49 146 L66 192 L48 195 L60 210 L0 274Z", color);
            end();
          }
        }
        if (id !== 1 && !has("stripe") && !has("apron") && !has("sash") && !has("hood")) for (let i = 0; i < 3; i++) oval(0, has("suit") || has("medic") || has("tie") || has("vest") ? 282 + i * 19 : 207 + i * 19, 3, 3, gold, 1.4);
        if (has("pocket") || has("medic") || has("cross") || has("badge")) path("M32 214 H71 V247 L51 255 L32 247Z", has("cross") ? white : color, 2);
        if (has("badge")) path("M37 212 H68 V233 Q54 259 37 233Z", gold);
        if (has("cross")) line("M51 222 V244 M40 233 H62", 7, red);
        if (has("medic")) {
          line("M-39 151 Q-80 251 -37 253 Q-13 245 -22 214 M40 145 Q72 166 48 216", 6, navy);
          oval(48, 219, 13, 13, "#a7c1c5", 4);
          oval(48, 219, 7, 7, navy);
        }
        if (has("fur")) {
          for (let i = -5; i <= 5; i++) oval(i * 14, 196 - i * i * 1.1, 17, 22, "#e2c5a3", 1.5);
          oval(0, 211, 15, 15, gold, 3);
        }
        if (has("scarf")) path("M-64 148 Q0 183 64 148 L47 189 L12 201 L31 246 L8 236 L0 208 L-33 230 L-19 195 L-58 181Z", has("judge") ? white : red);
        if (has("dress")) {
          local(id === 1 ? -79 : -48, 260);
          const tassel = "M0 0L-14 40 M1 0L-3 47 M3 0L9 41";
          line(tassel, 7);
          line(tassel, 4, "#ffe1a0");
          oval(0, 0, 8, 9, "#ffdda1", 2);
          line("M-4 2Q-2 -3 3 -5", 1.5);
          end();
        }
      });
      c.fillStyle = grad(-100, 0, 100, 0, "#54201e42", "#ffffff19", "#fff0", "#35152439");
      c.fillRect(-110, 120, 220, 270);
      end();
      line(shape, 3.5);
    } else {
      const jacket = grad(-100, 232, 98, 242, "#e7bc91", "#ffe6bd", "#fff0d3", "#ffebc7", "#e7bf96");
      path("M-96 301 L-91 360 Q-90 371 -76 372 Q0 382 77 370 Q88 367 89 359 L96 300Z", grad(-90, 336, 90, 336, "#503632", "#735245", "#563b36"), 3.4);
      wrapLayer("trousers", 94, 326, 52, () => {
        line("M-6 332L-9 354L-14 374 M4 332L0 350L-7 355 M-11 365L2 358", 1.9);
      });
      const coat = "M-55 140 C-82 156 -98 229 -100 326 Q-101 338 -94 339 Q-30 351 88 335 Q101 333 99 317 C97 228 83 158 55 140 Q0 123 -55 140Z";
      const clip = path(coat, jacket, 3.4);
      c.save();
      c.clip(clip);
      path("M-99 218 Q-101 316 -85 327 Q-32 343 104 322 L99 362 H-110Z", "#b6784626", 0);
      wrapLayer("coat", 100, 125, 230, () => {
        const surface = (v) => v;
        const wrap = (d) => d, cloth = path, theta = 0, front2 = 1;
        const jacket2 = grad(-100, 232, 98, 242, "#e7bc91", "#ffe6bd", "#fff0d3", "#ffebc7", "#e7bf96");
        const shirt = cloth("M-55 139 L54 138 Q18 238 17 324 L-16 328 Q-9 227 -55 139Z", "#ad4630", 2.6);
        c.save();
        c.clip(shirt);
        for (let row = 0; row < 11; row++) for (let k = -3; k <= 3; k++) {
          const a = 20 * k + row % 2 * 10, b = 151 + row * 17;
          if (surface(a) > 96) continue;
          local(surface(a), b, 0, Math.max(0.15, cos(theta + a / 100)), 1);
          c.rotate(a * 0.21 + b);
          for (let n = 0; n < 5; n++) {
            c.rotate(1.257);
            oval(0, 4, 2.6, 4.3, (row + k) % 3 ? "#f7cb97" : "#ffebc2");
          }
          oval(0, 0, 2, 2, "#cf6939");
          path("M5 7 Q6 13 12 12 Q10 7 5 7", "#74352b", 0);
          end();
        }
        end();
        line(wrap("M0 223 L0 323"), 1.2, "#6f3028");
        for (let i = 0; i < 4; i++) oval(surface(4), 248 + i * 18, 1.7, 2, "#f8cf92", 0.9);
        cloth("M-17 313 L17 311 L18 341 L-17 348Z", "#362324");
        if (front2 > 0.05) {
          local(surface(0), 318, 0, front2);
          path("M-11 -6 L10 -7 L10 5 L-11 6Z", gold, 1.6);
          line("M-7 -4L-7 3L6 2", 1.1, "#fff4aa");
          end();
        }
        cloth("M-59 140 L-51 144 Q-8 236 -15 323 Q-15 345 -31 345 L-45 345 L-49 318 L-46 265 L-70 178Z", jacket2, 0);
        line(wrap("M-54 142 Q-8 236 -15 323 Q-15 345 -31 345 L-55 345"), 2.5);
        cloth("M56 139 Q13 241 17 321 Q17 339 28 339 L68 337 L70 220Z", jacket2, 0);
        line(wrap("M56 139 Q13 241 17 321 Q17 339 28 339 L68 337"), 2.5);
        cloth("M-62 142 L-50 132 L-14 265 L-60 209 L-46 194 L-68 197Z", "#ffeac6");
        cloth("M59 141 L49 133 L17 263 L57 199 L45 184 L65 189Z", "#ffedca");
        cloth("M-53 144 L-31 136 L0 221 L-36 171 L-58 185Z", "#c36443");
        cloth("M51 141 L32 141 L0 221 L33 170 L53 180Z", "#c36443");
        cloth("M-32 145 L0 208 L33 142Z", "#d58352", 1.6);
        line(wrap("M-38 149 Q-17 179 0 183 Q21 177 36 146"), 3.5, "#60331b");
        line(wrap("M-38 149 Q-17 179 0 183 Q21 177 36 146"), 1.6, "#f8d487");
        if (front2 > 0) {
          local(surface(0), 195, 0, Math.max(0.3, front2));
          oval(0, 0, 11, 13, grad(-9, -9, 7, 11, "#ffefae", "#bb762d", "#ffd782"), 2);
          oval(0, 0, 7, 9, "#dea450", 1.3, "#ffe499");
          path("M0 -7 L2 -2 L6 0 L2 2 L0 7 L-2 2 L-6 0 L-2 -2Z", "#fff1b3", 0);
          end();
        }
        for (const d of [-1, 1]) {
          const a = d * 91, b = d * 57;
          if (theta + Math.asin(a / 100) < pi / 2) cloth(`M${a} 282 L${b} 282 L${b} 300 Q${b} 303 ${b + d * 3} 303 L${a - d * 3} 303 Q${a} 303 ${a} 299Z`, "#f6d5ab", 1.6);
          if (theta + Math.asin(d * 25 / 100) < pi / 2) for (const h2 of [276, 302]) {
            if (d < 0) oval(surface(-25), h2, 4.2, 4.4, "#d2a168", 1.6);
            else line(wrap(`M23 ${h2} L29 ${h2 - 1}`), 1.5, "#6c4432");
          }
        }
        if (theta < 0.94) {
          cloth("M55 222 L68 199 L76 218Z", "#983c29", 1.6);
          line(wrap("M51 224 L80 217"), 3);
        }
      });
      wrapLayer("back", 100, 145, 200, () => line("M-46 155 Q0 178 46 155 M0 167 L0 325 L-7 343", 1.3, "#b48c69"), yaw + pi);
      end();
      line(coat, 3.2);
    }
    end();
    for (const i of [6, 12]) if (!far(i)) arm(i);
    local(x(2), y(2), j[46] * front);
    c.translate(0, -93);
    const skin = chief ? grad(-76, 130, 72, 56, "#c57549", "#e7945e", "#f1a46c", "#e48b52") : complexion;
    const hair = chief ? grad(-84, 22, 48, 110, "#392521", "#211619", "#130e12") : locks;
    if (has("bun") || has("gray") || has("nurse")) {
      oval(-78 * side, 24, 37, 34, hair, 3);
    }
    if (has("tails")) for (const d of [-1, 1]) {
      oval(d * 81 * front - 40 * side, 77, 32, 42, hair, 3);
      oval(d * 70 * front - 40 * side, 54, 12, 16, red, 2);
    }
    if (has("bob")) oval(0, 101, 96, 80, hair, 3);
    const base = "M-85 92 C-89 38 -57 12 -2 12 C57 12 87 44 88 97 C94 142 65 164 9 164 C-49 164 -85 147 -85 92Z";
    path(base, skin, 3.3);
    c.save();
    c.clip(new Path2D(base));
    path("M-98 75 Q-70 169 58 154 Q28 173 -80 166Z", "#9a472e40", 0);
    end();
    const curly = chief || has("curl");
    const dome = "M-85 95 C-99 37 -60 3 0 4 Q90 3 88 94Z";
    path(dome, hair, 3);
    path(base, skin, 3);
    c.save();
    c.clip(new Path2D(base));
    wrapLayer("hair", 88, 0, 170, () => {
      const brown = chief ? "#201417" : locks;
      path("M-290 -2 H290 V170 H180 Q104 159 94 102 L81 56 Q78 30 45 32 Q0 26 -45 32 Q-78 30 -81 56 L-94 102 Q-104 159 -180 170 H-290Z", brown, 3);
      if (!curly) {
        path("M-94 66 Q-80 4 6 3 Q83 2 94 60 Q43 24 17 36 Q-29 50 -42 31 Q-66 36 -94 66", brown, 1.8);
        line("M-62 36 Q-39 6 -2 12 M-48 31 Q-28 12 8 17 M14 24 Q43 29 57 17", 2.6, "#ffffff22");
      }
    });
    end();
    if (curly) {
      const curl = (a, b, r2, t) => {
        local(a, b, t, r2 / 10, r2 / 10);
        path("M-10 3 C-14 -11 3 -14 9 -5 Q15 3 6 9 Q-2 13 -9 7", hair, 2);
        line("M-7 3 Q-10 -7 1 -7 Q9 -6 7 1 M-3 1 Q-4 -3 2 -3", 1.6, "#513934");
        line("M-6 6 Q3 10 4 3", 1.4, "#09080c");
        end();
      };
      for (let i = 0; i <= 19; i++) {
        const a = pi * i / 19;
        curl(-80 * cos(a), 80 - 68 * sin(a) + sin(7 * i) * 2, 10 + sin(i * 3) * 1.4, i * 2);
      }
      c.save();
      c.clip(new Path2D(base));
      for (let l = 0; l < 10; l++) for (let i = -18; i < 18; i++) {
        const t = i * pi / 18, depth = cos(t + yaw);
        if (depth <= 0 || l > 0 && Math.abs(t) < 1.04 || l > 5 && Math.abs(t) < 1.24 + (l - 5) * 0.16) continue;
        local(84 * sin(t + yaw), 28 + l * 13 + sin(i * 4) * 3, 0, Math.sqrt(depth), 1);
        curl(0, 0, 10 + sin(i), i + l);
        end();
      }
      end();
    } else if (has("tuft") || has("short") || has("blond")) {
      local(48 * side, 0, 0, 0.55 + 0.45 * front * front);
      path("M-66 30 Q-65 -13 -25 1 L-34 -12 Q-5 3 27 -2 Q74 -17 73 28 Q40 51 1 34 Q-33 18 -66 40", hair, 2.5);
      end();
    }
    for (const d of [-1, 1]) {
      const t = yaw + d * 1.28, visibility = Math.min(1, Math.max(0, cos(t) * 2 + 0.48));
      if (!visibility) continue;
      local(82 * sin(t), 104, 0, -d * visibility);
      path("M6 -10 C-8 -25 -23 -12 -17 4 Q-11 21 5 15", complexion, 2.6);
      line("M-11 -3 Q-5 -12 1 4 M-5 0 Q-7 5 -3 8", 1.8, "#6e3627");
      end();
    }
    const blink = time > 2.72 && time < 2.84;
    if (has("beard")) {
      const start = Math.max(-1.05, -pi / 2 - yaw), stop = Math.min(1.05, pi / 2 - yaw);
      if (start < stop) {
        const jaw = (t) => 84 * sin(yaw + t);
        const fringe = new Path2D();
        fringe.moveTo(jaw(start), 126);
        for (let i = 0; i <= 48; i++) {
          const t = start + (stop - start) * i / 48, extent = Math.max(0, 1 - Math.abs(t) / 1.05);
          const length = extent ** 0.55 * Math.min(1, cos(t + yaw) * 3.2);
          fringe.lineTo(jaw(t) - 9 * side * length, 126 + 73 * length);
        }
        fringe.lineTo(jaw(stop), 126);
        paint(fringe, locks, 3);
      }
    }
    c.save();
    c.clip(new Path2D(base));
    wrapLayer("face" + face + blink, 88, 50, 120, () => {
      const fx = (n) => n, m = 0, theta = 0, ear = -106;
      local(0, 120);
      if (has("beard")) {
        path("M-92 -24 Q-29 -4 0 -17 Q32 -4 92 -24 L80 60 H-80Z", locks, 3);
        oval(0, 4, 24, 13, complexion);
        line("M-47 4 Q-45 26 -33 37 M44 4 Q41 22 35 25 M-10 36 L0 57", 3, "#0003");
      }
      if (face === 1) path("M-20 -2 Q0 5 20 -2 Q0 26 -20 -2Z", "#fff3dc", 2.4);
      else if (face === 2) line("M-16 7 Q0 -6 16 7", 3);
      else if (face === 3) line("M-16 4 L14 0", 3.4);
      else if (face === 4) oval(0, 6, 8, 10, "#4e2420", 2.6);
      else if (face === 5) line("M-15 2 Q5 10 16 -1", 3);
      else line("M-14 0 Q0 4 14 0", 2.8);
      if (chief || has("beard") || has("moustache")) path("M-26 -7 Q-18 -20 0 -15 Q19 -20 27 -7 Q26 -4 17 -6 L1 -8 Q-26 -3 -26 -7Z", locks, 1.6);
      if (chief && theta < 1.03) line("M-10 30 Q1 35 12 29", 1.5, "#8d412e");
      end();
      if (!chief) {
        for (const d of [-1, 1]) {
          if (theta + d * 0.33 > 1.65) continue;
          local(fx(d * 29), 87, 0, Math.max(0.39, cos(theta + d * 0.31)), 1);
          if (has("specs")) {
            oval(0, 0, 23, 21, "#ffffff26", 4);
            if (d === -1) line("M23 0 Q29 -6 36 0", 3);
          }
          if (face === 1 || face === 5 && d === -1 || time > 2.72 && time < 2.84) line("M-7 1 Q0 -6 7 1", 3.7);
          else oval(0, 0, 6.5, 7.4, black);
          if (face === 2 || face === 3) line(`M-10 -15 L10 ${-15 + (face === 3 ? -d : d) * 9}`, 3);
          end();
        }
      } else {
        const leftLens = fx(-36), rightLens = fx(36);
        for (const sign of [1, -1]) {
          local(0, 0, 0, sign);
          line(`M${ear - 3} 86 L${leftLens - 21} 80`, 6);
          line(`M${ear - 3} 85 L${leftLens - 21} 79`, 2.7, "#f6cfa6");
          end();
        }
        if (theta < 1.24) {
          line(`M${leftLens} 64 L${rightLens} 64 M${leftLens} 79 Q${m} 66 ${rightLens} 79`, 6);
          line(`M${leftLens} 64 L${rightLens} 64 M${leftLens} 79 Q${m} 66 ${rightLens} 79`, 3, "#ffdab0");
        }
        for (const d of [1, -1]) {
          if (theta + d * 0.37 > 1.64) continue;
          const lens = d < 0 ? leftLens : rightLens;
          local(lens, 84, 0, Math.max(0.16, cos(theta + d * 0.34)) * -d);
          const shape = "M-31 -7 Q-29 -22 -12 -23 L13 -23 C32 -23 35 -12 30 4 Q25 24 9 24 L-9 24 Q-32 24 -31 -7Z";
          path(shape, grad(0, -23, 2, 25, "#421b12", "#71311b", "#b4683a", "#eda563"), 5.8);
          line(shape, 3, "#ffd9ae");
          line(shape, 1, "#ad693e");
          path("M-25 -9 Q-23 -18 -13 -19 L-8 -19 L-26 -2Z", "#fff1c766", 0);
          const blink2 = time > 2.72 && time < 2.84 || face === 5 && d === -1;
          local(d < 0 ? 8 : -7, 3);
          if (blink2 || face === 1) line("M-7 1 Q0 -7 7 1", 3.5, "#2c1010");
          else oval(0, 0, 6.4, face === 4 ? 9 : 7.3, "#300e0e");
          if (face === 3 || face === 2) line(face === 3 ? "M-11 -15 L9 -7" : "M-11 -8 L9 -16", 3.4, black);
          end();
          end();
        }
      }
    });
    end();
    const officer = has("officer") || has("sailor"), viking = has("viking");
    const hat = viking ? "#879199" : accent;
    const visor = officer || has("cap") || has("helmet");
    function bill() {
      oval(78 * side, 45 + 5 * front, 36 + 49 * front * front, 11, officer ? navy : hat, 3);
    }
    function horn(d) {
      const axis = d * front;
      local(70 * axis, 0);
      const tip = 39 * axis, mid = 37 * axis;
      path(`M-13 19 Q${mid - 19} 15 ${tip} -42 Q${mid + 19} 15 13 27Z`, "#fff2d2", 3);
      local(6 * axis, 19, -axis * 0.32);
      path("M-10 -19 H10 V19 H-10Z", gold, 3);
      end();
      end();
    }
    if (visor && front < 0) {
      c.save();
      const mask = new Path2D(base);
      mask.rect(-156, -80, 312, 260);
      c.clip(mask, "evenodd");
      bill();
      end();
    }
    if (viking) horn(side < 0 ? -1 : 1);
    if (has("nurse")) {
      path("M-60 -3 Q0 -23 60 -3 L46 39 Q0 31 -46 39Z", white, 3);
      wrapLayer("cross", 51, -8, 40, () => line("M0 -2 V24 M-13 11 H13", 9, red));
    }
    if (viking || has("helmet") || has("beanie") || has("cap") || has("scrub") || has("sun") || has("brim")) {
      path("M-92 48 Q-88 -17 0 -14 Q88 -17 92 48Z", hat, 3);
      path("M-95 35 Q0 21 95 35 L96 54 Q0 42 -96 54Z", viking ? gold : hat, 3);
      if (viking || has("beanie")) for (let i = 0; i < 26; i++) {
        const t = yaw + i * pi / 13;
        if (cos(t) > 0) oval(94 * sin(t), 39 + 5 * sin(t) ** 2, 3 * cos(t), 4, white, cos(t));
      }
      if (has("brim") || has("sun")) oval(0, 42, 122, 12, accent, 3);
      if (viking) horn(side < 0 ? 1 : -1);
    }
    if (has("chef")) {
      path("M-70 42 L-74 2 C-117 -37 -55 -68 -35 -45 C-21 -86 34 -77 44 -44 C91 -53 104 -12 76 2 L70 42Z", white, 3);
      line("M-70 16 Q0 5 70 16", 2);
      wrapLayer("folds", 73, -28, 40, () => line("M-42 -19 L-36 5 M15 -25 L12 1", 3, "#ddd5ca"));
    }
    if (officer) {
      path("M-78 42 Q-134 -1 -54 -12 Q0 -29 54 -12 Q134 -1 78 42Z", color, 3);
      line("M-78 31 Q0 20 78 31", 5, gold);
      wrapLayer("badge", 88, -6, 38, () => oval(0, 13, 14, 16, gold, 3));
    }
    if (visor && front >= 0) {
      c.save();
      c.globalAlpha = Math.min(1, front * 8);
      bill();
      end();
      if (front < 0.125) {
        c.save();
        const mask = new Path2D(base);
        mask.rect(-156, -80, 312, 260);
        c.clip(mask, "evenodd");
        bill();
        end();
      }
    }
    if (has("wizard")) {
      path(`M-81 44 L${-12 * front} -65 L${59 * front} -42 L${18 * front} -39 L79 44Z`, color, 3);
      oval(0, 42, 113, 13, color, 3);
    }
    if (has("beret")) oval(-9 * front, 16, 89, 33, accent, 3);
    if (has("crown")) {
      path("M-70 42 L-81 2 Q0 -6 81 2 L70 42Z", gold, 3);
      wrapLayer("points", 80, -45, 90, () => {
        for (let i = -4; i <= 4; i++) {
          local(i * 56, 0);
          path("M-29 6 L0 -36 L29 6", gold, 3);
          oval(0, 12, 5, 6, red, 1);
          end();
        }
      });
    }
    if (has("pirate")) {
      local(0, 0, 0, 0.79 + 0.21 * front * front);
      path("M-78 47 L-106 -5 L-53 4 Q0 -72 53 4 L106 -5 L78 47Z", black, 3);
      wrapLayer("skull", 78, -8, 40, () => {
        oval(0, 10, 17, 15, white);
        for (const d of [-1, 1]) oval(d * 6, 10, 4, 5, black);
      });
      end();
    }
    if (has("space")) oval(0, 80, 104, 101, "#98deff40", 13, white);
    end();
    if (bones) {
      for (const group of [[0, 1, 2], [0, 3, 4, 5], [0, 9, 10, 11], [1, 6, 7, 8], [1, 12, 13, 14]]) {
        const d = "M" + group.map(pair).join(" L");
        line(d, 5, "#29203a");
        line(d, 2.8, "#69f0f8");
      }
      for (let i = 0; i < 15; i++) oval(x(i), y(i), 5, 5, "#65edff", 2, "#242338");
    }
  }
  return __toCommonJS(character_exports);
})();
