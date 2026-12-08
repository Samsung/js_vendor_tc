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

// Samsung/escargot#1852
(function () {
    function assign(base, key, value) {
        "use strict";
        base[key] = value;
    }

    const property = "receiver1852";
    const input = [
        [true, Boolean.prototype],
        [42, Number.prototype],
        ["string", String.prototype],
        [Symbol("value"), Symbol.prototype],
        [42n, BigInt.prototype]
    ];

    let receiver;
    let received;
    for (const [primitive, prototype] of input) {
        Object.defineProperty(prototype, property, {
            set: function (value) {
                "use strict";
                receiver = this;
                received = value;
            },
            configurable: true
        });
        try {
            assign(primitive, property, 1);
            if (receiver !== primitive || received !== 1) {
                throw new Error("Keyed store passed the wrong receiver to a strict setter");
            }

            let calls = 0;
            const key = {
                [Symbol.toPrimitive](hint) {
                    if (hint !== "string") throw new Error("Unexpected key conversion");
                    calls++;
                    return property;
                }
            };
            assign(primitive, key, 2);
            if (calls !== 1 || receiver !== primitive || received !== 2) {
                throw new Error("Coerced key store passed the wrong receiver");
            }
        } finally {
            delete prototype[property];
        }
    }

    let threw = false;
    try {
        assign(42, "newProperty1852", 0);
    } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        threw = true;
    }
    if (!threw) throw new Error("Strict assignment created a property on a primitive");
})();
