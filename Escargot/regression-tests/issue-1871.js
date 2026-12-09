function assert(condition, message) {
    if (!condition) throw new Error(message);
}

var fixed = [];
Object.defineProperty(fixed, 3, { value: 9, writable: true, configurable: false });
var error;
try { fixed.unshift(1, 2); } catch (e) { error = e; }
assert(error instanceof TypeError, "deleting a non-configurable destination must throw");
assert(fixed[5] === 9 && fixed[3] === 9 && fixed.length === 6, "moves before deletion remain visible");

var sparse = [];
Object.defineProperty(sparse, 3, { get: function () { return 9; }, configurable: true });
assert(sparse.unshift(1, 2) === 6, "new array length");
assert(!(3 in sparse) && sparse[5] === 9, "hole deletes configurable destination");
assert(sparse[0] === 1 && sparse[1] === 2, "new items inserted");

var object = { length: 9, 2: "a", 7: "b" };
assert(Array.prototype.unshift.call(object, "x", "y", "z") === 12, "generic length");
assert(object[5] === "a" && object[10] === "b" && object[2] === "z", "generic moves");
assert(!(7 in object), "generic hole deletes destination");

var inherited = Object.create({ 3: "inherited" });
inherited.length = 5;
Array.prototype.unshift.call(inherited, 1, 2);
assert(inherited[5] === "inherited", "inherited source is moved");

var large = { length: 100000, 99999: "last" };
Array.prototype.unshift.call(large, 1, 2);
assert(large[100001] === "last" && !(99999 in large), "large sparse range");

var events = [];
var proxy = new Proxy({ length: 3, 2: 7 }, {
    has: function (target, key) { events.push("has:" + key); return Reflect.has(target, key); },
    deleteProperty: function (target, key) { events.push("delete:" + key); return Reflect.deleteProperty(target, key); }
});
Array.prototype.unshift.call(proxy, 1, 2);
assert(events.join(",") === "has:2,has:1,delete:3,has:0,delete:2", "proxy operation order");
