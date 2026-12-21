// Support menu, feature video and document upload with an approved test configuration (mock only), and their honest empty states.
const { ok, open, seed, finish } = require('./lib.js');
(async () => {
  const { browser, page: p, errors } = await open();
  await seed(p, 7); await p.waitForTimeout(300);
  ok(/Feature video coming soon/i.test(await p.locator('.page').innerText()) && await p.locator('.page video').count() === 0, 'video: clean placeholder until the official video is supplied, nothing autoplays');
  await p.click('.ftr .btn.text:last-child'); await p.waitForTimeout(300);
  const menu = await p.locator('.sheet, .drawer, [role=dialog]').first().innerText(); ok(/not available yet/i.test(menu), 'support: options say "Not available yet" while no contact is configured, no invented numbers');
  ok(!/\+?\d[\d\s-]{9,}/.test(menu), 'support menu shows no phone number'); await p.keyboard.press('Escape');
  await seed(p, 8, { act: 3 }); await p.waitForTimeout(300); ok(/later|provide/i.test(await p.locator('.page').innerText()), 'documents: "provide later" while upload is not configured');
  // with a test configuration the player and upload appear
  await p.evaluate(() => { AIQR.config.video = { src: 'media/demo.mp4', poster: '', captions: '', captionsLang: 'en', embed: '' }; });
  await seed(p, 7); await p.waitForTimeout(400); ok(await p.locator('.page video').count() === 1 && await p.locator('.page video[autoplay]').count() === 0, 'video: configured source gets a player, no autoplay');
  await finish(browser, errors.filter((e) => !/media|Failed to load|Error Code|decode/i.test(e)));
})();
