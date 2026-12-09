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

// Samsung/escargot#1869
(function () {
    function same(actual, expected) {
        if (actual !== expected) {
            throw new Error("Expected " + expected + ", got " + actual);
        }
    }

    let writes = 0;
    const prototype = {
        get a() { return 1; },
        set a(value) { writes++; this.assigned = value; },
        get untouched() { return 10; },
        set untouched(value) { throw new Error("Unexpected setter call"); },
        b: null,
        c: false
    };
    const object = Object.setPrototypeOf({
        run() {
            same(super.a &&= 42, 42);
            same(this.assigned, 42);
            same(super.b ??= 43, 43);
            same(this.b, 43);
            same(super.c ||= 44, 44);
            same(this.c, 44);
            same(super.untouched ||= (() => { throw new Error("Unexpected RHS"); })(), 10);
            same(super["a"] &&= 45, 45);
            same(this.assigned, 45);
        }
    }, prototype);
    object.run();
    same(writes, 2);
    same(prototype.b, null);
    same(prototype.c, false);
})();
