function keysOf(object) {
    const keys = [];
    for (const key in object) {
        keys.push(key);
    }
    return keys.join(",");
}

const proto = { shadowed: 1, inherited: 2, absent: 3 };
const target = Object.assign(Object.create(proto), { targetOnly: 1 });
const symbol = Symbol();
const log = [];
const proxy = new Proxy(target, {
    ownKeys() {
        log.push("keys");
        return ["2", "1", "shadowed", "absent", symbol];
    },
    getOwnPropertyDescriptor(target, key) {
        log.push("descriptor:" + key);
        if (key !== "absent") {
            return { enumerable: key !== "shadowed", configurable: true };
        }
    },
    getPrototypeOf() {
        log.push("prototype");
        return proto;
    }
});

assert(keysOf(proxy) === "2,1,inherited,absent");
assert(log.join(",") === "keys,descriptor:2,descriptor:1,descriptor:shadowed,descriptor:absent,prototype");

log.length = 0;
const child = Object.create(proxy);
Object.defineProperty(child, "2", { value: 10 });
Object.defineProperty(child, "own", { value: 20, enumerable: true });
assert(keysOf(child) === "own,1,inherited,absent");
assert(log.join(",") === "keys,descriptor:1,descriptor:shadowed,descriptor:absent,prototype");

const changing = new Proxy({ first: 1, second: 2 }, {});
const remaining = [];
for (const key in changing) {
    remaining.push(key);
    delete changing.second;
}
assert(remaining.join(",") === "first");

const revoked = Proxy.revocable({}, {});
revoked.revoke();
let threw = false;
try {
    keysOf(revoked.proxy);
} catch (error) {
    threw = error instanceof TypeError;
}
assert(threw);
assert(keysOf(Object.create({ ordinary: 1 })) === "ordinary");
