function skippedSwitch() {
    switch (7) {
    case 1:
        function hidden() {}
    }
    return hidden;
}

function skippedByContinue() {
    for (let i = 0; i < 2; i++) {
        continue;
        function hidden() {}
    }
    return hidden;
}

function skippedByThrow() {
    var hidden = 17;
    try {
        throw 0;
        function hidden() {}
    } catch (error) {
        assert(error === 0);
    }
    return hidden;
}

function separateBindings() {
    var f = 17;
    var outer = () => f;
    var inner;
    {
        inner = () => f;
        assert(typeof inner() === "function");
        assert(outer() === 17);
        function f() { return 42; }
        assert(outer() === inner());
        f = 23;
        assert(inner() === 23);
    }
    return outer()();
}

function shadowedParameter(f) {
    {
        function f() {}
        assert(typeof f === "function");
    }
    return f;
}

function shadowedLexical() {
    let f = 15;
    {
        function f() {}
        assert(typeof f === "function");
    }
    return f;
}

function withBinding(object) {
    var f = 17;
    with (object) {
        function f() { return 42; }
    }
    assert(object.f === 23);
    return f();
}

assert(skippedSwitch() === undefined);
assert(skippedByContinue() === undefined);
assert(skippedByThrow() === 17);
assert(separateBindings() === 42);
assert(shadowedParameter(12) === 12);
assert(shadowedLexical() === 15);
assert(withBinding({ f: 23 }) === 42);
