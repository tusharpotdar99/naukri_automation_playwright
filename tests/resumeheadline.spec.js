import { test, expect } from "@playwright/test";


test("Resume Headline Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/");

    await page.locator("//a[@id='login_Layer']").click();

    await page.locator("//input[@placeholder='Enter your active Email ID / Username']").fill("tusharpotdar99@gmail.com");

    await page.locator("//input[@placeholder='Enter your password']").fill("TushN@1999");

    await page.locator("//button[normalize-space()='Login']").click();

    await page.waitForLoadState("load");


    await page.locator("//a[normalize-space()='View profile']").click();

    // await page.getByRole("link", { name: "View profile" }).click();

    await expect(page.locator(".widgetHead"))
        .toBeVisible({ timeout: 10000 });

    await page.locator(".widgetHead")
        .filter({ hasText: "Resume headline" })
        .locator(".edit.icon")
        .click();

    const resumeHeadline = await page.locator("//textarea[@id='resumeHeadlineTxt']").inputValue();

    await page.locator("//button[normalize-space()='Save']").click();

    // await page.pause();

    const closeButton = page.locator(
        ".profileUpdatedProLayer .crossLayer .icon"
    );

    try {
        await closeButton.waitFor({ state: "visible", timeout: 3000 });
        await closeButton.click();
    } catch {
        console.log("Profile updated popup did not appear.");
    }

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

    console.log(resumeHeadline);

    // await page.locator("//div[@class='profileSummary']//div[@class='card']//div//span[@class='edit icon'][normalize-space()='editOneTheme']").click();

    await expect(page.locator(".card"))
        .toBeVisible({ timeout: 10000 });

    await page.locator('.card')
        .filter({ hasText: 'Profile summary' })
        .locator('.edit icon')
        .click();

    const profileSummary = await page.locator("//textarea[@id='profileSummaryTxt']").inputValue();

    console.log(profileSummary);

    await page.locator("//button[normalize-space()='Save']").click()


})


