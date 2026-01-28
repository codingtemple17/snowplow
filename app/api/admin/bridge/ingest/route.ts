import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CraigslistSimulator } from '@/lib/scrapers/craigslist-simulator';
import { parseLead, LeadType } from '@/lib/scrapers/parser';

export async function POST() {
    try {
        const scraper = new CraigslistSimulator();
        const posts = await scraper.fetchPosts();

        const results = [];

        for (const post of posts) {
            // Check if exists
            const existing = await prisma.externalLead.findFirst({
                where: { externalId: post.externalId }
            });

            if (existing) continue;

            // Parse and save
            const parsed = parseLead(post);

            const saved = await prisma.externalLead.create({
                data: {
                    source: post.source,
                    externalId: post.externalId,
                    url: post.url,
                    title: post.title,
                    body: post.body,
                    type: parsed.type as "CUSTOMER" | "PROVIDER" | "UNKNOWN",
                    confidence: parsed.confidence,
                    hasVehicle: parsed.hasVehicle,
                    extractedLocation: parsed.extractedLocation,
                    extractedDate: parsed.extractedDate,
                    status: 'NEW'
                }
            });

            results.push(saved);
        }

        return NextResponse.json({
            success: true,
            count: results.length,
            leades: results
        });

    } catch (error) {
        console.error('Ingestion error:', error);
        return NextResponse.json({ success: false, error: 'Ingestion failed' }, { status: 500 });
    }
}
