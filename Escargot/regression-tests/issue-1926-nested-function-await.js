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

// A function that is not async takes await as an identifier, also when it is
// nested in an async function. The slash after await then divides; it does
// not start a regular expression.

var await = 12;
var g = 2;

const quotient = "await /(function () { return 3; })()/g";
const nested = [
    "(() => Q)()",
    "(() => { return Q; })()",
    "(function () { return Q; })()",
    "({ m() { return Q; } }).m()",
    "({ get x() { return Q; } }).x",
    "({ *m() { yield Q; } }).m().next().value",
    "(function () { let r; ({ set x(v) { r = Q; } }).x = 0; return r; })()",
    "new (class { x = Q; })().x",
    "new (class { get x() { return Q; } })().x",
    // parameters
    "(function (a = Q) { return a; })()",
    "(function* (a = Q) { yield a; })().next().value",
    "({ m(a = Q) { return a; } }).m()",
    "({ *m(a = Q) { yield a; } }).m().next().value",
    "(function () { let r; ({ set x(v = Q) { r = v; } }).x = undefined; return r; })()",
    "new (class { constructor(a = Q) { this.a = a; } })().a",
];

for (const source of nested) {
    let result;
    const run = eval("(async function () { return " + source.replace("Q", quotient) + "; })");
    run().then((value) => { result = value; }, (error) => { result = error; });
    drainJobQueue();
    assert(result === 2);
    assertThrows("(async function () { return " + source.replace("Q", "await 1") + "; })", SyntaxError);
}
assertThrows("(async function () { function f(a = await 1) {} })", SyntaxError);
assertThrows("(async function () { return async function (a = await 1) {}; })", SyntaxError);

// The parameters of an arrow function take no await expression at all.
for (const parameter of ["await 1", quotient, "[await 1]"]) {
    assertThrows("(async function () { return (a = " + parameter + ") => a; })", SyntaxError);
    assertThrows("(async function () { return ({ a = " + parameter + " }) => a; })", SyntaxError);
    assertThrows("(async function () { return async (a = " + parameter + ") => a; })", SyntaxError);
}

// The enclosing function keeps its await after nested functions.
let afterNested;
(async function () {
    const o = { get x() { return 1; }, set x(v) {}, *m() {}, n() {} };
    const f = (a = 2) => a;
    afterNested = await o.x + await f();
})();
drainJobQueue();
assert(afterNested === 3);

// An arrow function takes yield as an identifier in sloppy mode.
var yield = 5;
assert((() => yield)() === 5);
assert((() => [yield])()[0] === 5);
function* generator() {
    yield (() => yield + 1)();
}
assert(generator().next().value === 6);
