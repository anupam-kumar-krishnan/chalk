import { test, expect } from "@playwright/test";

test("login page opens", async ({ page }) => {
  await page.goto("http://localhost:3000/login");
  await expect(page.getByLabel("Email")).toBeVisible();
});

test("AUTH-002: wrong password shows an error", async ({ page }) => {
  await page.goto("http://localhost:3000/login");

  // type like a user would
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password", { exact: true }).fill("wrong-password-123");
  await page.locator('button[type="submit"]').click();

  // check what should happen
  await expect(page.getByText(/invalid email or password/i)).toBeVisible({
    timeout: 30_000,
  });
  await expect(page).toHaveURL(/\/login/);
});
