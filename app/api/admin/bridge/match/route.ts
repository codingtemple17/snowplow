import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const { leadId } = await request.json();

        const lead = await prisma.externalLead.findUnique({
            where: { id: leadId }
        });

        if (!lead) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
        if (lead.status === 'MATCHED') return NextResponse.json({ error: 'Already matched' }, { status: 400 });

        let result;

        // Create a dummy user for this lead
        const email = `lead-${lead.externalId}@example.com`; // Pseudo-email

        // Upsert user
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    email,
                    firstName: 'Imported',
                    lastName: 'Lead',
                    role: lead.type === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER'
                }
            });
        }

        if (lead.type === 'CUSTOMER') {
            // Ensure a provider exists (for demo purposes)
            let defaultProvider = await prisma.user.findFirst({
                where: { email: 'system-provider@snowclear.com' },
                include: { providerProfile: true }
            });

            if (!defaultProvider) {
                defaultProvider = await prisma.user.create({
                    data: {
                        email: 'system-provider@snowclear.com',
                        firstName: 'System',
                        lastName: 'Provider',
                        role: 'PROVIDER',
                        providerProfile: {
                            create: {
                                baseHourlyRate: 50,
                                minimumCharge: 50,
                                businessName: 'SnowClear Network',
                                serviceCities: {
                                    create: {
                                        city: {
                                            connectOrCreate: {
                                                where: { name_stateCode: { name: 'Minneapolis', stateCode: 'MN' } },
                                                create: { name: 'Minneapolis', state: 'Minnesota', stateCode: 'MN', timezone: 'America/Chicago', latitude: 44.97, longitude: -93.26 }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    include: { providerProfile: true }
                });
            }

            const providerProfileId = defaultProvider.providerProfile!.id;

            // Create Booking
            result = await prisma.booking.create({
                data: {
                    customer: { connect: { id: user.id } },
                    provider: { connect: { id: providerProfileId } },
                    // Ideally we need an address. For demo, we'll create a dummy address
                    address: {
                        create: {
                            user: { connect: { id: user.id } },
                            streetAddress: lead.extractedLocation || 'Unknown Location',
                            city: {
                                connectOrCreate: {
                                    where: { name_stateCode: { name: 'Minneapolis', stateCode: 'MN' } },
                                    create: { name: 'Minneapolis', state: 'Minnesota', stateCode: 'MN', timezone: 'America/Chicago', latitude: 44.97, longitude: -93.26 }
                                }
                            },
                            zipCode: '55401',
                            latitude: 44.97,
                            longitude: -93.26,
                            propertyType: 'RESIDENTIAL_HOUSE'
                        }
                    },
                    serviceType: 'DRIVEWAY',
                    scheduledDate: new Date(),
                    scheduledTimeStart: '09:00',
                    basePrice: 5000,
                    subtotal: 5000,
                    platformFee: 1500,
                    providerPayout: 3500,
                    customerTotal: 5000,
                    status: 'PENDING',
                    customerNotes: lead.body // Copy original text
                }
            });
        } else if (lead.type === 'PROVIDER') {
            // Create Provider Profile
            // Check if profile exists
            const existingProfile = await prisma.providerProfile.findUnique({ where: { userId: user.id } });

            if (!existingProfile) {
                result = await prisma.providerProfile.create({
                    data: {
                        userId: user.id,
                        baseHourlyRate: 75.0,
                        minimumCharge: 50.0,
                        bio: lead.body,
                        equipmentTypes: lead.hasVehicle ? 'PLOW_TRUCK' : 'SHOVEL',
                        businessName: lead.title
                    }
                });
            } else {
                result = existingProfile;
            }
        }

        // Update status
        await prisma.externalLead.update({
            where: { id: leadId },
            data: { status: 'MATCHED' }
        });

        return NextResponse.json({ success: true, result });

    } catch (error) {
        console.error('Match error:', error);
        return NextResponse.json({ success: false, error: 'Match failed' }, { status: 500 });
    }
}
