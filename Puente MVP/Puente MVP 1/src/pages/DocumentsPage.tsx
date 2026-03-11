import { FileText, Upload, Image, FileSpreadsheet, File, Search, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const mockFiles = [
  { name: 'Floor Plan v3 - DD.pdf', project: 'Downtown Office Renovation', type: 'PDF', size: '2.4 MB', date: 'Mar 8, 2026', uploader: 'Sarah Chen' },
  { name: 'Lobby Rendering Final.png', project: 'Boutique Hotel Interior', type: 'Image', size: '5.1 MB', date: 'Mar 7, 2026', uploader: 'Emily Park' },
  { name: 'Material Schedule.xlsx', project: 'Downtown Office Renovation', type: 'Spreadsheet', size: '340 KB', date: 'Mar 6, 2026', uploader: 'Michael Torres' },
  { name: 'MEP Coordination Set.pdf', project: 'Boutique Hotel Interior', type: 'PDF', size: '8.7 MB', date: 'Mar 5, 2026', uploader: 'Rachel Adams' },
  { name: 'Brand Guidelines.pdf', project: 'Retail Flagship Store', type: 'PDF', size: '1.2 MB', date: 'Mar 4, 2026', uploader: 'James Liu' },
  { name: 'Concept Sketches.png', project: 'Restaurant & Bar Concept', type: 'Image', size: '3.8 MB', date: 'Mar 3, 2026', uploader: 'Sarah Chen' },
  { name: 'FF&E Budget Tracker.xlsx', project: 'Boutique Hotel Interior', type: 'Spreadsheet', size: '520 KB', date: 'Mar 2, 2026', uploader: 'Michael Torres' },
  { name: 'Electrical Layout CD.pdf', project: 'Downtown Office Renovation', type: 'PDF', size: '4.3 MB', date: 'Mar 1, 2026', uploader: 'Rachel Adams' },
  { name: 'Reception Desk Detail.png', project: 'Retail Flagship Store', type: 'Image', size: '2.9 MB', date: 'Feb 28, 2026', uploader: 'Emily Park' },
  { name: 'Finish Schedule Rev2.xlsx', project: 'Restaurant & Bar Concept', type: 'Spreadsheet', size: '280 KB', date: 'Feb 27, 2026', uploader: 'James Liu' },
  { name: 'Reflected Ceiling Plan.pdf', project: 'Downtown Office Renovation', type: 'PDF', size: '6.1 MB', date: 'Feb 26, 2026', uploader: 'Sarah Chen' },
  { name: 'Color Palette Moodboard.png', project: 'Boutique Hotel Interior', type: 'Image', size: '4.5 MB', date: 'Feb 25, 2026', uploader: 'Emily Park' },
];

const getIcon = (type: string) => {
  switch (type) {
    case 'PDF': return <FileText className="w-5 h-5 text-orange-800" />;
    case 'Image': return <Image className="w-5 h-5 text-amber-700" />;
    case 'Spreadsheet': return <FileSpreadsheet className="w-5 h-5 text-green-700" />;
    default: return <File className="w-5 h-5 text-stone-500" />;
  }
};

const getIconBg = (type: string) => {
  switch (type) {
    case 'PDF': return 'bg-orange-50';
    case 'Image': return 'bg-amber-50';
    case 'Spreadsheet': return 'bg-green-50';
    default: return 'bg-stone-50';
  }
};

export function DocumentsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'size'>('newest');

  const fileTypes = ['All', 'PDF', 'Image', 'Spreadsheet'];

  const filtered = mockFiles.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.project.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'All' || f.type === typeFilter;
    return matchesSearch && matchesType;
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'size') {
      const parseSize = (s: string) => { const n = parseFloat(s); return s.includes('MB') ? n * 1024 : n; };
      return parseSize(b.size) - parseSize(a.size);
    }
    return 0; // already sorted by date
  });

  const handleUploadClick = () => {
    toast.success('Upload feature coming soon. Files will be stored per-project');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-stone-900 tracking-tight">Documents</h1>
          <p className="font-mono text-xs text-stone-500 uppercase tracking-wide mt-1">All project files in one place</p>
        </div>
        <span className="font-mono text-xs text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">{mockFiles.length} files</span>
      </div>

      {/* Upload area */}
      <div
        onClick={handleUploadClick}
        className="border-2 border-dashed border-stone-300 rounded-lg p-8 text-center hover:border-orange-800 hover:bg-orange-50/30 transition-all cursor-pointer bg-white group"
      >
        <div className="w-12 h-12 rounded-lg bg-stone-100 group-hover:bg-orange-100 flex items-center justify-center mx-auto mb-3 transition-colors">
          <Upload className="w-5 h-5 text-stone-400 group-hover:text-orange-800 transition-colors" />
        </div>
        <h3 className="font-serif text-lg text-stone-900">Upload files</h3>
        <p className="text-xs text-stone-500 mt-1">Drag and drop PDFs, drawings, images, or spreadsheets</p>
        <button onClick={handleUploadClick} className="mt-4 bg-orange-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-900 transition-colors">
          Browse Files
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-md text-sm focus:ring-2 focus:ring-orange-800 focus:border-orange-800 outline-none bg-white placeholder-stone-400"
          />
        </div>
        <div className="flex items-center bg-stone-100 rounded-md p-1">
          {fileTypes.map((ft) => (
            <button
              key={ft}
              onClick={() => setTypeFilter(ft)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                typeFilter === ft ? 'bg-white text-stone-900' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
        <div className="flex items-center space-x-1">
          <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="text-xs bg-transparent border-none text-stone-500 focus:ring-0 outline-none cursor-pointer pr-6"
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A-Z</option>
            <option value="size">Size large-small</option>
          </select>
        </div>
      </div>

      {/* Desktop table view */}
      <div className="hidden md:block bg-white rounded-lg border border-stone-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-100">
          <div className="grid grid-cols-12 gap-4 font-mono text-xs text-stone-500 uppercase tracking-wide">
            <div className="col-span-5">File</div>
            <div className="col-span-3">Project</div>
            <div className="col-span-1">Size</div>
            <div className="col-span-2">Uploaded by</div>
            <div className="col-span-1">Date</div>
          </div>
        </div>
        {filtered.map((file, i) => (
          <div key={i} className="px-4 py-3 border-b border-stone-50 hover:bg-stone-50 transition-colors grid grid-cols-12 gap-4 items-center cursor-pointer">
            <div className="col-span-5 flex items-center space-x-3">
              <div className={`w-9 h-9 rounded-lg ${getIconBg(file.type)} flex items-center justify-center flex-shrink-0`}>
                {getIcon(file.type)}
              </div>
              <span className="text-sm font-medium text-stone-900 truncate">{file.name}</span>
            </div>
            <div className="col-span-3 text-sm text-stone-500 truncate">{file.project}</div>
            <div className="col-span-1 font-mono text-xs text-stone-500">{file.size}</div>
            <div className="col-span-2 text-sm text-stone-500 truncate">{file.uploader}</div>
            <div className="col-span-1 font-mono text-xs text-stone-400">{file.date}</div>
          </div>
        ))}
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {filtered.map((file, i) => (
          <div key={i} className="bg-white rounded-lg border border-stone-200 px-4 py-3">
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg ${getIconBg(file.type)} flex items-center justify-center flex-shrink-0`}>
                {getIcon(file.type)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-stone-900 truncate">{file.name}</p>
                <p className="text-xs text-stone-500 mt-0.5">{file.project}</p>
                <div className="flex items-center space-x-2 mt-2 text-xs text-stone-400">
                  <span className="font-mono">{file.size}</span>
                  <span className="text-stone-300">·</span>
                  <span>{file.uploader}</span>
                  <span className="text-stone-300">·</span>
                  <span className="font-mono">{file.date}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-7 h-7 text-stone-300" />
          </div>
          <h3 className="font-serif text-lg text-stone-900">No files found</h3>
          <p className="text-sm text-stone-500 mt-1">Try adjusting your search.</p>
        </div>
      )}
    </div>
  );
}
