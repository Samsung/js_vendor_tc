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

// Samsung/escargot#1863
(function () {
    function expectTypeError(ctor, source) {
        try {
            new ctor(source);
        } catch (error) {
            if (error instanceof TypeError) return;
            throw error;
        }
        throw new Error("Expected TypeError for mixed TypedArray content types");
    }

    for (const length of [0, 1]) {
        expectTypeError(BigInt64Array, new Float64Array(length));
        expectTypeError(BigUint64Array, new Uint8Array(length));
        expectTypeError(Float64Array, new BigInt64Array(length));
        expectTypeError(Uint8Array, new BigUint64Array(length));
    }
    expectTypeError(BigInt64Array, new Float64Array(new ArrayBuffer(8), 8, 0));

    if (new Int16Array(new Float64Array(0)).length !== 0 ||
        new BigUint64Array(new BigInt64Array(0)).length !== 0 ||
        new Int16Array(new Float64Array([4.5]))[0] !== 4 ||
        new BigUint64Array(new BigInt64Array([4n]))[0] !== 4n) {
        throw new Error("Copy within one TypedArray content type failed");
    }
})();
