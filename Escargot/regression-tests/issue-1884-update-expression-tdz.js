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

// An update expression whose value is unused must still check the temporal
// dead zone of its operand. Without the check it read a let or class binding
// that had no value yet.
(function () {
    function equal(actual, expected, label) {
        if (actual !== expected) {
            throw new Error(label + ": expected " + expected + ", got " + actual);
        }
    }

    function throwsReferenceError(body) {
        let thrown = null;
        try {
            new Function(body)();
        } catch (e) {
            thrown = e;
        }
        if (!(thrown instanceof ReferenceError)) {
            throw new Error("Expected a ReferenceError: " + body);
        }
    }

    const operations = ["++x", "x++", "--x", "x--"];
    // None of these forms uses the value of OP, and no closure captures x,
    // so x can use stack storage.
    const forms = [
        "OP; let x;",
        "OP; let x = 1;",
        "OP; class x {}",
        "{ OP; let x = 1; }",
        "{ OP; } let x = 1;",
        "if (true) OP; let x = 1;",
        "for (var i = 0; i < 1; OP) i++; let x = 1;",
        "for (var i = 0; i < 2; i++) { if (i == 1) OP; let x = 1; }",
        "try { OP; } finally { } let x = 1;",
        "switch (0) { case 0: OP; break; case 1: let x = 1; }",
        "(() => { OP; let x = 1; })();",
        "function* g() { OP; let x = 1; } g().next();",
        "class C { static { OP; let x = 1; } }"
    ];

    for (const operation of operations) {
        for (const form of forms) {
            const body = form.replace("OP", operation);
            throwsReferenceError(body);
            throwsReferenceError('"use strict"; ' + body);
        }
    }

    // An initialized binding is updated in place as before.
    equal(new Function("let x = 1; x++; ++x; x--; --x; x++; return x;")(), 2, "let");
    equal(new Function("let x = 1; for (var i = 0; i < 3; x++) i++; return x;")(), 4, "for update");
    equal(new Function("var s = ''; for (var i = 0; i < 2; i++) { let x = i; x++; s += x; } return s;")(), "12", "loop body");
    equal(new Function("class x {} x++; return String(x);")(), "NaN", "class");
})();
