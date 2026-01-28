import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseLead } from '@/lib/scrapers/parser';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, description, location, contact, source = 'Web User' } = body;

        if (!title || !description) {
            return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
        }

        // Construct a pseudo-post object to reuse the parser logic
        const mockPost = {
            source,
            externalId: `manual-${Date.now()}`,
            url: '#',
            title,
            body: description + (contact ? ` Contact: ${contact}` : ''),
            date: new Date().toISOString(),
            location: location
        };

        // Use the existing parser to determine type/confidence
        const parsed = parseLead(mockPost);

        // Create the lead
        const lead = await prisma.externalLead.create({
            data: {
                source,
                externalId: mockPost.externalId,
                url: mockPost.url,
                title: mockPost.title,
                body: mockPost.body,
                type: parsed.type as any, // parser returns string enum, prisma expects db enum
                confidence: parsed.confidence,
                hasVehicle: parsed.hasVehicle,
                extractedLocation: location || parsed.extractedLocation,
                extractedDate: parsed.extractedDate,
                status: 'NEW'
            }
        });

        return NextResponse.json({ success: true, lead });
    } catch (error) {
        console.error('Manual create error:', error);
        return NextResponse.json({ success: false, error: 'Failed to create lead' }, { status: 500 });
    }
}
