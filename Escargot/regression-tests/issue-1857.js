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

// Samsung/escargot#1857
function readLength(view) {
    return view.length;
}

const view = new Int16Array(new ArrayBuffer(16), 4, 6);
for (let i = 0; i < 12; ++i) {
    assert(readLength(view) === 6);
}

Object.setPrototypeOf(view, Array.prototype);
assert(view.length === 0);
assert(readLength(view) === 0);

const prototype = [1, 2, 3];
Object.setPrototypeOf(view, prototype);
assert(readLength(view) === 3);
prototype.length = 1;
assert(readLength(view) === 1);
