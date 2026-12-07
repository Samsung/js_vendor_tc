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

// RegExp.prototype[Symbol.matchAll] gets its matcher from the species
// constructor, which can return any object. The lastIndex of the matcher
// was set as if every such object were a RegExp object.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    function throwsTypeError(callback, label) {
        let thrown = null;
        try {
            callback();
        } catch (e) {
            thrown = e;
        }
        if (!(thrown instanceof TypeError)) {
            throw new Error(label + ": expected a TypeError");
        }
    }

    // Returns a RegExp object whose species constructor returns the matcher.
    function regexpFor(matcher, flags, lastIndex) {
        const regexp = new RegExp("a", flags);
        regexp.constructor = { [Symbol.species]: function () { return matcher; } };
        regexp.lastIndex = lastIndex;
        return regexp;
    }

    // On an object that is not a RegExp object, lastIndex is an ordinary
    // property, and the iterator fails only when it needs to match.
    const objects = [
        ["object", {}],
        ["array", []],
        ["function", function () {}],
        ["date", new Date(0)],
        ["map", new Map()],
        ["typed array", new Uint8Array(4)],
        ["string object", new String("abc")],
        ["object without prototype", Object.create(null)]
    ];
    for (const [label, matcher] of objects) {
        const iterator = regexpFor(matcher, "g", 7)[Symbol.matchAll]("a");
        equal(Object.prototype.toString.call(iterator), "[object RegExp String Iterator]", label + ": iterator");
        equal(matcher.lastIndex, 7, label + ": lastIndex");
        throwsTypeError(function () { iterator.next(); }, label + ": next");
    }

    // The value is the length that the lastIndex of the receiver converts to.
    const converted = {};
    regexpFor(converted, "", "3.9")[Symbol.matchAll]("a");
    equal(converted.lastIndex, 3, "converted lastIndex");
    regexpFor(converted, "", -5)[Symbol.matchAll]("a");
    equal(1 / converted.lastIndex, Infinity, "negative lastIndex");

    // An object with exec works as the matcher.
    let execCalls = 0;
    const withExec = {
        exec: function () {
            return execCalls++ < 2 ? ["m" + execCalls] : null;
        }
    };
    const found = Array.from(regexpFor(withExec, "g", 0)[Symbol.matchAll]("a"), function (match) {
        return match[0];
    });
    equal(found.join(), "m1,m2", "matches of exec");
    equal(withExec.lastIndex, 0, "lastIndex after matches");

    // An empty match advances the lastIndex of the matcher.
    execCalls = 0;
    const emptyMatches = {
        exec: function () {
            return execCalls++ < 2 ? [""] : null;
        }
    };
    let count = 0;
    for (const match of regexpFor(emptyMatches, "g", 3)[Symbol.matchAll]("aaaaaaaa")) {
        count++;
    }
    equal(count, 2, "empty matches");
    equal(emptyMatches.lastIndex, 5, "lastIndex after empty matches");

    // The store calls a setter or a proxy trap, and its failure is an error.
    const log = [];
    const withSetter = {
        set lastIndex(value) { log.push("set " + value); },
        get lastIndex() { return 0; }
    };
    regexpFor(withSetter, "", 5)[Symbol.matchAll]("a");
    const proxy = new Proxy({}, {
        set: function (target, key, value) {
            log.push("trap " + String(key) + " " + value);
            target[key] = value;
            return true;
        }
    });
    regexpFor(proxy, "y", 2)[Symbol.matchAll]("a");
    equal(log.join(), "set 5,trap lastIndex 2", "setter and trap");

    throwsTypeError(function () {
        regexpFor(Object.freeze({ lastIndex: 1 }), "", 0)[Symbol.matchAll]("a");
    }, "frozen object");
    throwsTypeError(function () {
        regexpFor({ get lastIndex() { return 1; } }, "", 0)[Symbol.matchAll]("a");
    }, "getter without setter");
    throwsTypeError(function () {
        regexpFor(new Proxy({}, { set: function () { return false; } }), "", 0)[Symbol.matchAll]("a");
    }, "trap that returns false");
    for (const flags of ["", "g"]) {
        const readOnly = new RegExp("a", flags);
        Object.defineProperty(readOnly, "lastIndex", { writable: false });
        throwsTypeError(function () {
            regexpFor(readOnly, flags, 0)[Symbol.matchAll]("a");
        }, "RegExp object with read-only lastIndex, flags \"" + flags + "\"");
    }

    let thrown = null;
    try {
        regexpFor({ set lastIndex(value) { throw new RangeError("stop"); } }, "", 0)[Symbol.matchAll]("a");
    } catch (e) {
        thrown = e;
    }
    equal(thrown instanceof RangeError, true, "error of the setter");

    // A RegExp object as the matcher works as before.
    const source = /a/g;
    source.lastIndex = 1;
    equal(Array.from(source[Symbol.matchAll]("aaa"), function (match) { return match.index; }).join(), "1,2", "RegExp matcher");
    equal(source.lastIndex, 1, "lastIndex of the receiver");
    const other = /a/g;
    const viaOther = Array.from(regexpFor(other, "g", 2)[Symbol.matchAll]("aaaa"), function (match) { return match.index; });
    equal(viaOther.join(), "2,3", "another RegExp object as the matcher");
    equal(other.lastIndex, 0, "lastIndex of the other RegExp object");
})();
