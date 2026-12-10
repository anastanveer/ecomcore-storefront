import { test, expect } from "@playwright/test";
test("labelled demo uses member prices and completes without claiming a payment", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add Arc ceramic mug to bag", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Add Ripple glass carafe to bag",
      exact: true,
    })
    .click();
  await page.goto("/cart");
  await page.getByRole("checkbox", { name: /Make me a member/ }).check();
  await page
    .getByRole("button", { name: "Continue to demo checkout", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Checkout demo." }),
  ).toBeFocused();
  await expect(
    page
      .getByRole("complementary", { name: "Demo order summary" })
      .locator(".total"),
  ).toContainText("$61.00");
  await expect(
    page.getByText("SIMULATED CHECKOUT", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Finish demo checkout", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Demo complete." }),
  ).toBeFocused();
  await expect(page.getByRole("status")).toContainText(
    "No payment was processed and no real order was created.",
  );
  await expect(page.getByText("$61.00 USD", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Clear my demo bag", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Return to bag", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "A little room for something good." }),
  ).toBeVisible();
});
test("back navigation keeps the bag and invalid demo requests are rejected", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add Arc ceramic mug to bag", exact: true })
    .click();
  await page.goto("/cart");
  await page
    .getByRole("button", { name: "Continue to demo checkout", exact: true })
    .click();
  await expect(
    page
      .getByRole("complementary", { name: "Demo order summary" })
      .locator(".total"),
  ).toContainText("$28.00");
  await page.getByRole("button", { name: "Back to bag", exact: true }).click();
  await expect(
    page.getByLabel("Quantity of Arc ceramic mug", { exact: true }),
  ).toHaveText("1");
  const response = await request.post("/api/checkout", {
    headers: { origin: "http://localhost:3001" },
    data: { items: [{ sku: "FRM-001", quantity: 9 }], isMember: false },
  });
  expect(response.status()).toBe(400);
});
