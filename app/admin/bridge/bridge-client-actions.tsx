'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function BridgeClientActions({ leadId, type }: { leadId?: string, type?: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleImport = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/bridge/ingest', { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                alert(`Imported ${data.count} leads successfully!`);
                router.refresh();
            } else {
                alert('Import failed');
            }
        } catch (e) {
            console.error(e);
            alert('Error during import');
        } finally {
            setLoading(false);
        }
    };

    const handleMatch = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/bridge/match', {
                method: 'POST',
                body: JSON.stringify({ leadId }),
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();

            if (data.success) {
                alert('Successfully matched and bridged!');
                router.refresh();
            } else {
                alert('Match failed: ' + data.error);
            }
        } catch (e) {
            console.error(e);
            alert('Error during matching');
        } finally {
            setLoading(false);
        }
    };

    if (leadId) {
        // Render Match Button for a specific lead
        const isCustomer = type === 'CUSTOMER';
        return (
            <button
                onClick={handleMatch}
                disabled={loading}
                className={`w-full py-2 px-4 rounded-lg font-medium text-white transition-colors ${isCustomer ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} disabled:opacity-50`}
            >
                {loading ? 'Processing...' : (isCustomer ? 'Bridging to Booking →' : 'Onboard Provider →')}
            </button>
        );
    }

    // Render Global Actions
    return (
        <div className="flex gap-3">
            <AddLeadModal />
            <button
                onClick={handleImport}
                disabled={loading}
                className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
                {loading ? 'Simulating Import...' : 'Simulate Import'}
            </button>
        </div>
    );
}

function AddLeadModal() {
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const [formData, setFormData] = useState({ title: '', location: '', description: '', contact: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await fetch('/api/leads/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, source: 'Admin Manual' })
            });
            setIsOpen(false);
            setFormData({ title: '', location: '', description: '', contact: '' });
            router.refresh();
        } catch (e) {
            alert('Failed to add lead');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
                + Add Lead
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-bold mb-4">Add Manual Lead</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Title (e.g. Need Plowing)"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Location (e.g. St. Paul)"
                                value={formData.location}
                                onChange={e => setFormData({ ...formData, location: e.target.value })}
                                required
                            />
                            <textarea
                                className="w-full border p-2 rounded"
                                placeholder="Description..."
                                rows={3}
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                required
                            />
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Contact info (optional)"
                                value={formData.contact}
                                onChange={e => setFormData({ ...formData, contact: e.target.value })}
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? 'Adding...' : 'Add Lead'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
