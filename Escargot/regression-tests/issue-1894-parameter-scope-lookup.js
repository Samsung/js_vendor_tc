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

// Code in the parameters of a function, closures and eval included, does not
// see the variables of the function body. Here the body variables are kept on
// the heap, in a register, or in a record of names, and the parameters look
// them up by name.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    var x = 1;
    // Names that a function below does not declare are looked up at run time.
    eval("1");

    // The parameters read the same outer value wherever the body keeps x: on
    // the heap when a closure captures it, or in a register, also when
    // the function has no heap storage at all.
    function readCaptured(a = x, b = typeof x, c = () => x) {
        var x = 2;
        var h = function () { return x; };
        return [a, b, c(), x].join();
    }
    function readInRegister(a = x, b = typeof x, c = () => x) {
        var x = 2;
        var y = 3;
        var h = function () { return y; };
        return [a, b, c(), x].join();
    }
    function readWithoutHeap(a = x, b = typeof x) {
        var x = 2;
        return [a, b, x].join();
    }
    equal(readCaptured(), "1,number,1,2", "captured body variable");
    equal(readInRegister(), "1,number,1,2", "body variable in a register");
    equal(readWithoutHeap(), "1,number,2", "function without heap storage");

    // In the functions below the body captures x.
    function read(a = x, b = typeof x) {
        var x = 2;
        var h = function () { return x; };
        return [a, b, x, h()].join();
    }
    equal(read(), "1,number,2,2", "read");

    function readLater(a = () => x, b = function () { return x; }, c = () => () => x) {
        var x = 2;
        var h = function () { return x; };
        return [a(), b(), c()(), h()].join();
    }
    equal(readLater(), "1,1,1,2", "functions in the parameters");

    function readInObjects(a = class { static m() { return x; } }, b = { m() { return x; }, get v() { return x; } },
        c = new (class { v = x; })().v) {
        var x = 2;
        var h = function () { return x; };
        return [a.m(), b.m(), b.v, c, h()].join();
    }
    equal(readInObjects(), "1,1,1,1,2", "classes and objects in the parameters");

    function* generator(a = () => x) {
        var x = 2;
        var h = function () { return x; };
        yield a();
        x = 3;
        yield [a(), h()].join();
    }
    var iterator = generator();
    equal(iterator.next().value, 1, "generator");
    equal(iterator.next().value, "1,3", "generator after a store in the body");

    var asyncResult;
    async function asyncFunction(a = () => x) {
        var x = 2;
        var h = function () { return x; };
        asyncResult = [a(), h()].join();
    }
    asyncFunction();
    equal(asyncResult, "1,2", "async function");

    function readInParameters(a = function (b = () => x) {
        var x = 3;
        var h = function () { return x; };
        return [b(), h()].join();
    }) {
        var x = 2;
        var h = function () { return x; };
        return a();
    }
    equal(readInParameters(), "1,3", "parameters of a function in the parameters");

    // Stores, updates, and deletes reach the variable outside of the function.
    var s = 1;
    function write(a = (s = 5), b = () => { s = 6; }) {
        var s = 2;
        var h = function () { return s; };
        b();
        return [a, s, h()].join();
    }
    equal(write(), "5,2,2", "stores");
    equal(s, 6, "variable after the stores");

    var u = 1;
    function update(a = (u += 1), b = u++, c = ([u] = [10], u)) {
        var u = 2;
        var h = function () { return u; };
        return [a, b, c, u, h()].join();
    }
    equal(update(), "2,2,10,2,2", "updates");
    equal(u, 10, "variable after the updates");

    eval("var d = 1");
    function remove(a = delete d) {
        var d = 2;
        var h = function () { return d; };
        return [a, d, h()].join();
    }
    equal(remove(), "true,2,2", "delete");
    equal(typeof d, "undefined", "variable after the delete");

    var c = function () { return "outer"; };
    function call(a = c(), b = () => { with ({}) { return c(); } }) {
        var c = 2;
        var h = function () { return c; };
        return [a, b(), h()].join();
    }
    equal(call(), "outer,outer,2", "calls");

    var o = { eval: function () { return this === o; } };
    with (o) {
        var callInWith = function (a = eval()) {
            var eval = 1;
            return a;
        };
    }
    equal(callInWith(), true, "call of a with object method named eval");

    // The same when the function, or a function in the parameters, uses eval or with.
    function readWithEval(a = x, b = () => x) {
        var x = 2;
        eval("");
        return [a, b(), x].join();
    }
    equal(readWithEval(), "1,1,2", "function with eval");

    function readWithWith(a = x, b = () => { with ({}) { return x; } }) {
        var x = 2;
        with ({}) {
            return [a, b(), x].join();
        }
    }
    equal(readWithWith(), "1,1,2", "function with with");

    function readByEval(a = eval("x"), b = () => eval("x"), c = eval("() => x"), d = eval("eval('x')")) {
        var x = 2;
        return [a, b(), c(), d, x].join();
    }
    equal(readByEval(), "1,1,1,1,2", "eval in the parameters");

    with ({}) {
        var inWith = function (a = x, b = () => x) {
            var x = 2;
            return [a, b(), x].join();
        };
    }
    equal(inWith(), "1,1,2", "function in a with statement");

    (function () {
        "use strict";
        eval("1");
        function strictRead(a = x, b = () => x) {
            var x = 2;
            var h = function () { return x; };
            return [a, b(), h()].join();
        }
        equal(strictRead(), "1,1,2", "strict mode");
    })();

    // A variable that eval declares in the parameters is visible there, also
    // when the body declares the same name.
    function declareByEval(a = eval("var x = 3; x"), b = x, c = () => x) {
        var x;
        return [a, b, c()].join();
    }
    equal(declareByEval(), "3,3,3", "variable of eval in the parameters");
    equal(x, 1, "variable outside after eval in the parameters");

    // So is a variable that an eval run by such an eval declares, and
    // the variable outside keeps its value. An eval in a function that such
    // an eval creates declares in that function.
    function declareByNestedEval(a = eval("eval('var x = 4'); x"), b = x, c = () => x) {
        var x;
        return [a, b, c()].join();
    }
    equal(declareByNestedEval(), "4,4,4", "variable of a nested eval in the parameters");
    equal(x, 1, "variable outside after a nested eval in the parameters");
    function declareByTripleEval(a = eval("eval(\"eval('var x = 5')\"); x"), b = x) {
        var x;
        return [a, b].join();
    }
    equal(declareByTripleEval(), "5,5", "variable of a doubly nested eval in the parameters");
    equal(x, 1, "variable outside after a doubly nested eval in the parameters");
    function declareInFunctionOfEval(a = eval("(function () { eval('var x = 6'); return x; })()"), b = x) {
        var x;
        return [a, b].join();
    }
    equal(declareInFunctionOfEval(), "6,1", "eval in a function made by an eval in the parameters");

    // The parameters see the parameters, the arguments object, and the name of
    // a function expression.
    function readParameters(x = 3, a = x, b = () => arguments.length) {
        var y = 2;
        var h = function () { return y; };
        return [a, b(), h()].join();
    }
    equal(readParameters(undefined, undefined, undefined), "3,3,2", "parameters and arguments");

    var named = function self(a = typeof self) {
        var y = 2;
        var h = function () { return y; };
        return a;
    };
    equal(named(), "function", "name of a function expression");

    // The body and the functions in it see the variables of the body.
    function body(a = 1) {
        var x = 2;
        var h = function () { return x; };
        function g() { return eval("x"); }
        with ({}) {
            return [x, h(), g(), eval("x")].join();
        }
    }
    equal(body(), "2,2,2,2", "body");
})();
