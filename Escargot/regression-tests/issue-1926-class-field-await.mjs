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

// In a module, await in a class field initializer or in an arrow function that
// is not async is no top-level await. The two modules must fail to parse.

for (const name of ["class-field", "arrow-function"]) {
    let error = null;
    try {
        await import("./module-await-in-" + name + ".mjs");
    } catch (e) {
        error = e;
    }
    assert(error instanceof SyntaxError);
}
