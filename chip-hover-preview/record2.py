import asyncio, os
from playwright.async_api import async_playwright
OUT = os.path.expanduser('~/workspace/softbazaar/chip-hover-preview')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':980,'height':600}, record_video_dir=OUT+'/raw2', record_video_size={'width':980,'height':600})
        page = await ctx.new_page()
        await page.goto('file://'+OUT+'/demo2.html')
        await page.wait_for_timeout(1200)
        rows = await page.query_selector_all('.row')
        for row in rows[:3]:
            chips = await row.query_selector_all('.chip.hov')
            for chip in chips[:3]:
                box = await chip.bounding_box()
                await page.mouse.move(box['x']+box['width']/2, box['y']+box['height']/2, steps=18)
                await page.wait_for_timeout(2600)
            await page.mouse.move(490, 585, steps=10)
            await page.wait_for_timeout(500)
        await page.mouse.move(490, 560, steps=10)
        await page.wait_for_timeout(2600)
        await ctx.close(); await b.close()
asyncio.run(main())
print('done')
