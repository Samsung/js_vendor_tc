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

// An assignment in a default value or in a computed key of a parameter list
// does not initialize the parameter that it stores to. It was recorded as
// the initialization, even in a branch that does not run, and a later read
// of the parameter got a register that had no value yet.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    function throwsReferenceError(source) {
        let thrown = null;
        try {
            new Function(source)();
        } catch (e) {
            thrown = e;
        }
        if (!(thrown instanceof ReferenceError)) {
            throw new Error("Expected a ReferenceError: " + source);
        }
    }

    const sources = [
        // The store does not run, and the parameter is read after it.
        "(function (a = (false ? (x = 1) : 0, x), x) {})();",
        "(function (a = (false ? (x = 1) : 0, typeof x), x) {})();",
        "(function (a = (false ? (x += 1) : 0, x), x) {})();",
        "(function (a = (false ? x++ : 0, x), x) {})();",
        "(function (a = (false ? ([x] = [1]) : 0, x), x) {})();",
        "(function (a = (false ? ({x} = {}) : 0, x), x) {})();",
        "(function (a = (false ? ({x = 1} = {}) : 0, x), x) {})();",
        "(function (a = (false ? ([...x] = []) : 0, x), x) {})();",
        "(function (a = (true ? 0 : (x = 1), x), x) {})();",
        "(function (a = (null?.[x = 1], x), x) {})();",
        "(function (a = (false ? (x = 1) : 0), b = x, x) {})();",
        "(function ([a = (false ? (x = 1) : 0, x), x]) {})([]);",
        "(function ({a = (false ? (x = 1) : 0, x), x}) {})({});",
        "(function ({[(false ? (x = 1) : 0, x)]: a}, x) {})({});",
        "(function (x = (false ? (x = 1) : 0, x)) {})();",
        "((a = (false ? (x = 1) : 0, x), x) => a)();",
        "({ m(a = (false ? (x = 1) : 0, x), x) {} }).m();",
        "(function* (a = (false ? (x = 1) : 0, x), x) {})();",
        "new (class { constructor(a = (false ? (x = 1) : 0, x), x) {} });",
        // The store runs before the parameter is initialized.
        "(function (a = (x = 1), x) {})();",
        "(function (a = (x = 1, x), x) {})();",
        "(function (a = (x += 1), x) {})();",
        "(function (a = ([x] = [1]), x) {})();",
        "(function (a = ([x = 1] = [5]), x) {})();",
        "(function (a = ({x} = {x: 1}), x) {})();",
        "(function (a = ({x = 1} = {}), x) {})();",
        "(function (x = (x = 1)) {})();",
        "(function ([a = (x = 1), x]) {})([]);",
        "(function ({[x = 1]: a}, x) {})({});",
        // The name of a class expression does not initialize the parameter.
        "(function (a = (class x {}, x), x) {})();",
        "(function (x = (class x {}, x)) {})();"
    ];

    for (const source of sources) {
        throwsReferenceError(source);
        throwsReferenceError('"use strict"; ' + source);
    }

    // A store to a parameter that is initialized works as before.
    function storeToEarlier(x, a = (x = 5)) {
        return [a, x].join();
    }
    equal(storeToEarlier(1), "5,5", "store to an earlier parameter");

    function storeNotTaken(x, a = (false ? (x = 5) : 0, x)) {
        return [a, x].join();
    }
    equal(storeNotTaken(1), "1,1", "store that does not run");

    function update(x, a = x++, b = (x += 2)) {
        return [a, b, x].join();
    }
    equal(update(1), "1,4,4", "increment and compound assignment");

    function patterns(x, y, a = ([x] = [7]), b = ({y = 8} = {})) {
        return [x, y, typeof a, typeof b].join();
    }
    equal(patterns(1, 2), "7,8,object,object", "assignment patterns");

    function inPattern([x, a = (x = 3)], {y, b = (y = 4)}) {
        return [x, a, y, b].join();
    }
    equal(inPattern([1], {y: 2}), "3,3,4,4", "names of the same pattern");

    function inKey(x, {[x = "k"]: a}) {
        return [a, x].join();
    }
    equal(inKey(1, {k: 3}), "3,k", "computed key");

    // The store to an earlier parameter is the only use of its name.
    function onlyUse(x, a = ({x = 1} = {})) {
        return typeof a;
    }
    equal(onlyUse(5), "object", "parameter without another use");

    // The name of a class expression is a binding of its own.
    function className(a = class x { static self() { return x; } }, x) {
        return [a.name, a.self() === a, String(x)].join();
    }
    equal(className(), "x,true,undefined", "class name of a later parameter");
    equal(className(undefined, 5), "x,true,5", "class name of a later parameter with a value");

    function classNameInKey({[class x {}.name]: a}, x) {
        return [a, String(x)].join();
    }
    equal(classNameInKey({x: 7}), "7,undefined", "class name in a computed key");

    function classNameOfEarlier(x, a = class x {}) {
        return [x, a.name].join();
    }
    equal(classNameOfEarlier(5), "5,x", "class name of an earlier parameter");

    // A default value initializes its parameter whether it runs or not.
    function withDefault(x = 1, a = x) {
        return [x, a].join();
    }
    equal(withDefault(), "1,1", "default value used");
    equal(withDefault(2), "2,2", "default value not used");

    function selfReference(x = x) {
        return x;
    }
    equal(selfReference(3), 3, "self reference that does not run");
})();
