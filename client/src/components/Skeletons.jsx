export function CardSkeleton({ count = 3 }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="glass-card p-6 animate-pulse">
                    <div className="flex justify-between mb-4">
                        <div>
                            <div className="h-4 w-28 bg-white/10 rounded mb-2" />
                            <div className="h-3 w-20 bg-white/5 rounded" />
                        </div>
                        <div className="h-10 w-16 bg-white/10 rounded" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3].map(j => <div key={j} className="h-12 bg-white/5 rounded-lg" />)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function TableSkeleton({ rows = 5 }) {
    return (
        <div className="glass-card overflow-hidden animate-pulse">
            <div className="p-6 border-b border-white/5"><div className="h-5 w-32 bg-white/10 rounded" /></div>
            <div className="p-4 space-y-3">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex gap-4 items-center">
                        <div className="h-4 w-20 bg-white/5 rounded" />
                        <div className="h-4 flex-1 bg-white/5 rounded" />
                        <div className="h-4 w-16 bg-white/10 rounded" />
                        <div className="h-4 w-12 bg-white/5 rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ChartSkeleton() {
    return (
        <div className="glass-card p-6 animate-pulse">
            <div className="h-5 w-40 bg-white/10 rounded mb-4" />
            <div className="h-64 bg-white/5 rounded-lg" />
        </div>
    );
}

export function StatSkeleton({ count = 4 }) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="glass-card p-6 animate-pulse">
                    <div className="flex justify-between mb-2">
                        <div className="h-10 w-10 bg-white/10 rounded-xl" />
                        <div className="h-8 w-12 bg-white/10 rounded" />
                    </div>
                    <div className="h-4 w-20 bg-white/5 rounded mt-2" />
                </div>
            ))}
        </div>
    );
}
