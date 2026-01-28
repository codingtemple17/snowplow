import { ScrapedPost } from './types';

export enum LeadType {
    CUSTOMER = 'CUSTOMER',
    PROVIDER = 'PROVIDER',
    UNKNOWN = 'UNKNOWN',
}

export interface ParsedLead {
    type: LeadType;
    confidence: number;
    extractedLocation?: string;
    extractedDate?: string;
    hasVehicle: boolean;
}

export function parseLead(post: ScrapedPost): ParsedLead {
    const text = (post.title + ' ' + post.body).toLowerCase();

    let type = LeadType.UNKNOWN;
    let confidence = 0;
    let hasVehicle = false;

    // Keyword scoring
    const customerKeywords = ['need', 'hiring', 'looking for', 'driveway', 'snowed in', 'plow my', 'shovel my'];
    const providerKeywords = ['offering', 'service', 'removal', 'plowing', 'shoveling', 'i have', 'truck', 'bobcat', 'blower'];

    let customerScore = 0;
    let providerScore = 0;

    customerKeywords.forEach(k => { if (text.includes(k)) customerScore++; });
    providerKeywords.forEach(k => { if (text.includes(k)) providerScore++; });

    // Specific markers
    if (text.includes('i need')) customerScore += 3;
    if (text.includes('offering snow')) providerScore += 5;
    if (text.includes('have plow')) {
        providerScore += 5;
        hasVehicle = true;
    }
    if (text.includes('have truck')) {
        providerScore += 3;
        hasVehicle = true;
    }

    // Decision
    if (customerScore > providerScore && customerScore > 1) {
        type = LeadType.CUSTOMER;
        confidence = Math.min(0.5 + (customerScore * 0.1), 0.95);
    } else if (providerScore >= customerScore && providerScore > 1) {
        type = LeadType.PROVIDER;
        confidence = Math.min(0.5 + (providerScore * 0.1), 0.95);
    }

    return {
        type,
        confidence,
        hasVehicle,
        extractedLocation: post.location,
        extractedDate: post.date
    };
}
