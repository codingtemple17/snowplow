import { prisma } from '@/lib/prisma';
import BridgeClientActions from './bridge-client-actions';

export default async function LeadBridgePage() {
    const leads = await prisma.externalLead.findMany({
        orderBy: [{ extractedLocation: 'asc' }, { createdAt: 'desc' }]
    });

    // Grouping helper
    const groupByLocation = (leads: any[]) => {
        const groups: Record<string, any[]> = {};
        leads.forEach(lead => {
            const loc = lead.extractedLocation || 'Unknown Location';
            if (!groups[loc]) groups[loc] = [];
            groups[loc].push(lead);
        });
        return groups;
    };

    const consumerLeads = leads.filter(l => l.type === 'CUSTOMER');
    const providerLeads = leads.filter(l => l.type === 'PROVIDER');

    const consumerGroups = groupByLocation(consumerLeads);
    const providerGroups = groupByLocation(providerLeads);

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600">
                            External Lead Bridge
                        </h1>
                        <p className="text-gray-500 mt-1 text-lg">
                            Connect Craigslist requests to the SnowClear network.
                        </p>
                    </div>
                    <BridgeClientActions />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Customer Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">Customers Needed</h2>
                            <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                {consumerLeads.length}
                            </span>
                        </div>

                        {Object.entries(consumerGroups).map(([location, groupLeads]) => (
                            <LocationGroup key={location} location={location} leads={groupLeads} type="CUSTOMER" />
                        ))}
                        {consumerLeads.length === 0 && <EmptyState />}
                    </div>

                    {/* Provider Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">Available Providers</h2>
                            <span className="bg-emerald-100 text-emerald-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                {providerLeads.length}
                            </span>
                        </div>

                        {Object.entries(providerGroups).map(([location, groupLeads]) => (
                            <LocationGroup key={location} location={location} leads={groupLeads} type="PROVIDER" />
                        ))}
                        {providerLeads.length === 0 && <EmptyState />}
                    </div>
                </div>
            </div>
        </div>
    );
}

function LocationGroup({ location, leads, type }: { location: string; leads: any[], type: 'CUSTOMER' | 'PROVIDER' }) {
    const isCustomer = type === 'CUSTOMER';
    const headerColor = isCustomer ? 'text-blue-700' : 'text-emerald-700';
    const bgHeader = isCustomer ? 'bg-blue-50' : 'bg-emerald-50';

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className={`${bgHeader} px-6 py-3 border-b border-gray-100 flex justify-between items-center`}>
                <h3 className={`font-semibold ${headerColor} flex items-center gap-2`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" opacity="0.7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {location}
                </h3>
                <span className="text-xs text-gray-500 font-medium bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
                    {leads.length} leads
                </span>
            </div>
            <div className="divide-y divide-gray-50">
                {leads.map(lead => (
                    <LeadCard key={lead.id} lead={lead} brandColor={isCustomer ? 'blue' : 'emerald'} />
                ))}
            </div>
        </div>
    )
}

function LeadCard({ lead, brandColor }: { lead: any, brandColor: string }) {
    const isMatched = lead.status === 'MATCHED';

    return (
        <div className={`p-6 transition-all hover:bg-gray-50 group relative ${isMatched ? 'opacity-60 bg-gray-50 grayscale-[0.5]' : ''}`}>
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 border border-gray-200">
                        {lead.source}
                    </span>
                    {isMatched && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                            Matched
                        </span>
                    )}
                </div>
                <span className={`text-sm font-bold bg-${brandColor}-50 text-${brandColor}-700 px-2 py-1 rounded`}>
                    {(lead.confidence * 100).toFixed(0)}% Match
                </span>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                <a href={lead.url} target="_blank" className="hover:underline decoration-2 underline-offset-2">
                    {lead.title}
                </a>
            </h3>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">{lead.body}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
                {lead.hasVehicle && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Truck/Plow
                    </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {new Date(lead.createdAt).toLocaleDateString()}
                </span>
            </div>

            {!isMatched && (
                <div className="pt-2">
                    <BridgeClientActions leadId={lead.id} type={lead.type} />
                </div>
            )}
        </div>
    )
}

function EmptyState() {
    return (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-400 italic">No leads found in this category.</p>
            <p className="text-sm text-gray-400">Click "Simulate Import" to fetch new data.</p>
        </div>
    )
}
