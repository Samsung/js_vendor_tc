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

// The name of a class is initialized before its static fields and static
// blocks run.

(function () {
    // Code that a static element calls can read the class name.
    class Registry {
        static create() { return new Registry(); }
        static instance = Registry.create();
    }
    assert(Registry.instance instanceof Registry);

    const Shape = class Inner {
        static create() { return new Inner(); }
        static instance = Inner.create();
    };
    assert(Shape.instance instanceof Shape);

    let fromBlock;
    class Counter {
        count = Counter.start;
        static start = 7;
        static get self() { return Counter; }
        static same = Counter.self === Counter;
        static { fromBlock = new Counter().count; }
    }
    assert(Counter.same);
    assert(fromBlock === 7);

    let probe;
    class Derived extends (probe = () => Derived, Object) {
        static seen = probe();
    }
    assert(Derived.seen === Derived);

    // The class name is still uninitialized in the superclass and in keys.
    assertThrows(() => { class C { static [C.name] = 1; } }, ReferenceError);
    assertThrows(() => { class C extends (typeof C, Object) {} }, ReferenceError);

    // The class name is immutable inside static elements, as in methods.
    assertThrows(() => { class C { static { C = 1; } } }, TypeError);
    assertThrows(() => { class C { static f = (C = 1); } }, TypeError);
    assertThrows(() => { class C { static { C += 1; } } }, TypeError);
    assertThrows(() => { class C { static f = C++; } }, TypeError);
    assertThrows(() => { class C { static { [C] = [1]; } } }, TypeError);
    assertThrows(() => { class C { static { for (C of [1]); } } }, TypeError);
    assertThrows(() => { class C { static { (() => { C = 1; })(); } } }, TypeError);
    assertThrows(() => { (class C { static { C = 1; } }); }, TypeError);

    class Kept {
        static { try { Kept = 1; } catch (e) {} }
        static ok = typeof Kept === "function";
    }
    assert(Kept.ok);

    // A static block can declare the class name again.
    const seen = [];
    class x {
        static { var x; seen.push(typeof x); }
        static { let x = 1; seen.push(x); }
        static { const x = 2; seen.push(x); }
        static { class x {} seen.push(x.name); }
        static { function x() { return 3; } seen.push(x()); }
        static { seen.push(typeof x); }
    }
    assert(seen.join() === "undefined,1,2,x,3,function");

    let count = 0;
    class y {
        static { for (var y; y;) { count++; break; } }
    }
    assert(count === 0);
})();
