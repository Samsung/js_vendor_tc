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

// A binding named `arguments` in an arrow function or a block hides
// the arguments object of the enclosing function from nested arrow functions.

function varInArrow() {
    return (() => {
        var read = () => arguments.length;
        var write = () => { arguments = [1, 2, 3, 4]; };
        var arguments = [1, 2, 3];
        assert(read() === 3);
        write();
        return read();
    })();
}

function functionInArrow() {
    return (() => {
        function arguments() { return 12; }
        return (() => arguments())();
    })();
}

function destructuredVarInArrow() {
    return (() => {
        var { arguments } = { arguments: 13 };
        return (() => arguments)();
    })();
}

function forVarInArrow() {
    return (() => {
        for (var arguments of [14]) {}
        return (() => (() => arguments)())();
    })();
}

let seenInAsyncArrow;
function varInAsyncArrow() {
    (async () => {
        var arguments = 15;
        seenInAsyncArrow = (() => arguments)();
    })();
}

function lexicalInArrow() {
    return (() => {
        try {
            throw 8;
        } catch (arguments) {
            assert((() => arguments)() === 8);
        }
        {
            let arguments = 10;
            return (() => arguments)();
        }
    })();
}

function letInFunction() {
    let arguments = 1;
    return (() => arguments)();
}

function constInBlock() {
    {
        const arguments = 2;
        return (() => arguments)();
    }
}

function catchParameter() {
    try {
        throw 3;
    } catch (arguments) {
        return (() => arguments)();
    }
}

function forLet() {
    var closures = [];
    for (let arguments = 0; arguments < 2; arguments++) {
        closures.push(() => arguments);
    }
    return closures.map((f) => f()).join();
}

function blockFunction() {
    {
        function arguments() {}
        return (() => typeof arguments)();
    }
}

function closureAroundBlockFunction() {
    var read = () => typeof arguments;
    var before = read();
    {
        function arguments() {}
    }
    return before + " " + read();
}

function blockFunctionInArrow() {
    return (() => {
        var read = () => typeof arguments;
        {
            function arguments() {}
        }
        return read();
    })();
}

function letInTemporalDeadZone() {
    var read = () => arguments;
    assertThrows(read, ReferenceError);
    let arguments = 4;
    return read();
}

function evalCode() {
    return eval("(() => { var arguments = 7; return (() => arguments)(); })()")
        + eval("(() => { let arguments = 8; return (() => arguments)(); })()");
}

function varInEval() {
    eval("var arguments = 16");
    return arguments + (() => arguments)();
}

function functionInEval() {
    eval("function arguments() {}");
    return typeof arguments;
}

function blockFunctionInEval() {
    eval("{ function arguments() {} }");
    return typeof arguments;
}

function siblingBlock() {
    return (() => {
        {
            let arguments = 1;
        }
        return (() => arguments.length)();
    })();
}

function varInFunction() {
    var arguments;
    return (() => arguments.length)();
}

function hiddenAndVisible() {
    var hidden;
    {
        let arguments = 3;
        hidden = (() => arguments)();
    }
    return hidden + (() => arguments.length)();
}

assert(varInArrow(5) === 4);
assert(functionInArrow() === 12);
assert(destructuredVarInArrow() === 13);
assert(forVarInArrow() === 14);
varInAsyncArrow();
assert(seenInAsyncArrow === 15);
assert(lexicalInArrow() === 10);
assert(letInFunction(9) === 1);
assert(constInBlock(9) === 2);
assert(catchParameter(9) === 3);
assert(forLet(9) === "0,1");
assert(blockFunction(9) === "function");
assert(closureAroundBlockFunction(9) === "object function");
assert(blockFunctionInArrow(9) === "function");
assert(letInTemporalDeadZone(9) === 4);
assert(evalCode(9) === 15);
assert(varInEval(9) === 32);
assert(functionInEval(9) === "function");
assert(blockFunctionInEval(9) === "function");
assert(siblingBlock(1, 2, 3) === 3);
assert(varInFunction(1, 2) === 2);
assert(hiddenAndVisible(1, 2) === 5);
