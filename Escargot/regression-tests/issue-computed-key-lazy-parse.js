/* Copyright 2026-present Samsung Electronics Co., Ltd. and other contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// A regexp or template in a computed method key must not confuse locating
// the parameter list when the method is compiled lazily on its first call.

var o = { [/]/.source]() { return /[() { return function(){}]/; var K = class { constructor() { this.a = 1 } }; } };
assert(o["]"]() instanceof RegExp);

var p = {
  [/]/.source + "a"](x, y) { return x + y; },
  get [/]]/.source]() { return "g"; },
  set [/]]]/.source](v) { this.s = v; },
  *[/[(]/.source]() { yield 1; },
  async [/\)]/.source]() { return 2; },
  [`]${"("}]`](a = 1) { return a; },
  [`${"x"}`.concat("](")](z) { return z * 2; },
  [{ [/]/.source](q) { return q; } }["]"]("k")]() { return "nested"; },
  [
    /]/.source + "ml"
  ](m) { return typeof new Error().stack; },
};
assert(p["]a"](1, 2) === 3);
assert(p["]]"] === "g");
p["]]]"] = 5;
assert(p.s === 5);
assert(p["[(]"]().next().value === 1);
assert(p["\\)]"]() instanceof Promise);
assert(p["](]"]() === 1);
assert(p["x]("](3) === 6);
assert(p.k() === "nested");
assert(p["]ml"]() === "string");
assert(Object.getOwnPropertyDescriptor(p, "]a").value.toString().startsWith("[/]/.source"));

class C {
  [/]/.source](a) { return a + 1; }
  static [/]]/.source](a) { return a + 2; }
  get [/[]/.source]() { return 3; }
  static async *[/]]]/.source]() { yield 4; }
  [`](`]() { var K = class { constructor() { this.a = 1; } }; return new K().a; }
}
var c = new C();
assert(c["]"](1) === 2);
assert(C["]]"](1) === 3);
assert(c["[]"] === 3);
assert(typeof C["]]]"]().next === "function");
assert(c["]("]() === 1);

function f(a, b, c) { var r = o["]"](); return a + b + c; }
assert(f(1, 2, 3) === 6);
