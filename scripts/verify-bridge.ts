import { prisma } from '../lib/prisma';
import { CraigslistSimulator } from '../lib/scrapers/craigslist-simulator';
import { parseLead } from '../lib/scrapers/parser';

async function main() {
    console.log('🚀 Starting Bridge Verification...');

    // 1. Ingestion
    console.log('\n--- 1. Testing Ingestion ---');
    const scraper = new CraigslistSimulator();
    const posts = await scraper.fetchPosts();
    console.log(`Fetched ${posts.length} posts from simulator`);

    for (const post of posts) {
        const parsed = parseLead(post);
        // Only save if unique
        const existing = await prisma.externalLead.findFirst({ where: { externalId: post.externalId } });
        if (!existing) {
            await prisma.externalLead.create({
                data: {
                    source: post.source,
                    externalId: post.externalId,
                    url: post.url,
                    title: post.title,
                    body: post.body,
                    type: parsed.type as any,
                    confidence: parsed.confidence,
                    hasVehicle: parsed.hasVehicle,
                    extractedLocation: parsed.extractedLocation,
                    extractedDate: parsed.extractedDate,
                    status: 'NEW'
                }
            });
        }
    }

    const count = await prisma.externalLead.count();
    console.log(`Database now has ${count} leads.`);

    // 2. Matching
    console.log('\n--- 2. Testing Matching (Customer) ---');
    const customerLead = await prisma.externalLead.findFirst({
        where: { type: 'CUSTOMER', status: 'NEW' }
    });

    if (customerLead) {
        console.log(`Matching Lead: ${customerLead.title} (ID: ${customerLead.id})`);

        // Ensure provider (copying logic from API)
        let defaultProvider = await prisma.user.findFirst({
            where: { email: 'system-provider@snowclear.com' }
        });

        if (!defaultProvider) {
            defaultProvider = await prisma.user.create({
                data: {
                    email: 'system-provider@snowclear.com',
                    firstName: 'System',
                    lastName: 'Provider',
                    role: 'PROVIDER',
                    providerProfile: { create: { baseHourlyRate: 50, minimumCharge: 50, businessName: 'SnowClear' } }
                }
            });
        }

        // Create User & Booking
        const email = `lead-${customerLead.externalId}@example.com`;
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email,
                    firstName: 'Imported', lastName: 'Lead',
                    role: 'CUSTOMER'
                }
            });
        }

        const booking = await prisma.booking.create({
            data: {
                customer: { connect: { id: user.id } },
                provider: { connect: { userId: defaultProvider.id } },
                address: {
                    create: {
                        user: { connect: { id: user.id } },
                        streetAddress: customerLead.extractedLocation || 'Unknown',
                        city: {
                            connectOrCreate: {
                                where: { name_stateCode: { name: 'Minneapolis', stateCode: 'MN' } },
                                create: { name: 'Minneapolis', state: 'Minnesota', stateCode: 'MN', timezone: 'US/Central', latitude: 0, longitude: 0 }
                            }
                        },
                        zipCode: '00000', latitude: 0, longitude: 0, propertyType: 'RESIDENTIAL_HOUSE'
                    }
                },
                serviceType: 'DRIVEWAY',
                scheduledDate: new Date(),
                scheduledTimeStart: '09:00',
                basePrice: 5000, subtotal: 5000, platformFee: 0, providerPayout: 5000, customerTotal: 5000,
                status: 'PENDING'
            }
        });

        console.log(`✅ Booking Created! ID: ${booking.id}`);

        await prisma.externalLead.update({
            where: { id: customerLead.id },
            data: { status: 'MATCHED' }
        });
    } else {
        console.log('No new customer leads to match.');
    }

    console.log('\n--- Verification Complete ---');
}

main()
    .catch(e => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
