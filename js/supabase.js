/* =========================================================
   Malonte — Supabase Client & API Layer
   ========================================================= */

// ── Configuration ──────────────────────────────────────────
const SUPABASE_URL = 'https://znnelzzewdctgujifski.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3Obm72ww2OKpWHuOd-g0IQ_gIKvdp2Z';
const PAYMENT_GATEWAY = 'intasend'; // 'intasend' (via Supabase Edge Functions)
const PAYSTACK_PUBLIC_KEY = 'pk_test_64f386c737b3ee26f83738f3b7828e86367282e1';

if (typeof window !== 'undefined') {
    window.PAYMENT_GATEWAY = window.PAYMENT_GATEWAY || PAYMENT_GATEWAY;
    window.PAYSTACK_PUBLIC_KEY = PAYSTACK_PUBLIC_KEY;
    window.CASTING_MODE = true;
}

// ── Client Initialisation ──────────────────────────────────
let supabaseClient = null;
let isSupabaseConnected = false;

try {
    if (
        typeof window !== 'undefined' &&
        window.supabase &&
        SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
        SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY'
    ) {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        isSupabaseConnected = true;
        console.log('[Malonte] Supabase connected');
    } else {
        console.warn('[Malonte] Supabase not configured — running in demo/mock mode');
    }
} catch (err) {
    console.error('[Malonte] Supabase initialisation failed:', err);
}

if (typeof window !== 'undefined') {
    window.supabaseClient = supabaseClient;
    window.isSupabaseConnected = isSupabaseConnected;
}

// ── Fallback Data (Empty during Casting Recruitment) ───────
const MOCK_DATA = {
    competition: {
        id: 'comp-1',
        title: 'Selecting The New Face of Fashion Crown 2026',
        description:
            'Kenya\'s premier search for the next official Face & Brand Ambassador for Fashion Crown 2026. Selected finalists sign an official agreement before public voting opens.',
        start_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'upcoming',
        created_at: new Date().toISOString()
    },

    contestants: [],

    transactions: []
};

function generateMockTransactions() {
    return [];
}

