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

// Samsung/escargot#1819
(function () {
    function collect(first, ...rest) {
        return rest;
    }

    function ownElement(array, index, value) {
        const descriptor = Object.getOwnPropertyDescriptor(array, String(index));
        return descriptor && descriptor.value === value &&
            descriptor.writable && descriptor.enumerable && descriptor.configurable;
    }

    function verify(prototype) {
        let calls = 0;
        const old = Object.getOwnPropertyDescriptor(prototype, "0");
        Object.defineProperty(prototype, "0", {
            get() { calls++; return "inherited"; },
            set(value) { calls++; },
            configurable: true
        });
        try {
            const rest = collect(9, 0, 1, 2);
            const [first, ...tail] = [9, 0, 1, 2];
            const constructed = new Array(0, 1, 2);
            const single = Array("element");
            const holes = new Array(3);

            for (const array of [rest, tail, constructed]) {
                if (array.length !== 3 || !ownElement(array, 0, 0) ||
                    !ownElement(array, 1, 1) || !ownElement(array, 2, 2)) {
                    throw new Error("Array inherited an index instead of defining it");
                }
            }

            if (first !== 9 || single.length !== 1 || !ownElement(single, 0, "element") ||
                holes.length !== 3 || Object.hasOwn(holes, "0") || collect(9).length !== 0 || calls !== 0) {
                throw new Error("Unexpected rest or Array construction behavior");
            }
        } finally {
            if (old) Object.defineProperty(prototype, "0", old);
            else delete prototype[0];
        }
    }

    verify(Array.prototype);
    verify(Object.prototype);
})();
