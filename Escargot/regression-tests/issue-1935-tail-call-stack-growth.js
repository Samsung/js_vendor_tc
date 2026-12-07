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

// Tail calls (ESCARGOT_TCO) from a function that keeps its environment on
// the heap to a function that keeps it on the stack.
(function () {
    "use strict";

    // heap() has a captured variable and stack() has none. Each call from
    // heap() to stack() allocated environment structures on the native stack,
    // and tail calls never released them.
    var captured;
    function heap(k) {
        var value = k;
        if (k === 0) {
            captured = function () { return value; };
            return "heap";
        }
        return stack(k - 1);
    }
    function stack(k) {
        if (k === 0) {
            return "stack";
        }
        return heap(k - 1);
    }
    assert(heap(4) === "heap" && captured() === 0);
    assert(heap(5) === "stack");
    assert(stack(5) === "heap" && captured() === 0);

    // The space is allocated once and used again for each of these calls:
    // every function still runs in its own scope.
    var sum = 0;
    var last;
    function relay(k, next, other, self) {
        var seen = k;
        last = function () { return seen; };
        if (k === 0) {
            return sum;
        }
        return next(k - 1, other, next, self);
    }
    function makeLeaf(weight) {
        return function (k, other, self, back) {
            sum += weight;
            if (k === 0) {
                return sum;
            }
            return back(k - 1, other, self, back);
        };
    }
    assert(relay(201, makeLeaf(1), makeLeaf(1000), relay) === 50051);
    assert(last() === 1);

    // A long chain needs proper tail calls. Two functions like stack() tell
    // whether this build has them.
    function ping(k) {
        if (k === 0) {
            return "ping";
        }
        return pong(k - 1);
    }
    function pong(k) {
        if (k === 0) {
            return "pong";
        }
        return ping(k - 1);
    }
    var rounds = 500000;
    var proper = true;
    try {
        ping(2 * rounds);
    } catch (e) {
        if (!(e instanceof RangeError)) {
            throw e;
        }
        proper = false;
    }
    if (proper) {
        assert(heap(2 * rounds) === "heap" && captured() === 0);
    }
})();
