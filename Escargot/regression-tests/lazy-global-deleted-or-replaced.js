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

// Global builtins are installed on first use, and the installation replaces
// the global property with the constructor. When user code had deleted that
// property first, the replacement wrote before the start of the property
// storage. When user code had added a property of the same name again, the
// installation overwrote it, even when it was not configurable.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    var g = globalThis;

    // deleted, then used by the engine: the property stays deleted
    delete g.RegExp;
    equal(/a/.test("a"), true, "regexp literal after delete");
    equal(Object.getOwnPropertyDescriptor(g, "RegExp"), undefined, "RegExp stays deleted");

    Reflect.deleteProperty(g, "String");
    equal(`${1}` + "x".length, "11", "string use after delete");
    equal("String" in g, false, "String stays deleted");

    delete g.TypeError;
    var caught;
    try {
        null.x;
    } catch (e) {
        caught = e;
    }
    equal(caught instanceof Error, true, "TypeError thrown after delete");
    equal("TypeError" in g, false, "TypeError stays deleted");

    // deleted, then added again by user code: the installation leaves it alone
    delete g.ArrayBuffer;
    g.ArrayBuffer = 1;
    equal(new Uint8Array(100).length, 100, "Uint8Array after re-adding ArrayBuffer");
    equal(g.ArrayBuffer, 1, "re-added ArrayBuffer");

    delete g.Promise;
    Object.defineProperty(g, "Promise", { value: 2 });
    var p = (async function () {})();
    equal(typeof p.then, "function", "async function after re-adding Promise");
    var desc = Object.getOwnPropertyDescriptor(g, "Promise");
    equal(desc.value, 2, "re-added Promise value");
    equal(desc.writable, false, "re-added Promise writable");
    equal(desc.configurable, false, "re-added Promise configurable");

    delete g.Number;
    Object.defineProperty(g, "Number", { get: function () { return 3; }, configurable: true });
    equal((12).toString(16), "c", "number method after re-adding Number");
    equal(g.Number, 3, "re-added Number accessor");
})();
