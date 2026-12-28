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

// A class field initializer is a function of its own. It takes no await or
// yield expression, even in an async function or a generator. A computed key
// is part of the enclosing function and can use them.

assertThrows("async function f() { class C { x = await 1; } }", SyntaxError);
assertThrows("async function f() { class C { static x = await 1; } }", SyntaxError);
assertThrows("async () => { class C { x = await 1; } }", SyntaxError);
assertThrows("function* g() { class C { x = yield 1; } }", SyntaxError);
assertThrows("function* g() { class C { static x = yield; } }", SyntaxError);

var await = 3;
let seenAwait;
async function awaitAsIdentifier() {
    class C {
        x = await;
        escaped = aw\u0061it;
        static y = await + 1;
    }
    seenAwait = [new C().x, new C().escaped, C.y];
}
awaitAsIdentifier();
assert(seenAwait.join() === "3,3,4");

function* yieldInComputedKey() {
    class C { [yield "k"] = 2; }
    return new C().k;
}
const iterator = yieldInComputedKey();
assert(iterator.next().value === "k");
assert(iterator.next("k").value === 2);

// The enclosing function keeps its await and yield after the class.
let afterClass;
async function awaitAfterClass() {
    class C { x = 5; }
    afterClass = await new C().x;
}
awaitAfterClass();
drainJobQueue();
assert(afterClass === 5);

function* yieldAfterClass() {
    class C { x = 6; }
    yield new C().x;
}
assert(yieldAfterClass().next().value === 6);

let seenAsync;
class D { x = async () => await 4; }
new D().x().then((value) => { seenAsync = value; });
drainJobQueue();
assert(seenAsync === 4);
