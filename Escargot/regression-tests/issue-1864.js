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

// Samsung/escargot#1864
(function () {
    function expectTypeError(value) {
        try {
            Date.parse(value);
        } catch (error) {
            if (error instanceof TypeError) return;
            throw error;
        }
        throw new Error("Date.parse did not reject a Symbol");
    }

    expectTypeError(Symbol.iterator);
    expectTypeError(Object(Symbol.iterator));

    let calls = 0;
    const source = {
        [Symbol.toPrimitive](hint) {
            if (hint !== "string" || this !== source) {
                throw new Error("Unexpected Date.parse conversion");
            }
            calls++;
            return 1970;
        }
    };
    if (Date.parse(source) !== 0 || calls !== 1 || Date.parse(1970) !== 0) {
        throw new Error("Date.parse did not parse the converted string");
    }
    if (!Number.isNaN(Date.parse()) || !Number.isNaN(Date.parse("invalid"))) {
        throw new Error("Date.parse did not return NaN for an invalid date");
    }
})();
