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

// Samsung/escargot#1835
(function () {
    function readLength(object) {
        return object.length;
    }

    const array = [10, 20];
    const inherited = Object.create(array);
    const deep = Object.create(inherited);
    for (let i = 0; i < 12; ++i) {
        if (readLength(inherited) !== 2 || readLength(deep) !== 2) {
            throw new Error("The cached length read skipped the array prototype");
        }
    }
    array.length = 1;
    if (readLength(inherited) !== 1 || readLength(deep) !== 1) {
        throw new Error("The inherited length did not follow the array");
    }

    function readAfterPrototypeChange(object) {
        return object.length;
    }

    const farther = { length: 17 };
    const ordinaryPrototype = Object.create(farther);
    const arrayPrototype = [1, 2, 3];
    Object.setPrototypeOf(arrayPrototype, farther);

    const receiver = Object.create(ordinaryPrototype);
    for (let i = 0; i < 12; ++i) {
        if (readAfterPrototypeChange(receiver) !== 17) {
            throw new Error("The ordinary inherited length was wrong");
        }
    }
    Object.setPrototypeOf(receiver, arrayPrototype);
    if (readAfterPrototypeChange(receiver) !== 3) {
        throw new Error("The old inherited length cache masked an array's length");
    }

    function readAfterMiss(object) {
        return object.length;
    }

    Object.setPrototypeOf(receiver, {});
    for (let i = 0; i < 12; ++i) {
        if (readAfterMiss(receiver) !== undefined) throw new Error("Unexpected length");
    }
    const arrayWithoutFartherLength = [1];
    Object.setPrototypeOf(arrayWithoutFartherLength, Object.prototype);
    Object.setPrototypeOf(receiver, arrayWithoutFartherLength);
    if (readAfterMiss(receiver) !== 1) {
        throw new Error("A cached miss masked an array's length");
    }
})();
