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

// A default value or computed key in a rest parameter pattern must not read
// a parameter that is not initialized yet. Without the check it read
// a parameter that had no value yet.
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
        "(function (...[a = a]) {})();",
        "(function (...[a = !a]) {})();",
        "(function (...[a = b, b]) {})();",
        "(function (...[a = typeof b, b]) {})();",
        "(function (...[a = b++, b]) {})();",
        "(function (...[a = (b += 1), b]) {})();",
        "(function (...[{ [b]: a }, b]) {})({});",
        "(function (...[a = b, { b }]) {})(undefined, {});",
        "(function (...[a = b, ...b]) {})();",
        "(function (...{ a = b, b }) {})();",
        "(function (a, ...[b = c, c]) {})();",
        "((...[a = b, b]) => a)();",
        "({ m(...[a = b, b]) {} }).m();",
        "(function* (...[a = b, b]) {})();",
        "new (class { constructor(...[a = b, b]) {} });"
    ];

    for (const source of sources) {
        throwsReferenceError(source);
        throwsReferenceError('"use strict"; ' + source);
    }

    // Parameters that are already initialized can be read.
    equal(String((function (a, ...[b = a, c = b]) { return [a, b, c]; })(1)), "1,1,1", "earlier parameter");
    equal(String((function (...[a, b = a]) { return [a, b]; })(1)), "1,1", "earlier element");
    equal(String((function (...[a = 1, { b = a }]) { return [a, b]; })(undefined, {})), "1,1", "nested pattern");
    equal(String((function (...{ length: a, b = a }) { return [a, b]; })(1, 2)), "2,2", "object pattern");
    equal(String(((...[a, ...[b = a]]) => [a, b])(1)), "1,1", "nested rest");
    equal(String((function (...[a = () => b, b]) { return a(); })(undefined, 2)), "2", "closure called later");
})();
