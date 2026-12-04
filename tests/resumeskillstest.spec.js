import { test, expect } from "@playwright/test";
import { waitForDebugger } from "node:inspector";


test("Resume Skill Set Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/nlogin/login");

    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");

    await page.locator("//input[@id='passwordField']").fill("TushN@1999");

    await page.locator("//button[normalize-space()='Login']").click();

    await page.waitForLoadState("load");


    await page.locator("//a[normalize-space()='View profile']").click();

    await page.locator("//div[@class='widgetHead typ-16Bold']//span[@class='edit icon'][normalize-space()='editOneTheme']").click()

    await expect(page.locator(".chipsContainer .tagTxt").first()).toBeVisible();

    const skillTags = page.locator(".chipsContainer .tagTxt");

    const count = await skillTags.count();

    for (let i = 0; i < count; i++) {
        console.log(await skillTags.nth(i).textContent());
    }

    const skills = await skillTags.allTextContents();

    console.log(skills);

    await page.locator("//button[@id='saveKeySkills']").click();

    const closeButton = page.locator(
        ".profileUpdatedProLayer .crossLayer .icon"
    );

    try {
        await closeButton.waitFor({ state: "visible", timeout: 3000 });
        await closeButton.click();
    } catch {
        console.log("Profile updated popup did not appear.");
    }


})


