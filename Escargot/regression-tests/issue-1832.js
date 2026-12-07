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

// Samsung/escargot#1832
(function () {
    function keys(object) {
        const result = [];
        for (const key in object) result.push(key);
        return result.join(",");
    }

    const lastIndex = "4294967294";
    const far = Object.assign(Object.create(null), {
        [lastIndex]: 1,
        hidden: 1,
        shared: 1,
        visible: 1
    });
    const near = Object.create(far, {
        [lastIndex]: { value: 2 },
        hidden: { value: 2 },
        shared: { value: 2 },
        nearVisible: { value: 2, enumerable: true }
    });
    const middle = Object.create(near, { hidden: { value: 3 } });
    const object = Object.create(middle, {
        own: { value: 4, enumerable: true },
        shared: { value: 4, enumerable: true }
    });

    const expected = "own,shared,nearVisible,visible";
    if (keys(object) !== expected) {
        throw new Error("for-in returned a shadowed key: " + keys(object));
    }

    const array = [];
    Object.setPrototypeOf(array, middle);
    if (keys(array) !== "nearVisible,visible") {
        throw new Error("for-in returned a shadowed key for an array: " + keys(array));
    }
})();