// ── Helper: deep‐clone mock data so mutations don't pollute originals ──
function cloneMock(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// ── Simulated latency for demo mode ────────────────────────
function mockDelay(ms) {
    if (ms === undefined) ms = 300 + Math.random() * 400;
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

// ── API Object ─────────────────────────────────────────────
window.MalonteAPI = {

    // expose connection state
    isConnected: function () { return isSupabaseConnected; },

    // ── Competition Methods ────────────────────────────────
    getActiveCompetition: async function () {
        try {
            if (isSupabaseConnected) {
                const now = new Date().toISOString();
                const { data, error } = await supabaseClient
                    .from('competitions')
                    .select('*')
                    .lte('start_date', now)
                    .gte('end_date', now)
                    .eq('status', 'active')
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .maybeSingle();
                if (error) throw error;
                if (data) return data;

                // During casting/pre-launch, return the latest upcoming competition cleanly
                const upcoming = await supabaseClient
                    .from('competitions')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .maybeSingle();
                if (upcoming.error) throw upcoming.error;
                return upcoming.data || null;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getActiveCompetition fallback:', err.message);
        }
        await mockDelay();
        return cloneMock(MOCK_DATA.competition);
    },

    getCompetition: async function (id) {
        try {
            if (isSupabaseConnected) {
                const { data, error } = await supabaseClient
                    .from('competitions')
                    .select('*')
                    .eq('id', id)
                    .single();
                if (error) throw error;
                return data;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getCompetition fallback:', err.message);
        }
        await mockDelay();
        if (MOCK_DATA.competition.id === id) return cloneMock(MOCK_DATA.competition);
        return null;
    },

    getAllCompetitions: async function () {
        try {
            if (isSupabaseConnected) {
                const { data, error } = await supabaseClient
                    .from('competitions')
                    .select('*')
                    .order('created_at', { ascending: false });
                if (error) throw error;
                return data;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getAllCompetitions fallback:', err.message);
        }
        await mockDelay();
        return [cloneMock(MOCK_DATA.competition)];
    },

    createCompetition: async function (data) {
        try {
            if (isSupabaseConnected) {
                const { data: result, error } = await supabaseClient
                    .from('competitions')
                    .insert([data])
                    .select()
                    .single();
                if (error) throw error;
                return result;
            }
        } catch (err) {
            console.warn('[MalonteAPI] createCompetition fallback:', err.message);
        }
        await mockDelay();
        var newComp = Object.assign({
            id: 'comp-' + Date.now(),
            status: 'active',
            created_at: new Date().toISOString()
        }, data);
        return newComp;
    },

    updateCompetition: async function (id, data) {
        try {
            if (isSupabaseConnected) {
                const { data: result, error } = await supabaseClient
                    .from('competitions')
                    .update(data)
                    .eq('id', id)
                    .select()
                    .single();
                if (error) throw error;
                return result;
            }
        } catch (err) {
            console.warn('[MalonteAPI] updateCompetition fallback:', err.message);
        }
        await mockDelay();
        return Object.assign(cloneMock(MOCK_DATA.competition), data);
    },

    deleteCompetition: async function (id) {
        try {
            if (isSupabaseConnected) {
                const { error } = await supabaseClient
                    .from('competitions')
                    .delete()
                    .eq('id', id);
                if (error) throw error;
                return true;
            }
        } catch (err) {
            console.warn('[MalonteAPI] deleteCompetition fallback:', err.message);
        }
        await mockDelay();
        return true;
    },

    // ── Contestant Methods ─────────────────────────────────
    getContestants: async function (competitionId) {
        try {
            if (isSupabaseConnected) {
                let query = supabaseClient
                    .from('contestants')
                    .select('*')
                    .order('vote_count', { ascending: false });
                if (competitionId) query = query.eq('competition_id', competitionId);
                const { data, error } = await query;
                if (error) throw error;
                return data;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getContestants fallback:', err.message);
        }
        await mockDelay();
        let list = cloneMock(MOCK_DATA.contestants);
        if (competitionId) list = list.filter(function (c) { return c.competition_id === competitionId; });
        list.sort(function (a, b) { return b.vote_count - a.vote_count; });
        return list;
    },

    getContestant: async function (id) {
        try {
            if (isSupabaseConnected) {
                const { data, error } = await supabaseClient
                    .from('contestants')
                    .select('*')
                    .eq('id', id)
                    .single();
                if (error) throw error;
                return data;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getContestant fallback:', err.message);
        }
        await mockDelay();
        var found = MOCK_DATA.contestants.find(function (c) { return c.id === id; });
        return found ? cloneMock(found) : null;
    },

    createContestant: async function (data) {
        try {
            if (isSupabaseConnected) {
                const { data: result, error } = await supabaseClient
                    .from('contestants')
                    .insert([Object.assign({ vote_count: 0 }, data)])
                    .select()
                    .single();
                if (error) throw error;
                return result;
            }
        } catch (err) {
            console.warn('[MalonteAPI] createContestant fallback:', err.message);
        }
        await mockDelay();
        var newC = Object.assign({
            id: 'cont-' + Date.now(),
            vote_count: 0,
            created_at: new Date().toISOString()
        }, data);
        MOCK_DATA.contestants.push(newC);
        return cloneMock(newC);
    },

    updateContestant: async function (id, data) {
        try {
            if (isSupabaseConnected) {
                const { data: result, error } = await supabaseClient
                    .from('contestants')
                    .update(data)
                    .eq('id', id)
                    .select()
                    .single();
                if (error) throw error;
                return result;
            }
        } catch (err) {
            console.warn('[MalonteAPI] updateContestant fallback:', err.message);
        }
        await mockDelay();
        var idx = MOCK_DATA.contestants.findIndex(function (c) { return c.id === id; });
        if (idx !== -1) Object.assign(MOCK_DATA.contestants[idx], data);
        return idx !== -1 ? cloneMock(MOCK_DATA.contestants[idx]) : null;
    },

    deleteContestant: async function (id) {
        try {
            if (isSupabaseConnected) {
                const { error } = await supabaseClient
                    .from('contestants')
                    .delete()
                    .eq('id', id);
                if (error) throw error;
                return true;
            }
        } catch (err) {
            console.warn('[MalonteAPI] deleteContestant fallback:', err.message);
        }
        await mockDelay();
        MOCK_DATA.contestants = MOCK_DATA.contestants.filter(function (c) { return c.id !== id; });
        return true;
    },

    uploadPhoto: async function (file) {
        try {
            if (isSupabaseConnected) {
                const filename = Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                const { data, error } = await supabaseClient.storage
                    .from('contestant-photos')
                    .upload(filename, file, { cacheControl: '3600', upsert: false });
                if (error) throw error;
                const { data: urlData } = supabaseClient.storage
                    .from('contestant-photos')
                    .getPublicUrl(data.path);
                return urlData.publicUrl;
            }
        } catch (err) {
            console.warn('[MalonteAPI] uploadPhoto fallback:', err.message);
        }
        // Return a data-URL preview in demo mode
        return new Promise(function (resolve) {
            var reader = new FileReader();
            reader.onload = function (e) { resolve(e.target.result); };
            reader.readAsDataURL(file);
        });
    },

    // ── Transaction Methods ────────────────────────────────
    getTransactions: async function (filters) {
        try {
            if (isSupabaseConnected) {
                let query = supabaseClient
                    .from('transactions')
                    .select('*, contestants(name)')
                    .order('created_at', { ascending: false });

                if (filters) {
                    if (filters.status && filters.status !== 'all') {
                        query = query.eq('status', filters.status);
                    }
                    if (filters.dateFrom) {
                        query = query.gte('created_at', filters.dateFrom);
                    }
                    if (filters.dateTo) {
                        query = query.lte('created_at', filters.dateTo + 'T23:59:59');
                    }
                    if (filters.search) {
                        query = query.or(
                            'phone_number.ilike.%' + filters.search + '%,' +
                            'mpesa_receipt.ilike.%' + filters.search + '%'
                        );
                    }
                    if (filters.limit) query = query.limit(filters.limit);
                    if (filters.offset) query = query.range(filters.offset, filters.offset + (filters.limit || 20) - 1);
                }

                const { data, error } = await query;
                if (error) throw error;
                return data.map(function (t) {
                    if (t.contestants) t.contestant_name = t.contestants.name;
                    return t;
                });
            }
        } catch (err) {
            console.warn('[MalonteAPI] getTransactions fallback:', err.message);
        }
        await mockDelay();
        let txns = cloneMock(MOCK_DATA.transactions);
        if (filters) {
            if (filters.status && filters.status !== 'all') {
                txns = txns.filter(function (t) { return t.status === filters.status; });
            }
            if (filters.dateFrom) {
                txns = txns.filter(function (t) { return t.created_at >= filters.dateFrom; });
            }
            if (filters.dateTo) {
                txns = txns.filter(function (t) { return t.created_at <= filters.dateTo + 'T23:59:59'; });
            }
            if (filters.search) {
                var s = filters.search.toLowerCase();
                txns = txns.filter(function (t) {
                    return (t.phone_number && t.phone_number.toLowerCase().includes(s)) ||
                           (t.mpesa_receipt && t.mpesa_receipt.toLowerCase().includes(s)) ||
                           (t.contestant_name && t.contestant_name.toLowerCase().includes(s));
                });
            }
            if (filters.offset) txns = txns.slice(filters.offset);
            if (filters.limit) txns = txns.slice(0, filters.limit);
        }
        return txns;
    },

    getRecentTransactions: async function (limit) {
        return this.getTransactions({ limit: limit || 10 });
    },

    getTransactionStats: async function () {
        try {
            if (isSupabaseConnected) {
                const pub = await supabaseClient.rpc('get_public_stats');
                if (!pub.error && pub.data) {
                    return {
                        totalRevenue: pub.data.total_raised || 0,
                        totalTransactions: pub.data.completed_transactions || 0,
                        completedCount: pub.data.completed_transactions || 0,
                        failedCount: 0,
                        pendingCount: 0,
                        successRate: 100
                    };
                }
                const { data, error } = await supabaseClient
                    .from('transactions')
                    .select('amount, status');
                if (error) throw error;
                var total = 0, completed = 0, failed = 0, pending = 0;
                data.forEach(function (t) {
                    if (t.status === 'completed') { total += t.amount; completed++; }
                    else if (t.status === 'failed') { failed++; }
                    else { pending++; }
                });
                return {
                    totalRevenue: total,
                    totalTransactions: data.length,
                    completedCount: completed,
                    failedCount: failed,
                    pendingCount: pending,
                    successRate: data.length > 0 ? Math.round((completed / data.length) * 100) : 0
                };
            }
        } catch (err) {
            console.warn('[FashionCrownAPI] getTransactionStats fallback:', err.message);
        }
        await mockDelay();
        var txns = MOCK_DATA.transactions;
        var total = 0, completed = 0, failed = 0, pending = 0;
        txns.forEach(function (t) {
            if (t.status === 'completed') { total += t.amount; completed++; }
            else if (t.status === 'failed') { failed++; }
            else { pending++; }
        });
        return {
            totalRevenue: total,
            totalTransactions: txns.length,
            completedCount: completed,
            failedCount: failed,
            pendingCount: pending,
            successRate: txns.length > 0 ? Math.round((completed / txns.length) * 100) : 0
        };
    },

    // ── Voting Methods ─────────────────────────────────────
    initiateVote: async function (contestantId, amount, phoneNumber) {
        if (isSupabaseConnected) {
            const { data, error } = await supabaseClient.functions.invoke('mpesa-stk-push', {
                body: {
                    contestant_id: contestantId,
                    amount: amount,
                    phone_number: phoneNumber
                }
            });
            if (error) {
                let errMsg = error.message || 'Failed to initiate payment';
                if (error.context && typeof error.context.json === 'function') {
                    try {
                        const errBody = await error.context.json();
                        if (errBody && errBody.error) errMsg = errBody.error;
                    } catch (e) {}
                }
                throw new Error(errMsg);
            }
            if (data && data.success === false) {
                throw new Error(data.error || data.message || 'Failed to initiate payment');
            }
            return data;
        }
        // Demo simulation
        await mockDelay(1500);
        return {
            success: true,
            checkout_request_id: 'ws_CO_DEMO_' + Date.now(),
            message: 'STK push sent (demo mode)'
        };
    },

    checkVoteStatus: async function (checkoutRequestId, attemptNumber) {
        if (isSupabaseConnected) {
            const { data, error } = await supabaseClient.rpc('get_vote_status', {
                p_checkout_request_id: checkoutRequestId
            });
            if (error) throw error;

            // Active query fallback after ~12s
            if (data && data.status === 'pending' && attemptNumber && attemptNumber >= 4) {
                try {
                    const queryRes = await supabaseClient.functions.invoke('mpesa-query', {
                        body: { checkoutRequestId: checkoutRequestId }
                    });
                    if (queryRes.data && queryRes.data.status && queryRes.data.status !== 'pending') {
                        return queryRes.data;
                    }
                } catch (qErr) {
                    console.warn('[FashionCrownAPI] mpesa-query check:', qErr.message);
                }
            }

            return data;
        }
        // Demo: always return completed after delay
        await mockDelay(500);
        if (checkoutRequestId && checkoutRequestId.includes('DEMO')) {
            return {
                status: 'completed',
                mpesa_receipt: 'SH' + Math.random().toString(36).substring(2, 12).toUpperCase(),
                checkout_request_id: checkoutRequestId
            };
        }
        return { status: 'pending' };
    },

    getRecentVotes: async function (limit) {
        try {
            if (isSupabaseConnected) {
                const { data, error } = await supabaseClient
                    .from('public_transactions')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(limit || 20);
                if (error) throw error;
                return data.map(function (t) {
                    t.phone_number = t.phone_masked;
                    return t;
                });
            }
        } catch (err) {
            console.warn('[FashionCrownAPI] getRecentVotes fallback:', err.message);
        }
        await mockDelay();
        var txns = cloneMock(MOCK_DATA.transactions)
            .filter(function (t) { return t.status === 'completed'; })
            .slice(0, limit || 20);
        return txns;
    },

    // ── Stats Methods ──────────────────────────────────────
    getDashboardStats: async function () {
        try {
            if (isSupabaseConnected) {
                var [txnStats, contestants, competitions] = await Promise.all([
                    this.getTransactionStats(),
                    supabaseClient.from('contestants').select('id', { count: 'exact', head: true }),
                    supabaseClient.from('competitions').select('id', { count: 'exact', head: true })
                ]);
                return {
                    totalRevenue: txnStats.totalRevenue,
                    totalVotes: Math.floor(txnStats.totalRevenue / 50),
                    totalContestants: contestants.count || 0,
                    totalCompetitions: competitions.count || 0,
                    successRate: txnStats.successRate,
                    totalTransactions: txnStats.totalTransactions
                };
            }
        } catch (err) {
            console.warn('[MalonteAPI] getDashboardStats fallback:', err.message);
        }
        await mockDelay();
        var totalVotes = MOCK_DATA.contestants.reduce(function (s, c) { return s + c.vote_count; }, 0);
        var revenue = totalVotes * 50;
        var txnStats = await this.getTransactionStats();
        return {
            totalRevenue: revenue,
            totalVotes: totalVotes,
            totalContestants: MOCK_DATA.contestants.length,
            totalCompetitions: 1,
            successRate: txnStats.successRate,
            totalTransactions: txnStats.totalTransactions
        };
    },

    getLeaderboard: async function (competitionId) {
        var contestants = await this.getContestants(competitionId);
        var totalVotes = contestants.reduce(function (s, c) { return s + c.vote_count; }, 0);
        return contestants.map(function (c, i) {
            return Object.assign({}, c, {
                rank: i + 1,
                percentage: totalVotes > 0 ? ((c.vote_count / totalVotes) * 100).toFixed(1) : '0.0'
            });
        });
    },

    getRevenueChart: async function (days) {
        try {
            if (isSupabaseConnected) {
                var since = new Date(Date.now() - (days || 7) * 24 * 60 * 60 * 1000).toISOString();
                const { data, error } = await supabaseClient
                    .from('transactions')
                    .select('amount, created_at')
                    .eq('status', 'completed')
                    .gte('created_at', since)
                    .order('created_at', { ascending: true });
                if (error) throw error;
                return buildDailyRevenue(data, days || 7);
            }
        } catch (err) {
            console.warn('[MalonteAPI] getRevenueChart fallback:', err.message);
        }
        await mockDelay();
        // Generate mock daily revenue
        var result = [];
        for (var i = (days || 7) - 1; i >= 0; i--) {
            var d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
            result.push({
                date: d.toISOString().split('T')[0],
                label: d.toLocaleDateString('en-US', { weekday: 'short' }),
                revenue: Math.floor(Math.random() * 8000) + 1000
            });
        }
        return result;
    },

    // ── Auth Methods ───────────────────────────────────────
    adminLogin: async function (email, password) {
        if (isSupabaseConnected) {
            try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });
                if (error) {
                    return { success: false, error: error.message || 'Invalid login credentials' };
                }
                sessionStorage.removeItem('malonte_demo_admin');
                return { success: true, user: data.user };
            } catch (err) {
                return { success: false, error: err.message || 'Login failed. Please try again.' };
            }
        }
        // Demo mode (only when Supabase is not configured)
        await mockDelay(800);
        var demoUser = { id: 'demo-admin', email: email, role: 'admin' };
        sessionStorage.setItem('malonte_demo_admin', JSON.stringify(demoUser));
        return { success: true, user: demoUser, demo: true };
    },

    adminLogout: async function () {
        try {
            if (isSupabaseConnected) {
                await supabaseClient.auth.signOut();
            }
        } catch (err) {
            console.warn('[MalonteAPI] adminLogout:', err.message);
        }
        sessionStorage.removeItem('malonte_demo_admin');
        return true;
    },

    getSession: async function () {
        try {
            if (isSupabaseConnected) {
                const { data } = await supabaseClient.auth.getSession();
                return data.session;
            }
        } catch (err) {
            console.warn('[MalonteAPI] getSession:', err.message);
        }
        var demo = sessionStorage.getItem('malonte_demo_admin');
        return demo ? { user: JSON.parse(demo), demo: true } : null;
    },

    isAdmin: async function () {
        var session = await this.getSession();
        return !!session;
    },

    // ── Real‐time ──────────────────────────────────────────
    subscribeToVotes: function (competitionId, callback) {
        if (isSupabaseConnected) {
            var channel = supabaseClient
                .channel('contestant-votes')
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'contestants' },
                    function (payload) {
                        if (!competitionId || payload.new.competition_id === competitionId) {
                            callback(payload.new);
                        }
                    }
                )
                .subscribe();
            return function () { supabaseClient.removeChannel(channel); };
        }

        return function () {};
    },

    subscribeToTransactions: function (callback) {
        if (isSupabaseConnected) {
            var channel = supabaseClient
                .channel('transactions-feed')
                .on(
                    'postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'transactions' },
                    function (payload) { callback(payload.new); }
                )
                .subscribe();
            return function () { supabaseClient.removeChannel(channel); };
        }

        return function () {};
    },

    // ── Casting Applications ──────────────────────────────
    submitApplication: async function (appData, photoFile) {
        if (!isSupabaseConnected) {
            return { success: false, fallbackEmail: true };
        }
        try {
            var photoUrl = null;
            if (photoFile) {
                var ext = (photoFile.name || 'photo.jpg').split('.').pop();
                var fileName = 'app_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.' + ext;
                var upRes = await supabaseClient.storage.from('application-photos').upload(fileName, photoFile, {
                    cacheControl: '3600',
                    upsert: false
                });
                if (!upRes.error) {
                    var urlRes = supabaseClient.storage.from('application-photos').getPublicUrl(fileName);
                    photoUrl = urlRes && urlRes.data ? urlRes.data.publicUrl : null;
                }
            }
            var payload = {
                full_name: appData.full_name,
                email: appData.email,
                phone: appData.phone,
                city: appData.city || null,
                social_handle: appData.social_handle || null,
                why_compete: appData.why_compete,
                photo_url: photoUrl,
                status: 'pending'
            };
            var insRes = await supabaseClient.from('applications').insert(payload);
            if (insRes.error) throw insRes.error;
            return { success: true, photo_url: photoUrl };
        } catch (err) {
            console.warn('[FashionCrownAPI] submitApplication fallback to email:', err.message);
            return { success: false, fallbackEmail: true, message: err.message };
        }
    },

    getApplications: async function () {
        if (isSupabaseConnected) {
            const { data, error } = await supabaseClient
                .from('applications')
                .select('*')
                .order('created_at', { ascending: false });
            if (error) throw error;
            return data || [];
        }
        return [];
    },

    updateApplicationStatus: async function (id, status) {
        if (isSupabaseConnected) {
            const { data, error } = await supabaseClient
                .from('applications')
                .update({ status: status })
                .eq('id', id)
                .select()
                .single();
            if (error) throw error;
            return data;
        }
        return null;
    },

    deleteApplication: async function (id) {
        if (isSupabaseConnected) {
            const { error } = await supabaseClient
                .from('applications')
                .delete()
                .eq('id', id);
            if (error) throw error;
            return true;
        }
        return true;
    },

    // ── Expose mock data reference (for voting page to update counts) ──
    _mockData: MOCK_DATA,
    _isDemo: !isSupabaseConnected
};

// ── Helper: bucket transactions by day ─────────────────────
function buildDailyRevenue(transactions, days) {
    var buckets = {};
    for (var i = days - 1; i >= 0; i--) {
        var d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        var key = d.toISOString().split('T')[0];
        buckets[key] = { date: key, label: d.toLocaleDateString('en-US', { weekday: 'short' }), revenue: 0 };
    }
    transactions.forEach(function (t) {
        var key = t.created_at.split('T')[0];
        if (buckets[key]) buckets[key].revenue += t.amount;
    });
    return Object.values(buckets);
}

window.FashionCrownAPI = MalonteAPI;
if (typeof MalonteUtils !== 'undefined') {
    window.FashionCrownUtils = MalonteUtils;
}

console.log('[Fashion Crown] API layer ready —', isSupabaseConnected ? 'LIVE' : 'DEMO MODE');
