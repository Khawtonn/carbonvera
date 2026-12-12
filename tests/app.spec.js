import { test, expect } from '@playwright/test';

test('logged-out visitor is asked to log in', async ({ page }) => {
    // Arrange: open the Overview page without logging in
    await page.goto('/');

    // Act: click the "log in" link
    await page.getByRole('link', { name: 'log in' }).click()

    // Assert: you are now on the Log in page
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
});

// (Claude Code, guided mode) Test 2, same Arrange → Act → Assert pattern as Khawton's test 1.
// The email uses example.com, a domain reserved for examples, so it can never be a real account.
test('wrong password shows an error message', async ({ page }) => {
    // Arrange: open the Log in page
    await page.goto('/login');

    // Act: fill in an account that doesn't exist, then press Log in
    await page.getByLabel('Email').fill('nobody@example.com');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Log in' }).click();

    // Assert: the error appears, and the user stays on the Log in page
    await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
});
