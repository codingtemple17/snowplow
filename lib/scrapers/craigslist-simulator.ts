import { Scraper, ScrapedPost } from './types';

export class CraigslistSimulator implements Scraper {
    name = 'craigslist-sim';

    async fetchPosts(): Promise<ScrapedPost[]> {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const cities = ['Minneapolis', 'St. Paul', 'Duluth', 'Rochester'];
        const now = new Date();

        return [
            {
                source: 'craigslist',
                externalId: `cl-${Date.now()}-1`,
                url: 'https://minneapolis.craigslist.org/hnn/lbs/d/minneapolis-snow-removal-services/1234567890.html',
                title: 'Professional Snow Plowing & Removal - 24/7 Service',
                body: 'We are offering residential and commercial snow removal services. I have a truck with a plow and a bobcat for larger lots. Experienced and insured. Call/text for a free quote.',
                date: now.toISOString(),
                location: 'Minneapolis'
            },
            {
                source: 'craigslist',
                externalId: `cl-${Date.now()}-2`,
                url: 'https://minneapolis.craigslist.org/ram/hss/d/st-paul-need-driveway-plowed-asap/0987654321.html',
                title: 'Need driveway plowed ASAP',
                body: 'I need someone to plow my driveway tomorrow morning. It is about 50ft long. I am willing to pay cash. Please contact me if you can help.',
                date: now.toISOString(),
                location: 'St. Paul'
            },
            {
                source: 'craigslist',
                externalId: `cl-${Date.now()}-3`,
                url: 'https://duluth.craigslist.org/lbs/d/duluth-willing-to-shovel/1122334455.html',
                title: 'Willing to shovel sidewalks and walkways',
                body: 'Local student looking to make some extra money. I have my own shovel and can do sidewalks, walkways, and small driveways. Reliable and hard working.',
                date: now.toISOString(),
                location: 'Duluth'
            },
            {
                source: 'craigslist',
                externalId: `cl-${Date.now()}-4`,
                url: 'https://rochester.craigslist.org/hss/d/rochester-senior-needs-snow-help/5566778899.html',
                title: 'Senior needs snow help',
                body: 'Elderly couple needs help clearing snow from front steps and sidewalk. Cannot do it ourselves anymore. Paying $40 per visit.',
                date: now.toISOString(),
                location: 'Rochester'
            },
            {
                source: 'craigslist',
                externalId: `cl-${Date.now()}-5`,
                url: 'https://minneapolis.craigslist.org/hnn/lbs/d/minneapolis-truck-plow-salter/9988776655.html',
                title: 'Truck with Plow and Salter Available',
                body: 'Owner operator looking for route or per-time jobs. 2024 Ford F350 with Western plow. Licensed and insured.',
                date: now.toISOString(),
                location: 'Minneapolis'
            }
        ];
    }
}
