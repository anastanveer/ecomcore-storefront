import { test, expect } from "@playwright/test";
test("catalog, detail, stock controls, pricing, persistence, removal and cancellation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".product-card")).toHaveCount(10);
  await expect(
    page.getByRole("button", {
      name: "Add Column table light to bag",
      exact: true,
    }),
  ).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("link", { name: "View Arc ceramic mug", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Arc ceramic mug",
  );
  await page
    .getByRole("button", { name: "Add Arc ceramic mug to bag", exact: true })
    .click();
  await page.getByRole("link", { name: /Bag 1/ }).click();
  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary.locator(".total")).toContainText("$28.00");
  await page.getByRole("checkbox", { name: /Make me a member/ }).check();
  await expect(summary.locator(".total")).toContainText("$22.00");
  await page.reload();
  await expect(
    page.getByRole("checkbox", { name: /Make me a member/ }),
  ).toBeChecked();
  await expect(summary.locator(".total")).toContainText("$22.00");
  const plus = page.getByRole("button", {
    name: "Increase quantity of Arc ceramic mug",
    exact: true,
  });
  for (let count = 1; count < 8; count++) await plus.click();
  await expect(plus).toBeDisabled();
  await expect(summary.locator(".total")).toContainText("$176.00");
  await page
    .getByRole("button", {
      name: "Decrease quantity of Arc ceramic mug",
      exact: true,
    })
    .click();
  await expect(summary.locator(".total")).toContainText("$154.00");
  await page.getByRole("checkbox", { name: /Make me a member/ }).uncheck();
  await expect(summary.locator(".total")).toContainText("$196.00");
  await page.goto("/cart?checkout=cancelled");
  await expect(
    page.getByRole("status").filter({ hasText: "Checkout cancelled" }),
  ).toContainText("Checkout cancelled");
  await page
    .getByRole("button", { name: "Remove Arc ceramic mug", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "A little room for something good." }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("missing products and unverified checkout do not claim success", async ({
  page,
}) => {
  await page.goto("/products/missing-product");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This one isn’t in the collection.",
  );
  await page.goto("/checkout/success?session_id=made_up");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "We couldn’t verify this checkout.",
  );
});
test("checkout failure is recoverable and retains the cart", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add Arc ceramic mug to bag", exact: true })
    .click();
  await page.goto("/cart");
  await page.route("**/api/checkout", async (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Test checkout is not configured." },
    }),
  );
  const button = page.getByRole("button", {
    name: /Continue to test checkout/,
  });
  await button.click();
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Test checkout is not configured." }),
  ).toContainText("Test checkout is not configured.");
  await expect(button).toBeEnabled();
  await expect(
    page.getByLabel("Quantity of Arc ceramic mug", { exact: true }),
  ).toHaveText("1");
});
test("corrupt storage recovers and layout stays inside the viewport", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("forme-cart-v1", "{broken"),
  );
  await page.goto("/cart");
  await expect(
    page.getByRole("heading", { name: "A little room for something good." }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Browser storage");
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("actual checkout endpoint rejects malformed and unavailable lines", async ({
  request,
}) => {
  for (const item of [
    { sku: "unknown", quantity: 1 },
    { sku: "FRM-001", quantity: 0 },
    { sku: "FRM-001", quantity: 1.5 },
    { sku: "FRM-001", quantity: 9 },
    { sku: "FRM-005", quantity: 1 },
  ]) {
    const response = await request.post("/api/checkout", {
      headers: { origin: "http://localhost:3000" },
      data: { items: [item], isMember: false },
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).error).toBeTruthy();
  }
});
