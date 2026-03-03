import http from 'k6/http';
import { check, sleep } from 'k6';
import { parseHTML } from 'k6/html';

const BASE_URL = 'http://webtours.load-test.ru:1080';


export default function() {
  let userSession, randomCity1, randomCity2, randomOutboundFlight;}

  export const options = {
    // discardResponseBodies: true, // if you check only http-code
    scenarios: {
    base: {
          executor: 'constant-vus',
          exec: 'getMainPage',
          //exec: 'getUserSession',
          vus: 1,
          duration: '20s',
        },},}
 // 1. getMainPage
export function getMainPage() {
  let res1 = http.get(BASE_URL + '/webtours/');
    check(res1, { 'getMainPage status 200': (res) => res.status === 200 });
    sleep(1);
}

// 2. getUserSession
export function getUserSession() {
  let res2 = http.get(BASE_URL + '/cgi-bin/nav.pl?in=home');
    check(res2, { 'getUserSession status 200': (res) => res.status === 200 });

  let doc2 = parseHTML(res2.body);
    userSession = doc2.find('input[name="userSession"]').attr('value');
    sleep(1);
}

export function login() {
  let res3 = http.post(`${BASE_URL}/cgi-bin/login.pl`, {
      userSession: userSession,
      username: __ENV.LOGIN || 'shustovevg',
      password: __ENV.PASSWORD || 'qwerty',
      'login.x': '47',
      'login.y': '6',
      JSFormSubmit: 'off'
    });
    check(res3, { 'login status 200': (res) => res.status === 200 });
    sleep(1);
}



