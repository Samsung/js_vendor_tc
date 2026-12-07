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

// An assignment pattern with a shorthand property that has a default value,
// ({x = 2} = value), stores to x. When that target was the only use of x in
// a function, the function did not capture the x of an outer function, and
// the store went to a register of its own frame or past the end of it.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    function inFunction() {
        var x = 1;
        var f = function () { ({x = 2} = {}); };
        f();
        return x;
    }
    equal(inFunction(), 2, "function expression");

    // More variables put x past the registers of the inner function.
    function afterOthers() {
        var q0 = 10, q1 = 11, q2 = 12, q3 = 13, q4 = 14, q5 = 15, q6 = 16, q7 = 17;
        var x = 1;
        var f = function () { ({x = 2} = {}); };
        f();
        return [x, q0, q1, q2, q3, q4, q5, q6, q7].join();
    }
    equal(afterOthers(), "2,10,11,12,13,14,15,16,17", "after other variables");

    function inArrow() {
        var x = 1;
        var f = () => ({x = 2} = {});
        f();
        return x;
    }
    equal(inArrow(), 2, "arrow function");

    function withValue() {
        var x = 1;
        var f = () => ({x = 2} = {x: 3});
        f();
        return x;
    }
    equal(withValue(), 3, "property with a value");

    function twoNames() {
        var x = 1, y = 1;
        var f = () => ({x = 2, y = 3} = {});
        f();
        return [x, y].join();
    }
    equal(twoNames(), "2,3", "two names");

    function lexical() {
        let x = 1;
        var f = () => { ({x = 2} = {}); };
        f();
        return x;
    }
    equal(lexical(), 2, "let binding");

    function constant() {
        const x = 1;
        var f = () => { ({x = 2} = {}); };
        var thrown = null;
        try {
            f();
        } catch (e) {
            thrown = e;
        }
        return [thrown instanceof TypeError, x].join();
    }
    equal(constant(), "true,1", "const binding");

    function parameter(p0, p1, p2, p3, x) {
        var f = () => ({x = 2} = {});
        f();
        return [p0, p1, p2, p3, x].join();
    }
    equal(parameter(10, 11, 12, 13, 1), "10,11,12,13,2", "parameter");

    function inDefaultValue(a = () => ({x = 2} = {}), x) {
        a();
        return x;
    }
    equal(inDefaultValue(undefined, 1), 2, "arrow function in a default value");

    function caught() {
        try {
            throw 1;
        } catch (x) {
            var f = () => ({x = 2} = {});
            f();
            return x;
        }
    }
    equal(caught(), 2, "catch parameter");

    function inBlock() {
        var q0 = 10, q1 = 11, q2 = 12, q3 = 13;
        {
            let x = 1;
            var f = () => ({x = 2} = {});
            f();
            return [x, q0, q1, q2, q3].join();
        }
    }
    equal(inBlock(), "2,10,11,12,13", "block binding");

    function twoLevels() {
        var x = 1;
        var f = () => () => { ({x = 2} = {}); };
        f()();
        return x;
    }
    equal(twoLevels(), 2, "function in a function");

    function skippedLevel() {
        var x = 1;
        (function () {
            var f = () => ({x = 2} = {});
            f();
        })();
        return x;
    }
    equal(skippedLevel(), 2, "outer function that does not use the name");

    function nestedPatterns() {
        var x = 1, y = 1, z = 1;
        var f = function () {
            ({a: {x = 2}} = {a: {}});
            [{y = 3}] = [{}];
            ({z = 4, ...globalThis.shorthandDefaultRest} = {});
        };
        f();
        delete globalThis.shorthandDefaultRest;
        return [x, y, z].join();
    }
    equal(nestedPatterns(), "2,3,4", "nested patterns and a rest property");

    function loopHead() {
        var x = 1, y = 1;
        var f = function () {
            for ({x = 2} of [{}]) ;
            for ({y = 3} in {k: 0}) ;
        };
        f();
        return [x, y].join();
    }
    equal(loopHead(), "2,3", "for-of and for-in heads");

    function otherFunctions() {
        var a = 1, b = 1, c = 1, d = 1, e = 1, g = 1, h = 1;
        var object = {
            method() { ({a = 2} = {}); },
            get getter() { ({b = 3} = {}); return 0; }
        };
        object.method();
        object.getter;
        (function* () { ({c = 4} = {}); })().next();
        (async function () { ({d = 5} = {}); })();
        class C {
            static { ({e = 6} = {}); }
            static method() { ({g = 7} = {}); }
            field = ({h = 8} = {});
        }
        C.method();
        new C();
        return [a, b, c, d, e, g, h].join();
    }
    equal(otherFunctions(), "2,3,4,5,6,7,8", "methods, generators, async functions, and classes");

    function withDefaultExpression() {
        var x = 1;
        var generator = function* () { ({x = yield} = {}); };
        var iterator = generator();
        iterator.next();
        iterator.next(7);
        return x;
    }
    equal(withDefaultExpression(), 7, "yield as the default value");

    function contextualNames() {
        var get = 1, set = 1, of = 1, static = 1, let = 1, await = 1;
        var f = () => ({get = 2, set = 3, of = 4, static = 5, let = 6, await = 7} = {});
        f();
        return [get, set, of, static, let, await].join();
    }
    equal(contextualNames(), "2,3,4,5,6,7", "contextual names");

    function argumentsObject() {
        var f = () => ({arguments = 2} = {});
        f();
        return arguments;
    }
    equal(argumentsObject(1), 2, "arguments");

    // The same forms as parameters bind new names.
    function newBindings() {
        var x = 1;
        var f = ({x = 2}) => x;
        var g = ({x = 2} = {}) => x;
        var h = function () { var {x = 4} = {}; return x; };
        return [f({}), g(), h(), x].join();
    }
    equal(newBindings(), "2,2,4,1", "patterns that declare the name");

    // A store to an earlier parameter in a default value.
    function earlierParameter(x, a = ({x = 2} = {})) {
        return typeof a;
    }
    equal(earlierParameter(1), "object", "earlier parameter without another use");

    // The name is an early error where the identifier is one.
    var sources = [
        "class C { field = ({arguments = 1} = {}); }",
        "class C { static { ({arguments = 1} = {}); } }"
    ];
    for (var i = 0; i < sources.length; i++) {
        var thrown = null;
        try {
            new Function(sources[i]);
        } catch (e) {
            thrown = e;
        }
        equal(thrown instanceof SyntaxError, true, sources[i]);
    }
})();
