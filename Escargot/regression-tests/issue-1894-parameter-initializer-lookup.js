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

// A parameter initializer cannot see the variables of the function body.
// Under a scope with a direct eval its names are looked up at run time, and
// the lookup found a body variable that is kept in a register and used
// the register index as an index into the heap storage of the function.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    var x = 1;
    // Names that a function below does not declare are looked up at run time.
    eval("1");

    // In every function y is captured, so that the function has heap storage,
    // and the x of the body is not.
    function read(a = x) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a, x, h()].join();
    }
    equal(read(), "1,2,3", "read");

    function readAfterOthers(a = x) {
        var q0 = 10, q1 = 11, q2 = 12, q3 = 13, q4 = 14, q5 = 15, q6 = 16, q7 = 17;
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a, x, h(), q0 + q7].join();
    }
    equal(readAfterOthers(), "1,2,3,27", "read, more body variables");

    function readType(a = typeof x, b = typeof missing) {
        var x = "s";
        var missing = "s";
        var y = 3;
        var h = function () { return y; };
        return [a, b, h()].join();
    }
    equal(readType(), "number,undefined,3", "typeof");

    function readLater(a = function () { return x; }) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a(), x, h()].join();
    }
    equal(readLater(), "1,2,3", "function in the initializer");

    var readInArrow = (a = () => x) => {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a(), x, h()].join();
    };
    equal(readInArrow(), "1,2,3", "arrow functions");

    var object = {
        method(a = x) {
            var x = 2;
            var y = 3;
            var h = function () { return y; };
            return [a, x, h()].join();
        }
    };
    equal(object.method(), "1,2,3", "method");

    class Constructed {
        constructor(a = x) {
            var x = 2;
            var y = 3;
            var h = function () { return y; };
            this.result = [a, x, h()].join();
        }
    }
    equal(new Constructed().result, "1,2,3", "constructor");

    function* generator(a = x) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        yield [a, x, h()].join();
    }
    equal(generator().next().value, "1,2,3", "generator");

    var asyncResult;
    async function asyncFunction(a = x) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        asyncResult = [a, x, h()].join();
    }
    asyncFunction();
    equal(asyncResult, "1,2,3", "async function");

    // A store reaches the variable outside of the function.
    function write(a = (x = 5)) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a, x, h()].join();
    }
    equal(write(), "5,2,3", "store");
    equal(x, 5, "variable after the store");

    function update(a = (x += 5), b = x++) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a, b, x, h()].join();
    }
    equal(update(), "10,10,2,3", "compound assignment and increment");
    equal(x, 11, "variable after the updates");

    var v0 = 0, v1 = 0, v2 = 0, v3 = 0, v4 = 0, v5 = 0, v6 = 0, v7 = 0;
    function writeMany(a = (v0 = 1, v1 = 2, v2 = 3, v3 = 4, v4 = 5, v5 = 6, v6 = 7, v7 = 8)) {
        var y = 3;
        var h = function () { return y; };
        var v0, v1, v2, v3, v4, v5, v6, v7;
        return [a, typeof v0, typeof v7, y, h()].join();
    }
    equal(writeMany(), "8,undefined,undefined,3,3", "stores to many names");
    equal([v0, v1, v2, v3, v4, v5, v6, v7].join(), "1,2,3,4,5,6,7,8", "variables after the stores");

    function writeLater(a = function (value) { x = value; }) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        a(9);
        return [x, h()].join();
    }
    equal(writeLater(), "2,3", "store by a function in the initializer");
    equal(x, 9, "variable after the store by a function");

    // Without a variable outside, the name is not defined.
    function readMissing(a = notDeclaredOutside) {
        var notDeclaredOutside = 2;
        var y = 3;
        var h = function () { return y; };
        return a;
    }
    var thrown = null;
    try {
        readMissing();
    } catch (e) {
        thrown = e;
    }
    equal(thrown instanceof ReferenceError, true, "name that is not defined");

    // Parameters and the arguments object are visible to an initializer.
    function readParameter(x, a = x, b = arguments.length) {
        var y = 3;
        var h = function () { return y; };
        var x;
        return [a, b, x, h()].join();
    }
    equal(readParameter(8), "8,1,8,3", "parameter and arguments");
})();
