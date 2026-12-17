let s = "";
const N = 100000;
for (let i = 0; i < N; i++) s += "[";
for (let i = 0; i < N; i++) s += "]";
// deep nesting may exhaust the stack, which must not crash
try {
    JSON.parse(s);
} catch (e) {
    assert(e instanceof RangeError);
}
