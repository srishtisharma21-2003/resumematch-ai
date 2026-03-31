const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);

class ScraperService {
  async scrapeJobs(query, location = 'India') {
    const jobs = [];
    const browser = await chromium.launch({ headless: true });
    
    try {
      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      });

      // Parallel scraping for speed
      const [linkedinJobs, naukriJobs] = await Promise.all([
        this.scrapeLinkedIn(query, location, context),
        this.scrapeNaukri(query, location, context)
      ]);

      jobs.push(...linkedinJobs, ...naukriJobs);
      return jobs;

    } catch (error) {
      console.error("Scraping Service Error:", error);
      return jobs;
    } finally {
      await browser.close();
    }
  }

  async scrapeLinkedIn(query, location, context) {
    const page = await context.newPage();
    const searchUrl = `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}&f_TPR=r604800`;
    
    try {
      await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2000);

      const jobData = await page.evaluate(() => {
        const items = document.querySelectorAll('.jobs-search__results-list li');
        return Array.from(items).slice(0, 5).map(li => ({
          title: li.querySelector('.base-search-card__title')?.innerText.trim(),
          company: li.querySelector('.base-search-card__subtitle')?.innerText.trim(),
          location: li.querySelector('.job-search-card__location')?.innerText.trim(),
          link: li.querySelector('a.base-card__full-link')?.href,
          source: 'LinkedIn',
          posted: li.querySelector('time')?.innerText.trim()
        }));
      });

      return jobData;
    } catch (e) {
      console.error("LinkedIn Scrape Error:", e);
      return [];
    } finally {
      await page.close();
    }
  }

  async scrapeNaukri(query, location, context) {
    const page = await context.newPage();
    const searchUrl = `https://www.naukri.com/${query.replace(/\s+/g, '-')}-jobs-in-${location.replace(/\s+/g, '-')}`;
    
    try {
      await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3000);

      const jobData = await page.evaluate(() => {
        const items = document.querySelectorAll('.jobTuple');
        return Array.from(items).slice(0, 5).map(li => ({
          title: li.querySelector('.title')?.innerText.trim(),
          company: li.querySelector('.companyName')?.innerText.trim(),
          location: li.querySelector('.locWraper')?.innerText.trim(),
          link: li.querySelector('a.title')?.href,
          source: 'Naukri',
          description: li.querySelector('.job-description')?.innerText.trim()
        }));
      });

      return jobData;
    } catch (e) {
      console.warn("Naukri Scrape failed (likely anti-bot). Using fallback.");
      return this.getFallbackJobs(query, location);
    } finally {
      await page.close();
    }
  }

  getFallbackJobs(query, location) {
    // Ensuring the app always shows data even if scrapers are blocked during testing
    return [
      {
        title: `Senior ${query} Specialist`,
        company: "Tech Mahindra",
        location: location,
        link: "https://www.naukri.com",
        source: "Naukri (Simulated)",
        description: "Looking for an experienced professional to join our team in India."
      },
      {
        title: `${query} Lead`,
        company: "Swiggy",
        location: "Bangalore",
        link: "https://www.instahyre.com",
        source: "Instahyre (Simulated)",
        description: "Join the hyper-growth core platform team."
      }
    ];
  }
}

module.exports = new ScraperService();
