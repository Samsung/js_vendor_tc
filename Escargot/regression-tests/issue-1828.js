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

// Samsung/escargot#1828
(function () {
    const symbol = Symbol("computed");
    const target = {
        get info() { "use strict"; return this; },
        get [symbol]() { return this; }
    };
    let lastReceiver;
    const proxy = new Proxy(target, {
        get(target, key, receiver) {
            lastReceiver = receiver;
            return Reflect.get(target, key, receiver);
        }
    });

    class Example {
        read() { return super.info; }
        readComputed(key) { return super[key]; }
    }

    Object.setPrototypeOf(Example.prototype, proxy);
    const instance = new Example();
    if (instance.read() !== instance || lastReceiver !== instance) {
        throw new Error("super read used the wrong Proxy receiver");
    }
    if (instance.readComputed(symbol) !== instance || lastReceiver !== instance) {
        throw new Error("computed super read used the wrong Proxy receiver");
    }

    Object.setPrototypeOf(Example.prototype, Object.create(proxy));
    if (Example.prototype.read.call(42) !== 42 || lastReceiver !== 42) {
        throw new Error("super read did not forward the primitive receiver");
    }
})();
