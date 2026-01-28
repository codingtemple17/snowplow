export interface ScrapedPost {
    source: string;
    externalId: string;
    url: string;
    title: string;
    body: string;
    date: string;
    location?: string;
}

export interface Scraper {
    name: string;
    fetchPosts(): Promise<ScrapedPost[]>;
}
