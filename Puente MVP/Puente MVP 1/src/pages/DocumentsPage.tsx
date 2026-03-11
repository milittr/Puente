import { FileText, Upload, Image, FileSpreadsheet, File, Search } from 'lucide-react';
import { useState } from 'react';

const mockFiles = [
  { name: 'Floor Plan v3 - DD.pdf', project: 'Downtown Office Renovation', type: 'PDF', size: '2.4 MB', date: 'Mar 8, 2026', uploader: 'Sarah Chen' },
  { name: 'Lobby Rendering Final.png', project: 'Boutique Hotel Interior', type: 'Image', size: '5.1 MB', date: 'Mar 7, 2026', uploader: 'Emily Park' },
  { name: 'Material Schedule.xlsx', project: 'Downtown Office Renovation', type: 'Spreadsheet', size: '340 KB', date: 'Mar 6, 2026', uploader: 'Michael Torres' },
  { name: 'MEP Coordination Set.pdf', project: 'Boutique Hotel Interior', type: 'PDF', size: '8.7 MB', date: 'Mar 5, 2026', uploader: 'Rachel Adams' },
  { name: 'Brand Guidelines.pdf', project: 'Retail Flagship Store', type: 'PDF', size: '1.2 MB', date: 'Mar 4, 2026', uploader: 'James Liu' },
  { name: 'Concept Sketches.png', project: 'Restaurant & Bar Concept', type: 'Image', size: '3.8 MB', date: 'Mar 3, 2026', uploader: 'Sarah Chen' },
];

const getIcon = (type: string) => {
  switch (type) {
    case 'PDF': return <FileText className="w-5 h-5 text-red-500" />;
    case 'Image': return <Image className="w-5 h-5 text-purple-500" />;
    case 'Spreadsheet': return <FileSpreadsheet className="w-5 h-5 text-green-600" />;
    default: return <File className="w-5 h-5 text-gray-500" />;
  }
};

const getIconBg = (type: string) => {
  switch (type) {
    case 'PDF': return 'bg-red-50 dark:bg-red-900/20';
    case 'Image': return 'bg-purple-50 dark:bg-purple-900/20';
    case 'Spreadsheet': return 'bg-green-50 dark:bg-green-900/20';
    default: return 'bg-gray-50 dark:bg-gray-700';
  }
};

export function DocumentsPage() {
  const [search, setSearch] = useState('');

  const filtered = mockFiles.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.project.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Documents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">All project files in one place</p>
        </div>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full">{mockFiles.length} files</span>
      </div>

      {/* Upload area */}
      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-10 text-center hover:border-coral-400 dark:hover:border-coral-500 hover:bg-coral-50/30 dark:hover:bg-coral-900/10 transition-all cursor-pointer bg-white dark:bg-gray-800 group shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-700 group-hover:bg-coral-100 dark:group-hover:bg-coral-900/30 flex items-center justify-center mx-auto mb-3 transition-colors">
          <Upload className="w-6 h-6 text-gray-400 dark:text-gray-500 group-hover:text-coral-500 transition-colors" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Upload files</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Drag and drop PDFs, drawings, images, or spreadsheets</p>
        <button className="mt-4 bg-coral-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-coral-600 transition-all shadow-sm shadow-coral-200 btn-press">
          Browse Files
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-coral-500 focus:border-coral-500 outline-none bg-white dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
        />
      </div>

      {/* Desktop table view */}
      <div className="hidden md:block bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700">
          <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            <div className="col-span-5">File</div>
            <div className="col-span-3">Project</div>
            <div className="col-span-1">Size</div>
            <div className="col-span-2">Uploaded by</div>
            <div className="col-span-1">Date</div>
          </div>
        </div>
        {filtered.map((file, i) => (
          <div key={i} className="px-5 py-3.5 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors grid grid-cols-12 gap-4 items-center cursor-pointer">
            <div className="col-span-5 flex items-center space-x-3">
              <div className={`w-9 h-9 rounded-xl ${getIconBg(file.type)} flex items-center justify-center flex-shrink-0`}>
                {getIcon(file.type)}
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{file.name}</span>
            </div>
            <div className="col-span-3 text-sm text-gray-500 dark:text-gray-400 truncate">{file.project}</div>
            <div className="col-span-1 text-xs text-gray-500 dark:text-gray-400">{file.size}</div>
            <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400 truncate">{file.uploader}</div>
            <div className="col-span-1 text-xs text-gray-400">{file.date}</div>
          </div>
        ))}
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {filtered.map((file, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-xl ${getIconBg(file.type)} flex items-center justify-center flex-shrink-0`}>
                {getIcon(file.type)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{file.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{file.project}</p>
                <div className="flex items-center space-x-2 mt-2 text-xs text-gray-400">
                  <span>{file.size}</span>
                  <span className="text-gray-300 dark:text-gray-600">·</span>
                  <span>{file.uploader}</span>
                  <span className="text-gray-300 dark:text-gray-600">·</span>
                  <span>{file.date}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-7 h-7 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">No files found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try adjusting your search.</p>
        </div>
      )}
    </div>
  );
}
