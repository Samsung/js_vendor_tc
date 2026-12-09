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

// Samsung/escargot#1853
function checkVariableLength(view) {
    assertThrows(() => Object.preventExtensions(view), TypeError);
    assert(Reflect.preventExtensions(view) === false);
    assert(Object.isExtensible(view));
}

function checkFixedLength(view) {
    assert(Object.preventExtensions(view) === view);
    assert(Reflect.preventExtensions(view) === true);
    assert(!Object.isExtensible(view));
}

const resizable = new ArrayBuffer(8, { maxByteLength: 16 });
checkVariableLength(new Uint8Array(resizable));
checkVariableLength(new Uint8Array(resizable, 0, 4));
checkFixedLength(new Uint8Array(new ArrayBuffer(8)));

if (typeof SharedArrayBuffer !== "undefined") {
    const growable = new SharedArrayBuffer(8, { maxByteLength: 16 });
    checkVariableLength(new Uint8Array(growable));
    checkFixedLength(new Uint8Array(growable, 0, 4));
    checkFixedLength(new Uint8Array(new SharedArrayBuffer(8)));
}
