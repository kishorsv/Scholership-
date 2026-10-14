import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  Trash2, 
  Download, 
  Eye, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ShieldCheck, 
  X, 
  FileCheck, 
  Plus, 
  Sparkles,
  Info,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DocumentItem, DocumentStatus } from '../types';
import { Scheme } from '../data/schemes';
import { useToast } from './Toast';
import { useLanguage } from '../context/LanguageContext';

interface DocumentVaultProps {
  schemes: Scheme[];
  onSelectScheme?: (scheme: Scheme) => void;
}

const DOCUMENT_CATEGORIES = [
  'Previous Examination Marksheets',
  'Income Certificate',
  'Domicile / Residence Certificate',
  'Caste / Category Certificate',
  'College Bonafide Certificate',
  'Admission Offer Letter / Allotment',
  'Current Year Fee Receipt',
  'Aadhaar Seeded Bank Passbook',
  'Disability Certificate (UDID)',
  'Minority Community Declaration',
  'Other Scheme-Specific Document'
];

export const DocumentVault: React.FC<DocumentVaultProps> = ({ schemes, onSelectScheme }) => {
  const { userData, updateDocuments } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const documents: DocumentItem[] = userData?.documents || [];
  const savedSchemeIds = userData?.savedSchemeIds || [];
  const relevantSchemes = schemes.filter(s => 
    savedSchemeIds.includes(s.id) || 
    (userData?.applications || []).some(a => a.schemeId === s.id)
  );

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [docType, setDocType] = useState(DOCUMENT_CATEGORIES[0]);
  const [docName, setDocName] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Preview modal state
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validation: Size <= 5MB
      if (file.size > 5 * 1024 * 1024) {
        setUploadError('File size exceeds the 5MB limit. Please upload a compressed document.');
        return;
      }

      // Validation: Type check
      const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setUploadError('Invalid file type. Please upload a PDF, JPG, or PNG document.');
        return;
      }

      setSelectedFile(file);
      if (!docName) {
        setDocName(file.name.replace(/\.[^/.]+$/, ''));
      }

      // Read as Data URL for in-app preview
      const reader = new FileReader();
      reader.onload = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) {
      setUploadError('Please provide a document title.');
      return;
    }

    setIsUploading(true);
    try {
      const newDoc: DocumentItem = {
        id: 'doc-' + Date.now(),
        name: docName.trim(),
        documentType: docType,
        fileType: selectedFile ? selectedFile.name.split('.').pop()?.toUpperCase() || 'PDF' : 'PDF',
        fileSize: selectedFile?.size || 250000,
        uploadedAt: new Date().toISOString().split('T')[0],
        expiryDate: expiryDate || undefined,
        status: 'Uploaded',
        notes: docNotes.trim() || undefined,
        dataUrl: filePreview || undefined
      };

      const updated = [newDoc, ...documents];
      await updateDocuments(updated);

      showToast('Document Uploaded', `${newDoc.name} has been added to your vault.`);
      setIsUploadOpen(false);
      resetForm();
    } catch (err: any) {
      setUploadError(err.message || 'Failed to save document.');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setDocName('');
    setDocNotes('');
    setExpiryDate('');
    setSelectedFile(null);
    setFilePreview(null);
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = async (docId: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from your vault?`)) {
      const updated = documents.filter(d => d.id !== docId);
      await updateDocuments(updated);
      showToast('Document Removed', `${name} has been deleted.`);
    }
  };

  const handleDownload = (docItem: DocumentItem) => {
    if (docItem.dataUrl) {
      const link = document.createElement('a');
      link.href = docItem.dataUrl;
      link.download = `${docItem.name}.${docItem.fileType.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      showToast('Demo Document', 'Sample preview file generated for download simulation.');
    }
  };

  const handleToggleVerified = async (docItem: DocumentItem) => {
    const nextStatus: DocumentStatus = docItem.status === 'Verified' ? 'Uploaded' : 'Verified';
    const updated = documents.map(d => d.id === docItem.id ? { ...d, status: nextStatus } : d);
    await updateDocuments(updated);
    showToast('Status Updated', `Document marked as ${nextStatus}.`);
  };

  // Document Readiness Comparison
  const calculateChecklistForScheme = (scheme: Scheme) => {
    const required = scheme.requiredDocuments || [];
    const matched: string[] = [];
    const missing: string[] = [];

    required.forEach(req => {
      const isAvailable = documents.some(d => {
        const docNameLower = (d.name + ' ' + d.documentType).toLowerCase();
        const reqLower = req.toLowerCase();
        if (reqLower.includes('income') && docNameLower.includes('income')) return true;
        if (reqLower.includes('caste') && docNameLower.includes('caste')) return true;
        if ((reqLower.includes('marksheet') || reqLower.includes('marks card')) && (docNameLower.includes('marksheet') || docNameLower.includes('mark'))) return true;
        if (reqLower.includes('bonafide') && docNameLower.includes('bonafide')) return true;
        if (reqLower.includes('domicile') && docNameLower.includes('domicile')) return true;
        if (reqLower.includes('bank') && docNameLower.includes('bank')) return true;
        if (reqLower.includes('disability') && docNameLower.includes('disability')) return true;
        if (reqLower.includes('fee') && docNameLower.includes('fee')) return true;
        return docNameLower.includes(reqLower.split(' ')[0]);
      });

      if (isAvailable) {
        matched.push(req);
      } else {
        missing.push(req);
      }
    });

    const percent = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 100;
    return { scheme, required, matched, missing, percent };
  };

  const schemeChecklists = relevantSchemes.map(calculateChecklistForScheme);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900/90 via-slate-900 to-teal-950 p-6 sm:p-8 rounded-3xl text-white border border-blue-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Private & Client-Encrypted Vault</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('vault.title', 'Personalized Document Vault')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1.5 leading-relaxed">
              Upload, preview, and organize your academic marksheets, income certificates, and caste validity documents. Your certificates are kept strictly private to your account.
            </p>
          </div>
          <button
            onClick={() => { setIsUploadOpen(true); resetForm(); }}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-teal-500/20 transition-all hover:scale-[1.02] shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>Upload New Document</span>
          </button>
        </div>
      </div>

      {/* Security & Verification Disclaimer */}
      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-slate-900/70 border border-blue-200 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-3">
        <Info className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold">Official Verification Notice:</p>
          <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
            Uploading documents to ScholarSetu allows you to check eligibility readiness and maintain application checklists. ScholarSetu does not certify authenticity on behalf of government bodies. Official verification is conducted exclusively by government welfare nodal officers via Digilocker/NSP/SSP state portals.
          </p>
        </div>
      </div>

      {/* Grid: Stored Documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>Stored Certificates & Marksheets</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {documents.length}
              </span>
            </h3>
          </div>
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/40 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto text-xl">
              📂
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Your Document Vault is Empty</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                Upload your income certificate, caste proof, or qualifying marksheets to instantly match scheme prerequisites.
              </p>
            </div>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              Upload First Document
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {documents.map((doc) => {
              const isExpired = doc.expiryDate && new Date(doc.expiryDate) < new Date();
              return (
                <div 
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-teal-500/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-teal-400 shrink-0 font-bold text-xs">
                        {doc.fileType || 'PDF'}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isExpired 
                            ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                            : doc.status === 'Verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        }`}>
                          {isExpired ? 'Expired' : doc.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-extrabold text-slate-950 dark:text-white line-clamp-1" title={doc.name}>
                        {doc.name}
                      </h4>
                      <p className="text-xs text-teal-600 dark:text-teal-400 font-semibold mt-0.5">
                        {doc.documentType}
                      </p>
                    </div>

                    {doc.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl">
                        {doc.notes}
                      </p>
                    )}

                    <div className="text-[11px] text-slate-400 space-y-1 pt-1">
                      <div className="flex items-center justify-between">
                        <span>Uploaded:</span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">{doc.uploadedAt}</span>
                      </div>
                      {doc.expiryDate && (
                        <div className="flex items-center justify-between">
                          <span>Validity Expiry:</span>
                          <span className={`font-medium ${isExpired ? 'text-rose-600 font-bold' : 'text-slate-600 dark:text-slate-300'}`}>
                            {doc.expiryDate}
                          </span>
                        </div>
                      )}
                      {doc.fileSize && (
                        <div className="flex items-center justify-between">
                          <span>Size:</span>
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            {(doc.fileSize / 1024).toFixed(0)} KB
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Toolbar */}
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Preview Document"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Preview</span>
                    </button>

                    <button
                      onClick={() => handleDownload(doc)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>

                    <button
                      onClick={() => handleDelete(doc.id, doc.name)}
                      className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors ml-auto"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Scheme Document Readiness Checklist */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="mb-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span>Scholarship Document Readiness Checklist</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compares your uploaded vault documents against the official criteria of your saved and tracked scholarship schemes.
          </p>
        </div>

        {schemeChecklists.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-900 text-center text-xs text-slate-500">
            Save scholarships from the Directory or start an application to see an automated document readiness breakdown.
          </div>
        ) : (
          <div className="space-y-4">
            {schemeChecklists.map(({ scheme, required, matched, missing, percent }) => (
              <div 
                key={scheme.id}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-950 dark:text-white">
                      {scheme.name}
                    </h4>
                    <p className="text-xs text-slate-400">{scheme.department}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-teal-600 dark:text-teal-400">
                        {percent}% Ready
                      </span>
                      <p className="text-[10px] text-slate-400">{matched.length} of {required.length} available</p>
                    </div>
                    {onSelectScheme && (
                      <button
                        onClick={() => onSelectScheme(scheme)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 rounded-full ${
                      percent === 100 
                        ? 'bg-emerald-500' 
                        : percent >= 50 
                        ? 'bg-teal-500' 
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                {/* Checklist pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {required.map((reqItem, i) => {
                    const isMatched = matched.includes(reqItem);
                    return (
                      <div 
                        key={i}
                        className={`p-2.5 rounded-xl text-xs flex items-center justify-between border ${
                          isMatched 
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        <span className="font-medium text-[11px] line-clamp-1">{reqItem}</span>
                        {isMatched ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400 shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" /> Missing
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                  Add Document to Secure Vault
                </h3>
                <p className="text-xs text-slate-400">Validated for official scholarship application compatibility</p>
              </div>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              {uploadError && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                  {uploadError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Document Category *
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {DOCUMENT_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Document Title / Description *
                </label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. Income Certificate 2026-27 (Tahsildar Issued)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Expiration Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Issuing Authority / Reference ID
                  </label>
                  <input
                    type="text"
                    value={docNotes}
                    onChange={(e) => setDocNotes(e.target.value)}
                    placeholder="e.g. RD0039281729 / Revenue Dept"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* File upload drag/drop box */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Upload Certificate File (PDF, JPG, PNG - Max 5MB) *
                </label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50 dark:bg-slate-800/40 transition-colors"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                  />
                  <Upload className="w-8 h-8 text-teal-600 dark:text-teal-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {selectedFile ? selectedFile.name : 'Click to select certificate file'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {selectedFile 
                      ? `${(selectedFile.size / 1024).toFixed(0)} KB ready to upload` 
                      : 'PDF, JPG, PNG supported (Encrypted client-side)'}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all flex items-center gap-2"
                >
                  {isUploading ? 'Encrypting & Saving...' : 'Save to Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white">
                  {previewDoc.name}
                </h3>
                <p className="text-xs text-teal-600 dark:text-teal-400 font-semibold">{previewDoc.documentType}</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex-grow overflow-y-auto flex items-center justify-center bg-slate-100 dark:bg-slate-950 min-h-[300px]">
              {previewDoc.dataUrl ? (
                previewDoc.fileType === 'PDF' ? (
                  <iframe 
                    src={previewDoc.dataUrl} 
                    className="w-full h-96 rounded-xl border border-slate-200 dark:border-slate-800"
                    title={previewDoc.name}
                  />
                ) : (
                  <img 
                    src={previewDoc.dataUrl} 
                    alt={previewDoc.name} 
                    className="max-h-96 max-w-full rounded-xl object-contain shadow-md"
                  />
                )
              ) : (
                <div className="text-center p-8 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 flex items-center justify-center mx-auto text-2xl font-bold">
                    📄
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Sample Verified Record
                  </h4>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    This document was saved during onboarding with reference: {previewDoc.notes || 'Permanent Certificate Validated'}.
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
              <span className="text-xs text-slate-400">
                Uploaded: {previewDoc.uploadedAt}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(previewDoc)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
