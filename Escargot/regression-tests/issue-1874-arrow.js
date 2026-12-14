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

// The cases of issue-1874.js in sloppy arrow functions, whose block
// functions follow Annex B as in other function code.

const skippedSwitch = () => {
    switch (7) {
    case 1:
        function hidden() {}
    }
    return hidden;
};

const skippedByContinue = () => {
    for (let i = 0; i < 2; i++) {
        continue;
        function hidden() {}
    }
    return hidden;
};

const skippedByThrow = () => {
    var hidden = 17;
    try {
        throw 0;
        function hidden() {}
    } catch (error) {
        assert(error === 0);
    }
    return hidden;
};

const separateBindings = () => {
    var f = 17;
    var outer = () => f;
    var inner;
    {
        inner = () => f;
        assert(typeof inner() === "function");
        assert(outer() === 17);
        function f() { return 42; }
        assert(outer() === inner());
        f = 23;
        assert(inner() === 23);
    }
    return outer()();
};

const shadowedParameter = (f) => {
    {
        function f() {}
        assert(typeof f === "function");
    }
    return f;
};

const shadowedLexical = () => {
    let f = 15;
    {
        function f() {}
        assert(typeof f === "function");
    }
    return f;
};

const withBinding = (object) => {
    var f = 17;
    with (object) {
        function f() { return 42; }
    }
    assert(object.f === 23);
    return f();
};

// Replacing the inner f with a var would be an early error, so only the outer f gets a var binding.
const nestedBlocks = () => {
    {
        function f() { return 1; }
        {
            function f() { return 2; }
        }
        assert(f() === 1);
    }
    return f();
};

const reassignedInNestedArrow = () => () => {
    {
        function f() {}
        f = 1;
    }
    return typeof f;
};

let seenInAsyncArrow;
const skippedInAsyncArrow = async () => {
    switch (7) {
    case 1:
        function hidden() {}
    }
    seenInAsyncArrow = typeof hidden;
};

assert(skippedSwitch() === undefined);
assert(skippedByContinue() === undefined);
assert(skippedByThrow() === 17);
assert(separateBindings() === 42);
assert(shadowedParameter(12) === 12);
assert(shadowedLexical() === 15);
assert(withBinding({ f: 23 }) === 42);
assert(nestedBlocks() === 1);
assert(reassignedInNestedArrow()() === "function");
skippedInAsyncArrow();
assert(seenInAsyncArrow === "undefined");
assert(eval("(() => { { function f() { return 1; } } let f = 2; return f; })")() === 2);
