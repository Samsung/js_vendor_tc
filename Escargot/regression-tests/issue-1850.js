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

// Samsung/escargot#1850
function store(object, value) {
    object.field = value;
}

for (let i = 0; i < 24; ++i) store({ other: 0, field: 0 }, i);
store({}, 1);
store(Object.create(null), 2);

let receiver;
let saved;
const setter = { set field(value) { receiver = this; saved = value; } };
const target = Object.create(setter);
store(target, 3);
assert(receiver === target && saved === 3);
assert(!Object.hasOwn(target, "field"));

// Exercise the first two inline probes and the scan over older entries.
for (let newer = 0; newer <= 2; ++newer) {
    const write = Function("object", "value", "object.field = value;");
    const end = Object.create(null);
    for (let i = 0; i < 24; ++i) write(Object.create(end), i);
    for (let i = 0; i < newer; ++i) write({ [i + "other"]: 0, field: 0 }, i);
    Object.setPrototypeOf(end, setter);
    const next = Object.create(end);
    write(next, 4);
    assert(receiver === next && saved === 4);
    assert(!Object.hasOwn(next, "field"));
}

// A setter which creates an own property must still run on each new receiver.
let calls = 0;
const defining = {
    set field(value) {
        ++calls;
        Object.defineProperty(this, "field", { value, writable: true });
    }
};
function initialize(object, value) { object.field = value; }
for (let i = 0; i < 16; ++i) {
    const object = Object.create(defining);
    initialize(object, i);
    assert(object.field === i);
}
assert(calls === 16);
