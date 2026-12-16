import { chromium } from 'playwright';
import { readFileSync } from 'fs';
import { execSync } from 'child_process';

const port = 8081;
const shots = JSON.parse(readFileSync('shots.json', 'utf8'));

async function captureShots() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 960, height: 540 },
    deviceScaleFactor: 1
  });
  
  console.log('Creating screenshots directory...');
  execSync('mkdir -p screenshots');
  
  for (const shot of shots) {
    const url = `http://127.0.0.1:${port}/${shot.query}`;
    console.log(`Capturing ${shot.name} from ${url}`);
    
    const page = await context.newPage();
    
    // Capture console messages
    page.on('console', msg => {
      console.log(`[${shot.name}] Console:`, msg.text());
    });
    
    try {
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      
      const screenshotPath = `screenshots/${shot.name}`;
      await page.screenshot({ 
        path: screenshotPath, 
        type: 'jpeg', 
        quality: 90 
      });
      
      const stats = execSync(`stat -c%s "${screenshotPath}"`, { encoding: 'utf8' });
      console.log(`${shot.name}: ${stats.trim()} bytes`);
      
    } catch (error) {
      console.error(`Failed to capture ${shot.name}:`, error.message);
    }
    
    await page.close();
  }
  
  await browser.close();
}

captureShots();
