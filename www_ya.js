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
    yaru_scenario: {
      executor: 'ramping-arrival-rate',
      exec: 'yaruScenario',
      startRate: 0,
      timeUnit: '1m',
      preAllocatedVUs: 10,
      maxVUs: 100,
      stages: [
        { duration: '5m', target: 60 },
        { duration: '10m', target: 60 },
        { duration: '5m', target: 72 },
        { duration: '10m', target: 72 },
      ],
    },

    wwwru_scenario: {
      executor: 'ramping-arrival-rate',
      exec: 'wwwruScenario',
      startRate: 0,
      timeUnit: '1m',
      preAllocatedVUs: 20,
      maxVUs: 200,
      stages: [
        { duration: '5m', target: 120 },
        { duration: '10m', target: 120 },
        { duration: '5m', target: 144 },
        { duration: '10m', target: 144 },
      ],
    },
  },
};

