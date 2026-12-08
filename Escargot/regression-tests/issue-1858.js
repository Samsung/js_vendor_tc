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

// Samsung/escargot#1858
(function () {
    function same(actual, expected) {
        if (actual !== expected) {
            throw new Error("Expected " + expected + ", got " + actual);
        }
    }

    let read;
    let write;
    let call;
    let has;
    class WithStaticBlock {
        static #value = 41;
        static #method() {
            return this.#value + 1;
        }

        static {
            const immediate = () => this.#value;
            same(immediate(), 41);
            read = () => () => this.#value;
            write = value => this.#value = value;
            call = () => this.#method();
            has = candidate => #value in candidate;
        }
    }

    same(read()(), 41);
    same(call(), 42);
    same(write(20), 20);
    same(read()(), 20);
    same(has(WithStaticBlock), true);
    same(has({}), false);

    let inner;
    let middle;
    let hasInner;
    let hasOuter;
    let hasShared;
    class Outer {
        static #outer = 1;
        static #shared = 2;
        static {
            middle = class {
                static #shared = 3;
                static {
                    inner = class {
                        static #inner = 4;
                        static {
                            hasInner = candidate => #inner in candidate;
                            hasOuter = candidate => #outer in candidate;
                            hasShared = candidate => #shared in candidate;
                        }
                    };
                }
            };
        }
    }
    same(hasInner(inner), true);
    same(hasInner(Outer), false);
    same(hasOuter(Outer), true);
    same(hasOuter(inner), false);
    same(hasShared(middle), true);
    same(hasShared(Outer), false);
})();
