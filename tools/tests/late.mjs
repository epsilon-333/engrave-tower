// 나눠 굽기 (render/late.js · 2026-12-25): 굽는 동안 대신 보여 줄 그림을 고르다 게임이 멈추지 않는다
//   80층에서 이름 끝이 긴 소수인 그림이 저 자신을 가리켜 끝없이 돌았다
let T = 0; performance.now = () => T; // 시계는 손으로 돌린다 (컴퓨터가 바빠도 결과가 같게)
const { shown, before, late, lateTick, settle } = await import('../../public/js/render/late.js');
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
ok(before('tele28_0_0_5') === 'tele28_0_0_4' && before('foam12') === 'foam11', '장면 번호의 앞 장면');
ok(before('a_0') === null && before('abc') === null, '첫 장면 · 번호 없는 이름은 앞 장면이 없다');
ok(['jet3_1_0.9333333333333332', 'x_9333333333333332', 'k_1.5', 'k_12345'].every((k) => before(k) === null), '소수 · 긴 숫자는 장면 번호가 아니다');
const J = {}, a = { _late: J }, b = { _late: J, _like: a }, c = { _late: J }, done = { _late: null }; a._like = b; c._like = c;
ok(shown(a) === null && shown(c) === null, '서로 · 저 자신을 가리켜도 멈추지 않는다');
ok(shown({ _late: J, _like: { _late: J, _like: done } }) === done && shown(done) === done && shown({ _late: J }) === null, '다 구운 앞 그림을 찾는다 · 없으면 그리지 않는다');
// 한 장면에 다 못 구운 것은 이어서 끝까지 굽는다
const slow = (n, log) => function* () { for (let i = 0; i < n; i++) { T += 1; log.push(i); yield; } };
const L1 = [], L2 = [], x = {}, y = {}; lateTick(); late(x, slow(3, L1)); late(y, slow(12, L2));
ok(!x._late && L1.length === 3 && y._late && L2.length < 12, '한 장면에 구울 만큼만 굽는다'); let n = 0; while (y._late && n < 40) { lateTick(); n++; }
ok(!y._late && L2.length === 12 && n > 0 && n < 12, `남은 것은 다음 장면들에 (${n}장면)`);
const z = {}, L3 = []; late(z, slow(30, L3)); settle(z); ok(!z._late && L3.length === 30, '바로 필요하면 그 자리에서 다 굽는다');
console.log(fails ? `FAILED ${fails}` : 'ALL OK'); process.exit(fails ? 1 : 0);
