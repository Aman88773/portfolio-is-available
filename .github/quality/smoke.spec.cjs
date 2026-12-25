const { test, expect } = require('@playwright/test');

const origin = 'http://127.0.0.1:4173';
test.use({ browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true, serviceWorkers: 'block' });

test.beforeEach(async ({ context }) => {
  // All external traffic is blocked; no real SMS, WhatsApp, GPS, or payments.
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/webhook') return route.fulfill({ status: 204 });
    if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
    return route.continue();
  });
});

test('portfolio displays title and initial fare', async ({ page }) => {
  const response = await page.goto(origin + '/');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Аманжол');
  await expect(page.locator('#base-fare')).toHaveText('400');
});

test('taxi login shows fare and switches registration roles', async ({ page }) => {
  await page.goto(origin + '/taxi/');
  await expect(page.locator('#authScreen')).toBeVisible();
  await expect(page.locator('#authScreen')).toContainText('400 ₸');
  await page.locator('[data-auth-role="driver"]').click();
  await expect(page.locator('#driverAuthFields')).toBeVisible();
  await page.locator('[data-auth-role="passenger"]').click();
  await expect(page.locator('#driverAuthFields')).toBeHidden();
  await page.locator('#authPhone').fill('123');
  await page.locator('#sendSms').click();
  await expect(page.locator('#toastWrap')).toContainText('Телефон нөмірін');
  await expect(page.locator('#authSms')).toBeHidden();
});

test('passenger booking uses local fixture, validates destination and preserves tariff', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('zhairemAccount', JSON.stringify({
      id: 'TEST-PASSENGER', role: 'passenger', name: 'Test Passenger',
      phone: '+70000000000', location: 'Жайрем кенті', photo: '',
      bonusBalances: { passenger: 0 }
    }));
  });
  await page.goto(origin + '/taxi/');
  await expect(page.locator('#homeScreen')).toBeVisible();
  await page.locator('#homeScreen [data-screen="booking"]').first().click();
  await expect(page.locator('#bookingScreen')).toBeVisible();
  const form = page.locator('#rideForm');
  await expect(form).toContainText('350 ₸');
  await expect(form).toContainText('50 ₸');
  await expect(form.locator('button[type="submit"]')).toContainText('400 ₸');
  await page.locator('#rideTo').fill('');
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#toastWrap')).toContainText('Қайда баратыныңызды енгізіңіз');
  await page.locator('#rideFrom').fill('Test A');
  await page.locator('#rideTo').fill('Test B');
  await page.locator('#swapRoute').click();
  await expect(page.locator('#rideFrom')).toHaveValue('Test B');
  await expect(page.locator('#rideTo')).toHaveValue('Test A');
  await form.locator('button[type="submit"]').click();
  await expect.poll(() => page.evaluate(() => {
    const order = JSON.parse(localStorage.getItem('zhairemCurrentOrder') || 'null');
    return order && { price: order.price, driverShare: order.driverShare, adminShare: order.adminShare,
      from: order.from, to: order.to };
  })).toEqual({ price: 400, driverShare: 350, adminShare: 50, from: 'Test B', to: 'Test A' });
});

test('taxi privacy page is reachable', async ({ page }) => {
  const response = await page.goto(origin + '/taxi/privacy.html');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Құпиялылық саясаты');
});
