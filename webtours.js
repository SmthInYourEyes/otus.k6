import http from 'k6/http';
import { check, sleep } from 'k6';
import { parseHTML } from 'k6/html';

const BASE_URL = 'http://webtours.load-test.ru:1080';

export default function() {

  // 1. getMainPage
  let res1 = http.get(BASE_URL + '/webtours/');
  check(res1, { 'getMainPage status 200': (res) => res.status === 200 });

  // 2. getUserSession
  let res2 = http.get(BASE_URL + '/cgi-bin/nav.pl?in=home');
  check(res2, { 'getUserSession status 200': (res) => res.status === 200 });

  //Извлекаем userSession
  let userSession = res2.body.match(/name="userSession"\s+value="([^"]+)"/);
  console.log('userSession:', userSession);

  // 3. login
  let res3 = http.post(BASE_URL + '/cgi-bin/login.pl', {
    userSession: userSession,
    username: 'shustovevg',
    password: 'qwerty',
    'login.x': '47',
    'login.y': '6',
    JSFormSubmit: 'off'
  });
  check(res3, { 'login status 200': (res) => res.status === 200 });

  // 4. getCitiesList
  let res4 = http.get(BASE_URL + '/cgi-bin/reservations.pl');
  check(res4, { 'getCitiesList status 200': (res) => res.status === 200 });

  // Извлекаем города
  let cityMatches = [...res4.body.matchAll(/option.*?value="([^"]+)"/g)];
  let cities = cityMatches.map(m => m[1]);

  let randomCity1 = cities[Math.floor(Math.random() * cities.length)];
  let randomCity2 = cities[Math.floor(Math.random() * cities.length)];
  console.log('Cities:', randomCity1, randomCity2);

  // 5. flight
  let res5 = http.post(BASE_URL + '/cgi-bin/reservations.pl', {
    advanceDiscount: '0',
    depart: randomCity1,
    departDate: '03/05/2026',
    arrive: randomCity2,
    returnDate: '03/06/2026',
    numPassengers: '1',
    seatPref: 'None',
    seatType: 'Coach',
    'findFlights.x': '35',
    'findFlights.y': '2',
    '.cgifields': 'roundtrip'
  });
  check(res5, { 'flight status 200': (res) => res.status === 200 });

  // Извлекаем рейсы
  let outboundMatches = [...res5.body.matchAll(/outboundFlight"\s+value="([^"]+)"/g)];
  let randomOutboundFlight = outboundMatches[Math.floor(Math.random() * outboundMatches.length)][1];
  console.log('outboundFlight:', randomOutboundFlight);

  // 6. selectflight
  let res6 = http.post(BASE_URL + '/cgi-bin/reservations.pl', {
    outboundFlight: randomOutboundFlight,
    numPassengers: '1',
    advanceDiscount: '0',
    seatType: 'Coach',
    seatPref: 'None',
    'reserveFlights.x': '1',
    'reserveFlights.y': '1'
  });
  check(res6, { 'selectflight status 200': (res) => res.status === 200 });

  // 7. pay
  let res7 = http.post(BASE_URL + '/cgi-bin/reservations.pl', {
    firstName: 'Sydney',
    lastName: 'Sweeney',
    address1: '111',
    address2: 'Coach',
    pass1: 'Sydney Sweeney',
    creditCard: '123',
    expDate: '313',
    oldCCOption: '',
    seatType: 'Coach',
    seatPref: 'None',
    outboundFlight: randomOutboundFlight,
    advanceDiscount: '0',
    returnFlight: '',
    JSFormSubmit: 'off',
    'buyFlights.x': '70',
    '.cgifields': 'saveCC'
  });
  check(res7, { 'pay status 200': (r) => r.status === 200 });
}

  export const options = {
    executor: 'constant-vus',
    vus: 1,
    iterations: 1,
  };
