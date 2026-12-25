// 거리 셈을 가볍게 (2026-12-25 렉): 브라우저의 Math.hypot 은 아주 큰 수를 살피느라 제곱근보다 두세 배 느리다 — 이펙트는 장면마다 수만 칸에서, 몬스터는 서로의 거리마다 부른다
//   값은 소수 열다섯째 자리까지 같다. 게임이 가장 먼저 불러온다 (main.js)
Math.hypot = function hypot(a, b, c, d) { return b === undefined ? Math.abs(+a || 0) : c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c + (d === undefined ? 0 : d * d)); };
