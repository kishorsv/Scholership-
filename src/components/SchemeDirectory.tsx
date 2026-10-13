import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Calendar, 
  Award, 
  ExternalLink, 
  Bookmark, 
  BookmarkCheck, 
  ArrowRight,
  Columns,
  List,
  Clock,
  Building,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  Mic
} from 'lucide-react';
import { Scheme } from '../data/schemes';
import { useAuth } from '../context/AuthContext';
import { db, doc, updateDoc } from '../firebase';
import { useToast } from './Toast';
import { SyncStatusBadge } from './SyncStatusBadge';
import { VoiceInputModal } from './VoiceInputModal';


interface SchemeDirectoryProps {
  schemes: Scheme[];
  onSelectScheme: (scheme: Scheme) => void;
}

export const SchemeDirectory: React.FC<SchemeDirectoryProps> = ({ schemes, onSelectScheme }) => {
  const { userData, currentUser } = useAuth();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedEduLevel, setSelectedEduLevel] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'deadline' | 'name' | 'income'>('deadline');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [voiceSearchOpen, setVoiceSearchOpen] = useState(false);

  const categories = ['All', 'Central', 'State (Karnataka)', 'Minority', 'Disability', 'Women & Girls', 'SC/ST/OBC', 'Vocational'];
  const educationLevels = ['All', 'School', 'Diploma', 'Undergraduate', 'Postgraduate', 'PhD', 'Vocational'];

  const filteredSchemes = useMemo(() => {
    return schemes
      .filter(scheme => {
        const matchesSearch = scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              scheme.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              scheme.department.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || scheme.category === selectedCategory;
        const matchesEdu = selectedEduLevel === 'All' || scheme.educationLevel.includes(selectedEduLevel as any);
        const matchesState = selectedState === 'All' || scheme.eligibleStates.includes('All') || scheme.eligibleStates.includes(selectedState);

        return matchesSearch && matchesCategory && matchesEdu && matchesState;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'income') return a.maxFamilyIncome - b.maxFamilyIncome;
        return 0;
      });
  }, [schemes, searchTerm, selectedCategory, selectedEduLevel, selectedState, sortBy]);

  const toggleBookmark = async (scheme: Scheme, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in or use demo login to bookmark schemes.', 'info');
      return;
    }
    const currentSaved = userData?.savedSchemeIds || [];
    const isSaved = currentSaved.includes(scheme.id);
    const updated = isSaved ? currentSaved.filter(id => id !== scheme.id) : [...currentSaved, scheme.id];
    
    try {
      const userRef = doc(db, 'users', userData!.uid);
      await updateDoc(userRef, { savedSchemeIds: updated });
      showToast(isSaved ? 'Bookmark Removed' : 'Scheme Saved', `${scheme.name} saved to your bookmarks.`);
    } catch (err) {
      console.error('Error updating bookmarks:', err);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedEduLevel('All');
    setSelectedState('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-xs font-bold border border-blue-200/80 dark:border-blue-800/80">
          <Award className="w-3.5 h-3.5 text-blue-600 dark:text-teal-400" />
          <span>Central & State Opportunities</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
          Verified Scheme & Scholarship Directory
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          Browse verified central and state education scholarships, fee exemptions, hostel allowances, and fellowship grants.
        </p>
      </div>

      {/* 2. Search & Controls Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-grow w-full flex items-center gap-2">
            <div className="relative flex-grow">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by scheme name, administering ministry, or keyword..."
                className="w-full pl-11 pr-14 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-3.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setVoiceSearchOpen(true)}
              className="p-3 rounded-2xl border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 transition-colors shrink-0 shadow-xs flex items-center justify-center"
              title="Voice search schemes (gemini-3.5-transcribe)"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3.5 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
            >
              <option value="deadline">Sort by Deadline</option>
              <option value="name">Sort by Scheme Name</option>
              <option value="income">Sort by Income Limit</option>
            </select>

            <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-teal-400 shadow-xs' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Grid View"
              >
                <Columns className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-teal-400 shadow-xs' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Secondary Filters Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Education Level</label>
            <select
              value={selectedEduLevel}
              onChange={(e) => setSelectedEduLevel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            >
              {educationLevels.map(edu => <option key={edu} value={edu}>{edu}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Domicile State</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            >
              <option value="All">All States / Central Schemes</option>
              <option value="Karnataka">Karnataka State Only</option>
            </select>
          </div>
        </div>

      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing <strong>{filteredSchemes.length}</strong> verified opportunities</span>
        {(selectedCategory !== 'All' || selectedEduLevel !== 'All' || selectedState !== 'All' || searchTerm) && (
          <button
            onClick={resetFilters}
            className="text-blue-600 dark:text-teal-400 font-bold hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        )}
      </div>

      {/* 3. Scheme Cards */}
      {filteredSchemes.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">No schemes match your criteria.</p>
          <p className="text-xs text-slate-400">Try clearing keywords or switching the category filter to 'All'.</p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs mt-2"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSchemes.map((scheme) => {
            const isSaved = userData?.savedSchemeIds?.includes(scheme.id);
            return (
              <div
                key={scheme.id}
                onClick={() => onSelectScheme(scheme)}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-xl hover:border-teal-500/80 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {scheme.category}
                    </span>
                    <button
                      onClick={(e) => toggleBookmark(scheme, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title={isSaved ? 'Remove bookmark' : 'Save scheme'}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 text-teal-600 fill-teal-600" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <h3 className="font-bold text-slate-950 dark:text-white text-base leading-snug group-hover:text-blue-600 dark:group-hover:text-teal-400 transition-colors">
                    {scheme.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">{scheme.department}</p>
                  
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {scheme.description}
                  </p>
                </div>

                <div className="space-y-2 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">Assistance:</span>
                    <span className="font-extrabold text-teal-600 dark:text-teal-400 text-right truncate max-w-[170px]">
                      {scheme.benefitAmount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">Deadline:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {scheme.deadline}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Scheme Name & Ministry</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Benefit Amount</th>
                  <th className="px-6 py-4">Application Deadline</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSchemes.map((scheme) => {
                  const isSaved = userData?.savedSchemeIds?.includes(scheme.id);
                  return (
                    <tr 
                      key={scheme.id}
                      onClick={() => onSelectScheme(scheme)}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 max-w-sm">
                        <p className="font-bold text-slate-900 dark:text-white text-sm">{scheme.name}</p>
                        <p className="text-[11px] text-slate-400">{scheme.department}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                          {scheme.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-teal-600 dark:text-teal-400">
                        {scheme.benefitAmount}
                      </td>
                      <td className="px-6 py-4 font-bold text-amber-600 dark:text-amber-400">
                        {scheme.deadline}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => toggleBookmark(scheme, e)}
                            className="p-1.5 text-slate-400 hover:text-teal-600 rounded-lg"
                            title="Save Scheme"
                          >
                            {isSaved ? <BookmarkCheck className="w-4 h-4 text-teal-600 fill-teal-600" /> : <Bookmark className="w-4 h-4" />}
                          </button>
                          <a
                            href={scheme.applicationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"
                            title="Open Official Website"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Voice Search Modal */}
      <VoiceInputModal
        isOpen={voiceSearchOpen}
        onClose={() => setVoiceSearchOpen(false)}
        title="Voice Search Schemes & Scholarships"
        description="Speak scheme names (e.g., 'Post Matric SC scholarship', 'Vidyasiri food stipend', 'AICTE Pragati') or department names. Your speech will be transcribed using gemini-3.5-transcribe."
        onTranscribeComplete={(text) => {
          setSearchTerm(text);
          showToast('Voice Search Applied', `Searching schemes for: "${text}"`);
        }}
      />


    </div>
  );
};

