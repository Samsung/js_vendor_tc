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

// Samsung/escargot#1849
class Base {
    method() { return 1; }
}

function readMethod(object) { return object.method; }

for (let i = 0; i < 20; ++i) {
    class Derived extends Base {}
    const instance = new Derived();
    instance.value = 1;
    assert(readMethod(instance) === Base.prototype.method);
}

function NullBase() {}
NullBase.prototype = null;
class WithoutMethod extends NullBase {}
const missing = new WithoutMethod();
missing.value = 1;
assert(readMethod(missing) === undefined);

class WithMethod extends Base {}
const inheriting = new WithMethod();
inheriting.value = 1;
assert(readMethod(inheriting) === Base.prototype.method);
assert(readMethod(missing) === undefined);
