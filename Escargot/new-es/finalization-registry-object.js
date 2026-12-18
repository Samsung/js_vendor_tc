/* Copyright 2021-present Samsung Electronics Co., Ltd. and other contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

var wr;
var token;

function alloc()
{
  for (var i = 0; i < 1000; i ++) {
    let target = {}
    let target2 = []
    let target3 = {}
    let target4 = []
    let target5 = {}
    let target6 = []
    let target7 = {}
    let target8 = []
  }

  gc();
  gc();
  gc();
  gc();
  gc();
  gc();
}

var called = false;
function test1() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
      called = true;
  });
  wr.register(target, "diediedie");
  target = null;
}

// Run target creation in a separate job so its interpreter and native frames
// have both returned before the top-level script checks finalization.
function runTest(source) {
  var completed = false;
  var failure;
  Promise.resolve().then(function() {
    try {
      eval(source);
      completed = true;
    } catch (error) {
      failure = error;
    }
  });
  assert(drainJobQueue());
  if (!completed) {
    throw failure;
  }
}

runTest("test1();");
alloc();
gc();
gc();
gc();
gc();
// FR cleanup callbacks are deferred to a job (see
// FinalizationRegistryObject::finalizer); drain so the deferred callback runs.
drainJobQueue();
assert(called);

function test2() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
      called = true;
  });
  wr.register(target, "diediedie");
  wr = null;
  target = null;
}

runTest("test2();");
alloc();
gc();
gc();
gc();
gc();
print("NOCRASH");

function test3() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
      called = true;
  });
  wr.register(target, "diediedie");
  wr = null;
}

runTest("test3();");
alloc();
gc();
gc();
gc();
gc();
print("NOCRASH");

var callCount = 0;
function test4() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    callCount++;
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers");
  }
  target = null;
}

runTest("test4();");
alloc();
gc();
gc();
gc();
gc();
// Deferred FR cleanup callbacks run when the job queue is drained.
drainJobQueue();
assert(callCount == 1000);
print("NOCRASH");

function test5() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    assertNotReached();
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", target);
  }
  assert(wr.unregister(target));
  target = null;
}

runTest("test5();");
alloc();
gc();
gc();
gc();
gc();
print("NOCRASH");

function test6() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    assertNotReached();
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", target);
  }
  assert(wr.unregister(target));
  target = null;
  wr = null;
}

runTest("test6();");
alloc();
gc();
gc();
gc();
gc();
print("NOCRASH");

called = false;
function test7(depth) {
  if (depth) {
    test7(depth - 1);
    return;
  }

  var target = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", target);
  }
  target = null;
}

runTest("test7(10);");
alloc();
gc();
gc();
gc();
gc();
// Deferred FR cleanup callbacks run when the job queue is drained.
drainJobQueue();
assert(called);
print("NOCRASH");

called = false;
callCount = 0;
function test8() {
  var target = {};
  token = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    callCount++;
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", token);
  }
  target = null;
}

runTest("test8();");
alloc();
gc();
gc();
gc();
gc();
// Deferred FR cleanup callbacks run when the job queue is drained.
drainJobQueue();
assert(called);
assert(callCount == 1000);
assert(!wr.unregister(token));
print("NOCRASH");

called = false;
callCount = 0;
function test9() {
  var target = {};
  token = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    callCount++;
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", token);
  }
  target = null;
  token = null;
}

runTest("test9();");
alloc();
gc();
gc();
gc();
gc();
// Deferred FR cleanup callbacks run when the job queue is drained.
drainJobQueue();
assert(called);
assert(callCount == 1000);
print("NOCRASH");

function test10() {
  var target = {};
  token = {};
  wr = new FinalizationRegistry((value)=> {
    called = true;
    callCount++;
  });
  for (var i = 0; i < 1000; i++) {
    wr.register(target, "too many registers", token);
  }
  wr = null;
  target = null;
  token = null;
}

runTest("test10();");
alloc();
gc();
gc();
gc();
gc();
// If conservative scanning keeps the registry alive, its callbacks are queued;
// run them here instead of leaving them to the next test's drain.
drainJobQueue();
print("NOCRASH");

// Earlier tests' registries can still be live, and their callbacks now run
// from jobs drained here, so count this registry's callbacks on their own.
var test11Called = false;
var test11CallCount = 0;
function test11() {
  var target = {};
  token = {};
  wr = new FinalizationRegistry((value)=> {
    test11Called = true;
    test11CallCount++;
    alloc(); // trigger GC in finalizer
  });
  for (var i = 0; i < 100; i++) {
    wr.register(target, "too many registers", token);
  }
  target = null;
}

runTest("test11();");
alloc();
gc();
gc();
gc();
gc();
// Deferred FR cleanup callbacks run when the job queue is drained. The
// callback here calls alloc() to force a GC; running it as a job (not inside
// the finalizer) makes that re-entrant GC safe.
drainJobQueue();
assert(test11Called);
assert(test11CallCount == 100);
assert(!wr.unregister(token));
print("NOCRASH");

// A cleanup callback runs from a job, never from inside the collection that
// found its target dead, so it cannot reenter the engine at an allocation.
var test12Called = false;
var calledDuringGC = false;
var inGC = false;
function test12() {
  var target = {};
  wr = new FinalizationRegistry((value)=> {
    test12Called = true;
    if (inGC) {
      calledDuringGC = true;
    }
    // compiling new code here would start a nested parse
    (new Function("return 1 + 2"))();
  });
  wr.register(target, "deferred");
  target = null;
}

runTest("test12();");
inGC = true;
alloc();
gc();
gc();
gc();
gc();
inGC = false;
assert(!calledDuringGC);
drainJobQueue();
assert(test12Called);
print("NOCRASH");
