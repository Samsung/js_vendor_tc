function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function assertTypeError(callback) {
    var error;
    try { callback(); } catch (e) { error = e; }
    assert(error instanceof TypeError, "expected TypeError");
}

var sparse = [];
Object.defineProperty(sparse, 5, { get: function () { return 1; }, enumerable: true });
assertTypeError(function () { sparse.sort(); });
assert(sparse[0] === 1 && sparse[5] === 1, "writes precede failed deletion");

var object = { length: 6 };
Object.defineProperty(object, 5, { value: 2, configurable: false });
assertTypeError(function () { Array.prototype.sort.call(object); });
assert(object[0] === 2 && object[5] === 2, "generic sort deletion");

var configurable = [];
Object.defineProperty(configurable, 5, { value: 3, configurable: true });
configurable.sort();
assert(configurable[0] === 3 && !(5 in configurable), "configurable element deleted");

var deleted = [];
var proxy = new Proxy({ length: 3, 2: 1 }, {
    deleteProperty: function (target, key) {
        deleted.push(key);
        return Reflect.deleteProperty(target, key);
    }
});
Array.prototype.sort.call(proxy);
assert(deleted.join(",") === "1,2", "proxy observes deletion of every trailing index");

var failing = new Proxy({ length: 3, 2: 1 }, {
    deleteProperty: function (target, key) { return key !== "1"; }
});
assertTypeError(function () { Array.prototype.sort.call(failing); });
