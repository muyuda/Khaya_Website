import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProjects } from '../services/projectService';
import { Project } from '../types';
import { ProjectCard } from '../components/UIComponents';
import { Search, Filter, X, ChevronDown, MapPin, DollarSign, Tag, RefreshCw } from 'lucide-react';

const ProjectsPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const catParam = searchParams.get('cat');
    const qParam = searchParams.get('q');
  
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(qParam || '');
    const [filterCat, setFilterCat] = useState<'All' | 'Primary' | 'Secondary'>(
        (catParam as 'Primary' | 'Secondary') || 'All'
    );
    const [minPrice, setMinPrice] = useState<string>('');
    const [maxPrice, setMaxPrice] = useState<string>('');
    const [filterLocation, setFilterLocation] = useState<string>('All');

    useEffect(() => {
        const fetchProjects = async () => {
            setIsLoading(true);
            try {
                const data = await getProjects();
                setAllProjects(data);
            } catch (error) {
                console.error('Failed to fetch projects:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const locations = useMemo(() => {
        const locs = Array.from(new Set(allProjects.map(p => p.location)));
        return ['All', ...locs];
    }, [allProjects]);

    const filteredProjects = useMemo(() => {
        return allProjects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                 p.location.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCat = filterCat === 'All' || p.category === filterCat;
            const matchesLoc = filterLocation === 'All' || p.location === filterLocation;
            
            // Price filter logic: check if any unit in the project fits the range
            const min = minPrice ? parseFloat(minPrice) * 1000000 : 0;
            const max = maxPrice ? parseFloat(maxPrice) * 1000000 : Infinity;
            
            const matchesPrice = p.units.some(u => u.price >= min && u.price <= max) || p.units.length === 0;

            return matchesSearch && matchesCat && matchesLoc && matchesPrice;
        });
    }, [allProjects, searchTerm, filterCat, filterLocation, minPrice, maxPrice]);

    const clearFilters = () => {
        setSearchTerm('');
        setFilterCat('All');
        setMinPrice('');
        setMaxPrice('');
        setFilterLocation('All');
        setSearchParams({});
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* --- HERO SECTION --- */}
            <div className="bg-white border-b border-slate-100 pt-32 pb-16 md:pt-40 md:pb-24 mb-12">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-4">Projects</h1>
                    <p className="text-slate-600 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        Find your future living space through our curated residential projects.
                    </p>
                </div>
            </div>

            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
                {/* --- FILTER BAR --- */}
                <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 p-6 md:p-8 mb-12 border border-slate-100">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                        
                        {/* Search */}
                        <div className="lg:col-span-4">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Search Property</label>
                            <div className="relative">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search by name or city..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-brand-cyan focus:ring-4 focus:ring-brand-cyan/10 outline-none transition-all font-medium"
                                />
                            </div>
                        </div>

                        {/* Category */}
                        <div className="lg:col-span-3">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Category</label>
                            <div className="flex bg-slate-50 p-1 rounded-2xl border border-transparent">
                                {['All', 'Primary', 'Secondary'].map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setFilterCat(cat as any)}
                                        className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${filterCat === cat ? 'bg-white text-brand-cyan shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Location */}
                        <div className="lg:col-span-2">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Location</label>
                            <div className="relative">
                                <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <select 
                                    value={filterLocation}
                                    onChange={(e) => setFilterLocation(e.target.value)}
                                    className="w-full pl-12 pr-10 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-brand-cyan outline-none transition-all font-medium appearance-none cursor-pointer"
                                >
                                    {locations.map(loc => (
                                        <option key={loc} value={loc}>{loc}</option>
                                    ))}
                                </select>
                                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            </div>
                        </div>

                        {/* Price Range */}
                        <div className="lg:col-span-3 grid grid-cols-2 gap-2">
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Price Range (Millions)</label>
                            </div>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    placeholder="Min"
                                    value={minPrice}
                                    onChange={(e) => setMinPrice(e.target.value)}
                                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-brand-cyan outline-none transition-all font-medium"
                                />
                            </div>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    placeholder="Max"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(e.target.value)}
                                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-brand-cyan outline-none transition-all font-medium"
                                />
                            </div>
                        </div>

                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                        <div className="text-sm text-slate-400 font-medium">
                            Showing <span className="text-slate-800 font-bold">{filteredProjects.length}</span> projects
                        </div>
                        <button 
                            onClick={clearFilters}
                            className="flex items-center gap-2 text-sm font-bold text-brand-pink hover:text-brand-pink-dark transition-colors px-4 py-2 rounded-xl hover:bg-brand-pink/5"
                        >
                            <RefreshCw size={16} /> Reset Filters
                        </button>
                    </div>
                </div>

                {/* --- RESULTS --- */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-lg animate-pulse">
                                <div className="w-full h-48 bg-slate-200 rounded-t-2xl"></div>
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                                    <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filteredProjects.map(p => (
                            <ProjectCard key={p.id} project={p} unitCount={p.units.length} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <div className="bg-slate-100 p-8 rounded-full mb-6">
                            <X size={48} className="text-slate-300" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">No projects match your criteria</h3>
                        <p className="text-slate-400 mt-2 max-w-md mx-auto">Try adjusting your filters or clear them to see all available properties.</p>
                        <button 
                            onClick={clearFilters} 
                            className="mt-8 px-8 py-3 bg-brand-cyan text-white rounded-2xl font-bold shadow-lg shadow-brand-cyan/20 hover:bg-brand-cyan-dark transition-all transform hover:-translate-y-1"
                        >
                            Clear All Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectsPage;
