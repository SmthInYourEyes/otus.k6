import http from 'k6/http';
import { check, sleep } from 'k6';

// ya.ru
export function yaruScenario() {
  let res = http.get('http://ya.ru');
  check(res, { 'ya.ru status 200': (res) => res.status === 200 });
}

//www.ru
export function wwwruScenario() {
  let res = http.get('http://www.ru');
  check(res, { 'www.ru status 200': (res) => res.status === 200 });
}

// Профиль нагрузки
export const options = {
  scenarios: {
    // ya.ru - 60 req/min
    yaru_scenario: {
      executor: 'ramping-arrival-rate',
      exec: 'yaruScenario',
      startRate: 0,
      timeUnit: '1m',  // За минуту
      preAllocatedVUs: 10,
      maxVUs: 100,
      stages: [
        { duration: '5m', target: 60 },   // Разгон до 100% (60 req/min)
        { duration: '10m', target: 60 },  // 100% нагрузка
        { duration: '5m', target: 72 },   // Разгон до 120% (72 req/min)
        { duration: '10m', target: 72 },  // 120% нагрузка
      ],
    },

    // www.ru - 120 req/min
    wwwru_scenario: {
      executor: 'ramping-arrival-rate',
      exec: 'wwwruScenario',
      startRate: 0,
      timeUnit: '1m',  // За минуту
      preAllocatedVUs: 20,
      maxVUs: 200,
      stages: [
        { duration: '5m', target: 120 },  // Разгон до 100% (120 req/min)
        { duration: '10m', target: 120 }, // 100% нагрузка
        { duration: '5m', target: 144 },  // Разгон до 120% (144 req/min)
        { duration: '10m', target: 144 }, // 120% нагрузка
      ],
    },
  },
};

