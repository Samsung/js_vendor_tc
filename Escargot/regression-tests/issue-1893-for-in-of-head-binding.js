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

// The bindings of a for-in or for-of head are copied to the block of each
// iteration and back after the body. The copy back ran inside the block of
// the iteration with the positions of the head bindings, so it read and
// wrote other bindings, or positions that the block does not have.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    function callAll(functions) {
        return functions.map(function (f) { return f(); }).join();
    }

    // A function of the head sees the value that the body stored.
    (function () {
        const calls = [];
        for (let [a = 1, f = function () { return a; }] of [[]]) {
            calls.push(function () { return a; });
            a += 10;
            calls.push(f);
        }
        equal(callAll(calls), "11,11", "value stored by the body");
    })();

    (function () {
        const calls = [];
        for (let { a = 1, b = 2, f = function () { return a + "+" + b; } } of [{}]) {
            calls.push(function () { return b; });
            a += 10;
            b += 10;
            calls.push(f);
        }
        equal(callAll(calls), "12,11+12", "values stored by the body, object pattern");
    })();

    (function () {
        const calls = [];
        for (let [a = 1, b = 2, f = function () { return a + "+" + b; }] in { "": 0 }) {
            calls.push(function () { return a; });
            a += 10;
            b += 10;
            calls.push(f);
        }
        equal(callAll(calls), "11,11+12", "values stored by the body, for-in");
    })();

    // The head has more captured bindings than the body.
    (function () {
        const calls = [];
        for (let [a = 1, b = 2, c = 3, f = function () { return a + b + c; }] of [[], []]) {
            calls.push(function () { return a; });
        }
        equal(callAll(calls), "1,1", "more captured bindings in the head");
    })();

    (function () {
        const calls = [];
        for (const [a, b = function () { return [a, typeof b].join(); }] of [[42]]) {
            calls.push(function () { return b(); });
        }
        equal(callAll(calls), "42,function", "const bindings");
    })();

    for (const count of [2, 3, 8, 64]) {
        const names = [];
        for (let i = 0; i < count; i++) {
            names.push("a" + i);
        }
        const last = names[count - 1];
        const source = "const calls = [];"
            + " for (let [" + names.map(function (name, i) { return name + " = " + (i + 1); }).join(", ")
            + ", f = function () { return " + names.join(" + ") + "; }] of [[]]) {"
            + " calls.push(function () { return " + last + "; });"
            + names.map(function (name) { return " " + name + " += 10;"; }).join("")
            + " calls.push(f); }"
            + " return calls.map(function (f) { return f(); }).join();";
        const sum = count * (count + 1) / 2 + 10 * count;
        equal(new Function(source)(), (count + 10) + "," + sum, count + " head bindings");
    }

    // The bindings of an outer loop stay intact while an inner loop runs.
    (function () {
        const calls = [];
        for (let [a = 1, b = 2, f = function () { return a + b; }] of [[], []]) {
            for (let [c = 3, d = 4, g = function () { return c + d; }] of [[], []]) {
                calls.push(function () { return [a, d].join(""); });
            }
        }
        equal(callAll(calls), "14,14,14,14", "nested loops");
    })();

    // The copies also happen when the loop is suspended and resumed.
    (function () {
        function* generator() {
            for (let [a = 1, b = 2, f = function () { return a + b; }] of [[], [7]]) {
                const x = yield function () { return b; };
                b += x;
            }
        }
        const iterator = generator();
        const first = iterator.next().value;
        const second = iterator.next(10).value;
        iterator.next(20);
        equal([first(), second()].join(), "12,22", "generator");
    })();

    // A body that ends with continue or break keeps the bindings of each iteration.
    (function () {
        const calls = [];
        for (let [a = 1, b = 2, f = function () { return a + b; }] of [[], [], []]) {
            calls.push(function () { return a; });
            if (calls.length == 1) {
                continue;
            }
            break;
        }
        equal(callAll(calls), "1,1", "continue and break");
    })();
})();
