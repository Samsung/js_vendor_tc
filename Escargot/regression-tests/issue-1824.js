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

// Samsung/escargot#1824
function checkExtension(putMissInSecondSlot) {
    const end = Object.create(null);
    const middle = Object.create(end);
    const object = Object.create(middle);
    function read(value) { return value.ghost; }

    for (let i = 0; i < 16; ++i) {
        assert(read(object) === undefined);
    }
    if (putMissInSecondSlot) {
        assert(read({ ghost: 1 }) === 1);
    }

    const extension = { ghost: 77 };
    assert(Reflect.setPrototypeOf(end, extension));
    assert(read(object) === 77);
    assert(read(Object.create(middle)) === 77);
    assert(Reflect.setPrototypeOf(end, null));
    assert(read(object) === undefined);
}

checkExtension(false);
checkExtension(true);
