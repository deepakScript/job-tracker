/**
 * Advanced Job Extractor
 * Extracts job information using Schema.org JSON-LD, platform-specific selectors,
 * OpenGraph meta tags, and semantic DOM heuristics.
 */

export function extractJobFromDOM() {
    function cleanText(text) {
        if (!text) return '';
        return text
            .replace(/\s+/g, ' ')
            .replace(/[\r\n\t]/g, ' ')
            .trim();
    }

    function parseTitleAndCompany(rawTitle, currentJob) {
        let title = '';
        let company = '';

        const parts = rawTitle.split(/[-|•|:–—]/).map(p => cleanText(p)).filter(Boolean);

        if (parts.length >= 2) {
            title = parts[0];
            company = parts[1];
            
            // Exclude generic job site brands
            const genericBrands = ['linkedin', 'indeed', 'glassdoor', 'ziprecruiter', 'greenhouse', 'lever', 'job', 'careers', 'apply'];
            if (genericBrands.some(brand => company.toLowerCase().includes(brand))) {
                company = currentJob.company || '';
            }
        } else if (parts.length === 1) {
            title = parts[0];
        }

        return { title, company };
    }

    const job = {
        company: '',
        position: '',
        location: '',
        salary: '',
        description: '',
        jobUrl: window.location.href,
        tags: []
    };

    const hostname = window.location.hostname.toLowerCase();

    // 1. Try to extract from Schema.org JSON-LD (JobPosting)
    try {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const script of scripts) {
            try {
                const data = JSON.parse(script.textContent.trim());
                const items = Array.isArray(data) ? data : (data['@graph'] || [data]);
                
                for (const item of items) {
                    if (item && (item['@type'] === 'JobPosting' || item.type === 'JobPosting')) {
                        if (item.title && !job.position) {
                            job.position = cleanText(item.title);
                        }
                        if (item.hiringOrganization && item.hiringOrganization.name && !job.company) {
                            job.company = cleanText(item.hiringOrganization.name);
                        }
                        if (item.jobLocation && !job.location) {
                            const addr = item.jobLocation.address;
                            if (typeof addr === 'string') {
                                job.location = cleanText(addr);
                            } else if (addr && typeof addr === 'object') {
                                const parts = [
                                    addr.addressLocality,
                                    addr.addressRegion,
                                    addr.addressCountry
                                ].filter(Boolean);
                                if (parts.length) job.location = parts.join(', ');
                            }
                        }
                        if (item.jobLocationType === 'TELECOMMUTE') {
                            if (!job.location) job.location = 'Remote';
                            else if (!job.location.toLowerCase().includes('remote')) job.location += ' (Remote)';
                        }
                        if (item.baseSalary && !job.salary) {
                            const val = item.baseSalary.value;
                            const curr = item.baseSalary.currency || '$';
                            if (typeof val === 'number' || typeof val === 'string') {
                                job.salary = `${curr} ${val}`;
                            } else if (val && (val.minValue || val.maxValue)) {
                                const min = val.minValue ? `${curr}${val.minValue}` : '';
                                const max = val.maxValue ? `${curr}${val.maxValue}` : '';
                                const unit = val.unitText ? ` / ${val.unitText.toLowerCase()}` : '';
                                job.salary = (min && max ? `${min} - ${max}` : (min || max)) + unit;
                            }
                        }
                        if (item.description && !job.description) {
                            const div = document.createElement('div');
                            div.innerHTML = item.description;
                            const plain = div.textContent || div.innerText || '';
                            job.description = plain.slice(0, 350).trim();
                        }
                        break;
                    }
                }
            } catch (err) {
                // Ignore JSON parse error on malformed ld+json
            }
        }
    } catch (e) {}

    // 2. Platform-specific extractors for high accuracy
    // LinkedIn
    if (hostname.includes('linkedin.com')) {
        const titleEl = document.querySelector(
            '.job-details-jobs-unified-top-card__job-title, h1.t-24, .jobs-unified-top-card__job-title'
        );
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText);

        const companyEl = document.querySelector(
            '.job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name a, .job-details-jobs-unified-top-card__primary-description a'
        );
        if (companyEl && !job.company) job.company = cleanText(companyEl.innerText);

        const locationEl = document.querySelector(
            '.job-details-jobs-unified-top-card__primary-description-container span, .jobs-unified-top-card__bullet'
        );
        if (locationEl && !job.location) job.location = cleanText(locationEl.innerText);

        const insightEls = document.querySelectorAll('.job-details-jobs-unified-top-card__job-insight, .jobs-unified-top-card__job-insight');
        for (const el of insightEls) {
            const txt = el.innerText;
            if (txt.includes('$') || txt.toLowerCase().includes('/yr') || txt.toLowerCase().includes('/hr')) {
                if (!job.salary) job.salary = cleanText(txt.split('·')[0]);
            }
        }
    }

    // Indeed
    if (hostname.includes('indeed.com')) {
        const titleEl = document.querySelector('h1.jobsearch-JobInfoHeader-title, [data-testid="jobsearch-JobInfoHeader-title"]');
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText.replace(/- job post/i, ''));

        const companyEl = document.querySelector('[data-company-name="true"], .jobsearch-JobInfoHeader-companyNameLink, [data-testid="inlineHeader-companyName"]');
        if (companyEl && !job.company) job.company = cleanText(companyEl.innerText);

        const locEl = document.querySelector('[data-testid="inlineHeader-companyLocation"], #jobLocationText, .jobsearch-JobInfoHeader-companyLocation');
        if (locEl && !job.location) job.location = cleanText(locEl.innerText);

        const salEl = document.querySelector('#salaryInfoAndJobType, [data-testid="jobsearch-OtherJobDetailsContainer"]');
        if (salEl && !job.salary) job.salary = cleanText(salEl.innerText);
    }

    // Greenhouse
    if (hostname.includes('greenhouse.io') || hostname.includes('grnh.se') || document.querySelector('#grnhse_app')) {
        const titleEl = document.querySelector('.app-title, h1.app-title, .job-title');
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText);

        const companyEl = document.querySelector('.company-name, .app-header .company');
        if (companyEl && !job.company) job.company = cleanText(companyEl.innerText);

        const locEl = document.querySelector('.location');
        if (locEl && !job.location) job.location = cleanText(locEl.innerText);
    }

    // Lever
    if (hostname.includes('lever.co')) {
        const titleEl = document.querySelector('.posting-headline h2, .main-header h2');
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText);

        const companyEl = document.querySelector('.main-header-logo img, .main-header-logo');
        if (companyEl && !job.company) {
            job.company = companyEl.alt || cleanText(companyEl.innerText);
        }

        const locEl = document.querySelector('.posting-categories .location, .sort-by-time.posting-category.location');
        if (locEl && !job.location) job.location = cleanText(locEl.innerText);
    }

    // Workday
    if (hostname.includes('myworkdayjobs.com') || hostname.includes('workday.com')) {
        const titleEl = document.querySelector('[data-automation-id="jobPostingHeader"], h2[data-automation-id="jobPostingHeader"]');
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText);

        const locEl = document.querySelector('[data-automation-id="locations"], [data-automation-id="location"]');
        if (locEl && !job.location) job.location = cleanText(locEl.innerText);
    }

    // Glassdoor
    if (hostname.includes('glassdoor.com')) {
        const titleEl = document.querySelector('[data-test="job-title"], .job-title');
        if (titleEl && !job.position) job.position = cleanText(titleEl.innerText);

        const compEl = document.querySelector('[data-test="employer-name"], .employer-name');
        if (compEl && !job.company) job.company = cleanText(compEl.innerText);

        const locEl = document.querySelector('[data-test="location"], .location');
        if (locEl && !job.location) job.location = cleanText(locEl.innerText);
    }

    // 3. Fallbacks using OpenGraph, Twitter, and standard Meta tags
    const ogTitle = document.querySelector('meta[property="og:title"]')?.content || '';
    const ogSiteName = document.querySelector('meta[property="og:site_name"]')?.content || '';
    const ogDesc = document.querySelector('meta[property="og:description"]')?.content || '';
    const metaDesc = document.querySelector('meta[name="description"]')?.content || '';

    if (!job.company && ogSiteName && ogSiteName.length < 50) {
        job.company = cleanText(ogSiteName);
    }

    if (!job.position && ogTitle) {
        job.position = parseTitleAndCompany(ogTitle, job).title;
    }

    if (!job.description && (ogDesc || metaDesc)) {
        job.description = (ogDesc || metaDesc).slice(0, 350).trim();
    }

    // 4. Fallback using Heading tags and document.title
    if (!job.position) {
        const h1 = document.querySelector('h1');
        if (h1 && h1.innerText && h1.innerText.length > 2 && h1.innerText.length < 120) {
            job.position = cleanText(h1.innerText);
        }
    }

    if (!job.position || !job.company) {
        const docTitle = document.title || '';
        const parsed = parseTitleAndCompany(docTitle, job);
        if (!job.position && parsed.title) job.position = parsed.title;
        if (!job.company && parsed.company) job.company = parsed.company;
    }

    // 5. Fallback for company name from Domain name (e.g., careers.stripe.com -> Stripe)
    if (!job.company) {
        try {
            const hostParts = hostname.replace('www.', '').split('.');
            let compCandidate = hostParts[0];
            if ((compCandidate === 'jobs' || compCandidate === 'careers' || compCandidate === 'boards') && hostParts.length > 1) {
                compCandidate = hostParts[1];
            }
            if (compCandidate && compCandidate.length > 1 && !['linkedin', 'indeed', 'glassdoor', 'ziprecruiter'].includes(compCandidate)) {
                job.company = compCandidate.charAt(0).toUpperCase() + compCandidate.slice(1);
            }
        } catch (e) {}
    }

    // 6. Automatic tag detection
    const fullText = (job.position + ' ' + (job.location || '') + ' ' + (job.description || '')).toLowerCase();
    const tags = new Set();
    if (fullText.includes('remote') || fullText.includes('work from home') || fullText.includes('telecommute')) {
        tags.add('remote');
    }
    if (fullText.includes('hybrid')) tags.add('hybrid');
    if (fullText.includes('full-time') || fullText.includes('full time')) tags.add('full-time');
    if (fullText.includes('part-time') || fullText.includes('part time')) tags.add('part-time');
    if (fullText.includes('intern') || fullText.includes('internship')) tags.add('internship');
    if (fullText.includes('contract')) tags.add('contract');

    job.tags = Array.from(tags);

    return job;
}
