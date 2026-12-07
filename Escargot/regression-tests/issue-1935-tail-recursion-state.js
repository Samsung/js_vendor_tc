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


// Tail calls (ESCARGOT_TCO) of a strict function to itself.
(function () {
    "use strict";

    // The callee is called, not constructed: it has no new.target,
    var targets = [];
    function Target(k) {
        targets.push(new.target === Target);
        if (k === 0) {
            return {};
        }
        return Target(k - 1);
    }
    new Target(2);
    assert(targets.join() === "true,false,false");
    assertThrows(function () {
        new function () { return new.target``; }();
    }, TypeError);

    // and without a receiver its this value is undefined.
    var receivers = [];
    function Receiver(k) {
        receivers.push(typeof this);
        if (k === 0) {
            return 0;
        }
        return Receiver(k - 1);
    }
    Receiver(1);
    receivers.length = 0;
    Receiver.call({}, 2);
    new Receiver(2);
    Receiver.call(1, 1);
    assert(receivers.join() === "object,undefined,undefined,object,undefined,undefined,number,undefined");

    var inCatch = [];
    function InCatch(k) {
        inCatch.push(typeof this);
        try {
            throw 0;
        } catch (e) {
            if (k === 0) {
                return 0;
            }
            return InCatch(k - 1);
        }
    }
    InCatch.call({}, 2);
    assert(inCatch.join() === "object,undefined,undefined");

    var inFinally = [];
    function InFinally(k) {
        inFinally.push(typeof this);
        try {
        } finally {
            if (k === 0) {
                return 0;
            }
            return InFinally(k - 1);
        }
    }
    InFinally.call({}, 2);
    assert(inFinally.join() === "object,undefined,undefined");

    // A method call passes its receiver on.
    var names = [];
    var object = {
        name: "object",
        method: function (k) {
            names.push(this.name);
            if (k === 0) {
                return 0;
            }
            return this.method(k - 1);
        }
    };
    object.method(2);
    assert(names.join() === "object,object,object");

    // Each call has its own variables, also for the closures it makes.
    function capture(k, list) {
        var v = k * 10;
        list.push(function () { return k + v; });
        if (k === 0) {
            return list;
        }
        return capture(k - 1, list);
    }
    assert(capture(2, []).map(function (f) { return f(); }).join() === "22,11,0");

    function captureInCatch(k, list) {
        var v = k * 10;
        list.push(function () { return k + v; });
        try {
            throw 0;
        } catch (e) {
            if (k === 0) {
                return list;
            }
            return captureInCatch(k - 1, list);
        }
    }
    assert(captureInCatch(2, []).map(function (f) { return f(); }).join() === "22,11,0");

    function captureTarget(k, list) {
        list.push(() => new.target === captureTarget);
        if (k === 0) {
            return list;
        }
        return captureTarget(k - 1, list);
    }
    assert(new captureTarget(2, []).map(function (f) { return f(); }).join() === "true,false,false");

    // Another closure of the same function is another function: the call
    // runs in the scope of that closure.
    function make(tag) {
        return function f(g, k) {
            if (k === 0) {
                return tag;
            }
            return g(g, k - 1);
        };
    }
    var a = make("a");
    var b = make("b");
    assert(a(b, 1) === "b");
    assert(a(b, 2) === "b");
    assert(b(a, 1) === "a");
    assert(a(a, 3) === "a");
})();
