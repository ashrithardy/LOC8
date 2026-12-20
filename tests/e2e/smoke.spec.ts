import { test, expect } from "@playwright/test";

test.describe("LOC8 application smoke tests", () => {
  test("Home page loads successfully", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /find any room on campus/i })
    ).toBeVisible();

    await expect(page.getByTestId("hero-search-form")).toBeVisible();
    await expect(page.getByTestId("hero-search-input")).toBeVisible();
  });

  test("Home page search navigates to Search page", async ({ page }) => {
    await page.goto("/");

    const searchInput = page.getByTestId("hero-search-input");

    await searchInput.fill("2101");
    await searchInput.press("Enter");

    await expect(page).toHaveURL(/\/search\?q=2101/);
    await expect(page.getByTestId("search-input")).toHaveValue("2101");
  });

  test("Search page displays filters and allows category selection", async ({
    page,
  }) => {
    await page.goto("/search");

    await expect(page.getByTestId("search-input")).toBeVisible();
    await expect(page.getByTestId("chip-row-category")).toBeVisible();
    await expect(page.getByTestId("chip-row-block")).toBeVisible();

    await page.getByTestId("chip-category-laboratory").click();

    await expect(page).toHaveURL(/category=laboratory/);
    await expect(
      page.getByTestId("chip-category-laboratory")
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("QR Generator displays a generated QR code", async ({ page }) => {
    await page.goto("/qr");

    await expect(
      page.getByRole("heading", { name: /qr signage studio/i })
    ).toBeVisible();

    await expect(page.getByTestId("qr-controls")).toBeVisible();
    await expect(page.getByTestId("qr-signage-card")).toBeVisible();
    await expect(page.getByTestId("qr-svg")).toBeVisible();
  });

  test("QR preset can be changed to Block 1", async ({ page }) => {
    await page.goto("/qr");

    await page.getByTestId("qr-preset-select").click();

    await page.getByRole("option", { name: "Block 1 rooms" }).click();

    await expect(page.getByTestId("qr-preset-select")).toContainText(
      "Block 1 rooms"
    );

    await expect(page.getByTestId("qr-svg")).toBeVisible();
  });

  test("QR preset can be changed to Block 2", async ({ page }) => {
    await page.goto("/qr");

    await page.getByTestId("qr-preset-select").click();

    await page.getByRole("option", { name: "Block 2 rooms" }).click();

    await expect(page.getByTestId("qr-preset-select")).toContainText(
      "Block 2 rooms"
    );

    await expect(page.getByTestId("qr-svg")).toBeVisible();
  });

  test("Custom URL updates the generated QR code", async ({ page }) => {
    await page.goto("/qr");

    const qr = page.getByTestId("qr-svg");

    const originalQr = await qr.innerHTML();

    await page.getByTestId("qr-custom-url-input").fill(
      "https://example.com/loc8-test"
    );

    await expect
      .poll(async () => qr.innerHTML())
      .not.toBe(originalQr);

    await expect(qr).toBeVisible();
  });

  test("QR code can be downloaded as a PNG", async ({ page }) => {
    await page.goto("/qr");

    const downloadPromise = page.waitForEvent("download");

    await page.getByTestId("qr-download-button").click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("loc8-qr-site.png");
  });

  test("Admin page displays the PIN login screen", async ({ page }) => {
    await page.goto("/admin");

    await expect(page.getByTestId("admin-pin-gate")).toBeVisible();
    await expect(page.getByTestId("admin-login-form")).toBeVisible();
    await expect(page.getByTestId("admin-pin-input")).toBeVisible();

    await expect(
      page.getByTestId("admin-login-button")
    ).toBeDisabled();
  });

  test("Search by room number displays the matching room", async ({ page }) => {
    await page.goto("/search");

    await page.getByTestId("search-input").fill("2101");

    await expect(page.getByTestId("room-card-2101")).toBeVisible();
    await expect(page.getByTestId("results-count")).toContainText("1 room found");
  });

  test("Search with an invalid room number displays no results", async ({
    page,
  }) => {
    await page.goto("/search");

    await page.getByTestId("search-input").fill("999999");

    await expect(page.getByTestId("no-results-state")).toBeVisible();
    await expect(page.getByTestId("results-count")).toContainText("0 rooms found");
  });

  test("Clear search button removes the search term", async ({ page }) => {
    await page.goto("/search");

    const searchInput = page.getByTestId("search-input");

    await searchInput.fill("2101");

    await expect(page.getByTestId("room-card-2101")).toBeVisible();

    await page.getByTestId("search-clear-button").click();

    await expect(searchInput).toHaveValue("");
    await expect(page.getByTestId("room-card-2101")).toBeVisible();
  });

  test("Combining category, block and floor filters returns matching rooms", async ({
    page,
  }) => {
    await page.goto("/search");

    await page.getByTestId("chip-category-laboratory").click();
    await page.getByTestId("chip-block-1").click();
    await page.getByTestId("chip-floor-1").click();

    await expect(page).toHaveURL(/category=laboratory/);
    await expect(page).toHaveURL(/block=1/);
    await expect(page).toHaveURL(/floor=1/);

    await expect(page.getByTestId("room-card-1103")).toBeVisible();
    await expect(page.getByTestId("room-card-1104")).toBeVisible();
    await expect(page.getByTestId("room-card-1105")).toBeVisible();

    await expect(page.getByTestId("room-card-2001")).toHaveCount(0);
  });

  test("Clear all filters resets the search page", async ({ page }) => {
    await page.goto("/search?category=laboratory&block=1&floor=1");

    await expect(page.getByTestId("clear-all-filters-button")).toBeVisible();

    await page.getByTestId("clear-all-filters-button").click();

    await expect(page).toHaveURL(/\/search$/);

    await expect(page.getByTestId("chip-category-all")).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    await expect(page.getByTestId("chip-block-all")).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    await expect(page.getByTestId("chip-floor-all")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
    test("Admin session is unauthenticated by default", async ({ request }) => {
    const response = await request.get("/api/admin/session");

    expect(response.ok()).toBeTruthy();

    const data = await response.json();

    expect(data.authenticated).toBe(false);
  });

  test("Incorrect admin PIN is rejected", async ({ request }) => {
    const response = await request.post("/api/admin/login", {
      data: { pin: "incorrect-test-pin" },
    });

    expect(response.status()).toBe(401);
  });

  test("Room creation without authentication is rejected", async ({
    request,
  }) => {
    const response = await request.post("/api/rooms", {
      data: {
        room_number: "TEST999",
        name: "Security Test",
        category: "classroom",
        block: 1,
        floor: 1,
      },
    });

    expect(response.status()).toBe(401);
  });

  test("Room update without authentication is rejected", async ({
    request,
  }) => {
    const response = await request.put("/api/rooms/invalid-test-id", {
      data: { name: "Unauthorized Update" },
    });

    expect(response.status()).toBe(401);
  });

  test("Room deletion without authentication is rejected", async ({
    request,
  }) => {
    const response = await request.delete("/api/rooms/invalid-test-id");

    expect(response.status()).toBe(401);
  });
});