function assertTypeError(callback) {
    let threw = false;
    try {
        callback();
    } catch (error) {
        threw = error instanceof TypeError;
    }
    assert(threw);
}

const methods = {
    method() {},
    get accessor() {},
    async asyncMethod() {}
};

for (const func of [
    methods.method,
    Object.getOwnPropertyDescriptor(methods, "accessor").get,
    methods.asyncMethod,
    async function () {},
    Array,
    new Proxy(Array, {}),
    new Proxy(methods.method, {}),
    (function () {}).bind(null)
]) {
    for (const key of ["caller", "arguments"]) {
        assertTypeError(() => func[key]);
        assertTypeError(() => { func[key] = 1; });
    }
}

function ordinary() {}
assert(ordinary.caller === null);
const handler = { get(target, key) { return key === "caller" ? 42 : target[key]; } };
assert(new Proxy(Array, handler).caller === 42);
