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

// new.target is valid in a field initializer and evaluates to undefined.
// The classes are at the top level of the script, where the code around
// them cannot use new.target.

class TopLevel {
    static s = new.target;
    static t = typeof new.target;
    static #p = new.target;
    static p = this.#p;
    f = new.target;
    g = (() => new.target)();
    static { this.inBlock = new.target; }
}
assert(TopLevel.s === undefined);
assert(TopLevel.t === "undefined");
assert(TopLevel.p === undefined);
assert(TopLevel.hasOwnProperty("inBlock") && TopLevel.inBlock === undefined);
assert(new TopLevel().f === undefined);
assert(new TopLevel().g === undefined);

var Expression = class {
    static list = [new.target];
    method = function () { return new.target; };
};
assert(Expression.list.length === 1 && Expression.list[0] === undefined);
var method = new Expression().method;
assert(method() === undefined);
assert(new method() === method);

// An arrow function around the class does not make new.target valid.
var inArrow = () => class { static s = typeof new.target; }.s;
assert(inArrow() === "undefined");

assert((0, eval)("class InEval { static s = typeof new.target; } InEval.s") === "undefined");

// The initializer does not see new.target of a constructor around it.
function Outer() {
    class Inner {
        static s = new.target;
        f = new.target;
    }
    this.target = new.target;
    this.values = [Inner.s, new Inner().f];
}
var outer = new Outer();
assert(outer.target === Outer);
assert(outer.values[0] === undefined && outer.values[1] === undefined);

// new.target stays a syntax error where neither a function nor a field
// initializer encloses it.
function assertSyntaxError(source) {
    assertThrows(function () { (0, eval)(source); }, SyntaxError);
}
assertSyntaxError("new.target");
assertSyntaxError("class X { [new.target] = 1; }");
assertSyntaxError("class X { static [new.target] = 1; }");
assertSyntaxError("class X { [new.target]() {} }");
assertSyntaxError("class X extends (new.target, Object) {}");
assertSyntaxError("class X { f = 1; } new.target;");
assertSyntaxError("class X { static f = new.target; } new.target;");
assertSyntaxError("class X { f = new.target; [new.target]() {} }");
