import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { getDynamicGuidance } from '../../utils/guidance';

export const ResultsTable = ({ results }) => {
  const [expandedRow, setExpandedRow] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  const filteredResults = results.filter(r => {
    if (filter === 'HIGH') return r.risk_level === 'HIGH';
    if (filter === 'LOW') return r.risk_level === 'LOW';
    return true;
  });

  const totalPages = Math.ceil(filteredResults.length / rowsPerPage);
  const paginatedResults = filteredResults.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const toggleRow = (index) => {
    setExpandedRow(expandedRow === index ? null : index);
  };

  // Reset page when filter changes
  const handleFilterChange = (f) => {
    setFilter(f);
    setCurrentPage(1);
    setExpandedRow(null);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-default)] pb-2">
        {['ALL', 'HIGH', 'LOW'].map(f => (
          <button
            key={f}
            onClick={() => handleFilterChange(f)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
              filter === f 
                ? 'bg-[var(--text-primary)] text-white' 
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {f === 'ALL' ? 'Show All' : `${f} Risk Only`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="border border-[var(--border-default)] rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-[60px_1fr_80px_120px_150px_200px_100px] gap-4 p-4 bg-[var(--bg-subtle)] border-b border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          <div>#</div>
          <div>Patient Info</div>
          <div>Age</div>
          <div>Risk %</div>
          <div>Risk Level</div>
          <div>Top Factor</div>
          <div>Action</div>
        </div>
        
        <div className="flex flex-col">
          {paginatedResults.map((row, pageIdx) => {
            const absoluteIdx = (currentPage - 1) * rowsPerPage + pageIdx;
            return (
            <div key={absoluteIdx} className="flex flex-col border-b border-[var(--border-default)] last:border-0">
              <div 
                onClick={() => toggleRow(absoluteIdx)}
                className="grid grid-cols-[60px_1fr_80px_120px_150px_200px_100px] gap-4 p-4 items-center hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <div className="text-sm font-medium text-[var(--text-muted)]">{absoluteIdx + 1}</div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Patient #{absoluteIdx + 1}</div>
                <div className="text-sm text-[var(--text-secondary)]">{row.input_values?.age || '-'}</div>
                
                {/* Risk Bar */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium w-8">{(row.probability * 100).toFixed(1)}</span>
                  <div className="w-12 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div 
                      className={`h-full ${row.risk_level === 'HIGH' ? 'bg-[var(--risk-high)]' : 'bg-[var(--brand-primary)]'}`}
                      style={{ width: `${row.probability * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <Badge variant={row.risk_level === 'HIGH' ? 'dangerSolid' : 'successSolid'}>
                    {row.risk_level === 'HIGH' ? 'High Risk' : 'Low Risk'}
                  </Badge>
                </div>
                
                <div className="text-sm text-[var(--text-secondary)] capitalize">
                  {row.top_factor ? row.top_factor.replace(/_/g, ' ') : '-'}
                </div>

                <div className="text-[var(--brand-primary)]">
                  {expandedRow === absoluteIdx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {/* Expanded Area */}
              <AnimatePresence>
                {expandedRow === absoluteIdx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-[var(--bg-subtle)] px-4"
                  >
                    <div className="py-4 border-t border-[var(--border-default)]/50">
                      <h4 className="text-xs font-semibold uppercase text-[var(--text-secondary)] mb-3">Full Lab Profile</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-2 gap-x-4">
                        {Object.entries(row.input_values || {}).map(([key, val]) => (
                          <div key={key} className="flex justify-between text-sm">
                            <span className="text-[var(--text-muted)] capitalize">{key.replace(/_/g, ' ')}</span>
                            <span className="font-medium text-[var(--text-primary)]">{val}</span>
                          </div>
                        ))}
                      </div>

                      {/* Clinical & Lifestyle Guidance */}
                      <div className="mt-6 border-t border-[var(--border-default)]/50 pt-4">
                        <h4 className="text-xs font-semibold uppercase text-[var(--text-secondary)] mb-3">Recommendations</h4>
                        {(() => {
                          const guidance = getDynamicGuidance(row.risk_level, row.top_factor);
                          return row.risk_level === 'HIGH' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <span className="text-xs font-bold text-[var(--risk-high)] block mb-1">Clinical Guidance</span>
                                <ul className="text-xs text-[var(--text-secondary)] list-disc pl-4 space-y-1">
                                  {guidance.clinical.map((g, i) => <li key={i}>{g}</li>)}
                                </ul>
                              </div>
                              <div>
                                <span className="text-xs font-bold text-[var(--text-primary)] block mb-1">Lifestyle Guidance</span>
                                <ul className="text-xs text-[var(--text-secondary)] list-disc pl-4 space-y-1">
                                  {guidance.lifestyle.map((g, i) => <li key={i}>{g}</li>)}
                                </ul>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span className="text-xs font-bold text-[var(--risk-low)] block mb-1">Preventive Care</span>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <ul className="text-xs text-[var(--text-secondary)] list-disc pl-4 space-y-1">
                                    {guidance.clinical.map((g, i) => <li key={i}>{g}</li>)}
                                  </ul>
                                </div>
                                <div>
                                  <ul className="text-xs text-[var(--text-secondary)] list-disc pl-4 space-y-1">
                                    {guidance.lifestyle.map((g, i) => <li key={i}>{g}</li>)}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            );
          })}
          {filteredResults.length === 0 && (
            <div className="p-8 text-center text-[var(--text-secondary)]">
              No patients match the selected filter.
            </div>
          )}
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-[var(--bg-subtle)] border-t border-[var(--border-default)]">
            <div className="text-sm text-[var(--text-secondary)]">
              Showing <span className="font-medium text-[var(--text-primary)]">{(currentPage - 1) * rowsPerPage + 1}</span> to <span className="font-medium text-[var(--text-primary)]">{Math.min(currentPage * rowsPerPage, filteredResults.length)}</span> of <span className="font-medium text-[var(--text-primary)]">{filteredResults.length}</span> results
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm font-medium rounded-md border border-[var(--border-default)] bg-white text-[var(--text-primary)] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm font-medium rounded-md border border-[var(--border-default)] bg-white text-[var(--text-primary)] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
