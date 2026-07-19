const { test, expect } = require('@playwright/test');

test.beforeEach("login test", async ({ page }) => {

    await page.goto("https://www.naukri.com/");

    await page.locator("//a[@id='login_Layer']").click();

    await page.locator("//input[@placeholder='Enter your active Email ID / Username']").fill("tusharpotdar99@gmail.com");

    await page.locator("//input[@placeholder='Enter your password']").fill("TushN@1999");

    await page.locator("//button[normalize-space()='Login']").click();

    const userName = await page.locator("//div[@class='info__heading']").textContent();

    await expect(userName).toContain("Tushar Potdar");
})

