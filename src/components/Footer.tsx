import React from 'react';
import { GraduationCap, ShieldAlert, Heart, ExternalLink, ShieldCheck, Lock, Globe2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80 pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-700 to-teal-600 flex items-center justify-center text-white shadow-md">
                <GraduationCap className="w-5 h-5 text-teal-300" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Scholar<span className="text-teal-400">Setu</span> AI
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              India's intelligent scholarship and welfare scheme eligibility discovery platform. Connecting students with verified government support without confusion or data risk.
            </p>

            <div className="flex items-center gap-2 text-xs text-teal-400 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Grounded in Official Ministry Notifications</span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Platform Features
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#directory" className="hover:text-teal-400 transition-colors">
                  Scheme & Scholarship Directory
                </a>
              </li>
              <li>
                <a href="#eligibility" className="hover:text-teal-400 transition-colors">
                  Eligibility Assessment Engine
                </a>
              </li>
              <li>
                <a href="#tracker" className="hover:text-teal-400 transition-colors">
                  Application Tracker (Firestore)
                </a>
              </li>
              <li>
                <a href="#ai-assistant" className="hover:text-teal-400 transition-colors">
                  Setu AI Contextual Advisor
                </a>
              </li>
              <li>
                <a href="#dashboard" className="hover:text-teal-400 transition-colors">
                  Student Control Center
                </a>
              </li>
            </ul>
          </div>

          {/* Official Government Portals */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Official Portals
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a 
                  href="https://scholarships.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>National Scholarship Portal (NSP)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://ssp.karnataka.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>Karnataka State Scholarship Portal (SSP)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.myscheme.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>myScheme (National Platform)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://scholarship.up.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>UP Dashmottar Scholarship Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://mahadbt.maharashtra.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>Maharashtra MahaDBT Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://pmsonline.bih.nic.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>Bihar Post Matric Portal (PMS)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a 
                  href="https://svmcm.wbhed.gov.in" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-teal-400 transition-colors flex items-center gap-1.5"
                >
                  <span>West Bengal SVMCM Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

          {/* Transparency & Disclaimer */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Transparency & Public Trust
            </h3>
            <p className="text-xs leading-relaxed text-slate-400 mb-3">
              ScholarSetu AI provides deterministic eligibility checks and document guidance. We do not claim government affiliation or guarantee sanction of benefits. Final decisions rest solely with the respective government departments.
            </p>
            <div className="pt-2 border-t border-slate-900">
              <span className="text-[11px] font-bold text-slate-300 block mb-1.5">Indian Languages Supported:</span>
              <div className="flex flex-wrap gap-1 text-[10px] text-teal-400">
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">English</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">हिन्दी</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">ಕನ್ನಡ</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">తెలుగు</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">தமிழ்</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">मराठी</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">বাংলা</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal Strip & Developer Signature */}
        <div className="border-t border-slate-900 pt-8 flex flex-col items-center justify-center text-center space-y-4">
          
          {/* Centered Clean Signature Pill */}
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-slate-300 shadow-xs hover:border-teal-500/40 transition-colors">
            <GraduationCap className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="font-semibold tracking-wide text-slate-200">
              © 2026 ScholarSetu AI | Developed by Kishor SV
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 text-xs text-slate-400">
            <span className="hover:text-teal-400 transition-colors cursor-pointer">Privacy Principles</span>
            <span className="hover:text-teal-400 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-teal-400 transition-colors cursor-pointer">Document Vault Security</span>
            <span className="hover:text-teal-400 transition-colors cursor-pointer">Official Portal Verification</span>
          </div>

          <p className="text-[11px] text-slate-500 max-w-lg leading-relaxed">
            Empowering students across India with genuine official scholarships and educational welfare schemes.
          </p>
        </div>

      </div>
    </footer>
  );
};
