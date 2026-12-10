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

// Samsung/escargot#1827
const existing = (0, function () {});
const symbol = Symbol("handler");
const empty = Symbol("");
const absent = Symbol();

function makeFields(key) {
    return class {
        [key] = function () {};
        [symbol] = () => this;
        [empty] = async function () {};
        [absent] = function* () {};
        static [key] = class {
            static seen = this.name;
        };
        static [symbol] = class Named {};
        ["named"] = function explicit() {};
        ["existing"] = existing;
    };
}

let conversions = 0;
const First = makeFields({ [Symbol.toPrimitive]() { ++conversions; return "first"; } });
const Second = makeFields("second");
assert(conversions === 2);
for (const [Class, key] of [[First, "first"], [Second, "second"]]) {
    const instance = new Class();
    const descriptor = Object.getOwnPropertyDescriptor(instance[key], "name");
    assert(descriptor.value === key);
    assert(descriptor.configurable && !descriptor.writable && !descriptor.enumerable);
    assert(instance[symbol].name === "[handler]");
    assert(instance[empty].name === "[]");
    assert(instance[absent].name === "");
    assert(instance.named.name === "explicit");
    assert(instance.existing === existing && existing.name === "");
    assert(Class[key].name === key && Class[key].seen === key);
    assert(Class[symbol].name === "Named");
}
assert(new First().first.name === "first");
assert(conversions === 2);

class StaticFields {
    static [7] = () => StaticFields;
    static ["inner"] = class { static name = this.name + "!"; };
}
assert(StaticFields[7].name === "7" && StaticFields[7]() === StaticFields);
assert(StaticFields.inner.name === "inner!");
