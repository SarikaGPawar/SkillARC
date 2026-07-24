"use client";
import React, { useState } from 'react';
import { X, Plus, Trash2, FileText, CheckCircle, FileCode, Book, Calendar, Save } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { AssignmentItem, QuizQuestion, TestCase } from '../context/AppContext';

interface Props {
  assignment: AssignmentItem;
  onClose: () => void;
  readOnly?: boolean;
}

export function AssignmentDetailModal({ assignment, onClose, readOnly = false }: Props) {
  const { updateAssignment } = useAppContext();
  
  const isPastDue = assignment.dueDate ? new Date(assignment.dueDate) < new Date() : false;
  const effectiveReadOnly = readOnly || isPastDue;

  const [title, setTitle] = useState(assignment.title);
  const [description, setDescription] = useState(assignment.description ?? '');
  const [dueDate, setDueDate] = useState(assignment.dueDate ?? '');
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    assignment.questions ? JSON.parse(JSON.stringify(assignment.questions)) : []
  );
  const [testCases, setTestCases] = useState<TestCase[]>(
    assignment.testCases ? JSON.parse(JSON.stringify(assignment.testCases)) : []
  );
  const [language, setLanguage] = useState(assignment.language ?? 'python');
  const [maxScore, setMaxScore] = useState(assignment.maxScore ?? 100);
  const [attachmentFiles, setAttachmentFiles] = useState<any[]>(
    assignment.files ? JSON.parse(JSON.stringify(assignment.files)) : []
  );
  const [fileError, setFileError] = useState<string>('');

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    if (!e.target.files) return;
    
    const filesArray = Array.from(e.target.files);
    const validFiles = [];
    
    for (const f of filesArray) {
      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
      const extension = f.name.split('.').pop()?.toLowerCase();
      const validExts = ['pdf', 'png', 'jpg', 'jpeg'];
      
      if (!validTypes.includes(f.type) && !validExts.includes(extension || '')) {
        setFileError('Unsupported file type. Please upload a PDF, JPG, JPEG, or PNG file.');
        return;
      }
      
      if (f.size > MAX_FILE_SIZE) {
        setFileError(`File ${f.name} exceeds the maximum size limit of 10MB.`);
        return;
      }
      
      if (f.type === 'application/pdf' || extension === 'pdf') {
        const isValidPdf = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const arr = new Uint8Array(e.target?.result as ArrayBuffer).subarray(0, 5);
            let header = '';
            for (let i = 0; i < arr.length; i++) {
              header += String.fromCharCode(arr[i]);
            }
            resolve(header === '%PDF-');
          };
          reader.onerror = () => resolve(false);
          reader.readAsArrayBuffer(f.slice(0, 5));
        });
        
        if (!isValidPdf) {
          setFileError(`File ${f.name} is a corrupted or invalid PDF.`);
          return;
        }
      }
      
      validFiles.push(f);
    }
    
    const readFiles = await Promise.all(validFiles.map(f => {
      return new Promise<any>((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve({ name: f.name, data: ev.target?.result });
        reader.readAsDataURL(f);
      });
    }));
    
    setAttachmentFiles(prev => [...prev, ...readFiles]);
  };

  const handleSave = () => {
    updateAssignment(assignment.id, {
      title,
      description,
      dueDate,
      maxScore,
      ...(assignment.type === 'Quiz' ? { questions } : {}),
      ...(assignment.type === 'Coding Assignment' ? { testCases, language } : {}),
      files: attachmentFiles
    });
    onClose();
  };

  const typeConfig = {
    'Assignment': { icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
    'Quiz': { icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-100' },
    'Coding Assignment': { icon: FileCode, color: 'text-blue-600', bg: 'bg-blue-100' },
    'Material': { icon: Book, color: 'text-amber-600', bg: 'bg-amber-100' },
  };
  const cfg = typeConfig[assignment.type] ?? typeConfig['Assignment'];
  const Icon = cfg.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${cfg.bg} ${cfg.color} flex items-center justify-center`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{assignment.type}</span>
              <p className="text-sm font-semibold text-gray-800">
                {readOnly ? 'View Details' : 'Edit Details'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning if editing restricted */}
        {!readOnly && isPastDue && (
          <div className="mx-6 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm flex items-start gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
            <p>
              <span className="font-semibold">Editing Restricted:</span> This assignment has passed its due date. Modifying it is not allowed to prevent corrupting existing submissions.
            </p>
          </div>
        )}

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Title + Due Date */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                disabled={effectiveReadOnly}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900"
              />
            </div>
            {assignment.type !== 'Material' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  disabled={effectiveReadOnly}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900"
                />
              </div>
            )}
          </div>

          {/* Max Score */}
          {assignment.type !== 'Material' && (
            <div className="w-40">
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
              <input
                type="number"
                value={maxScore}
                onChange={e => setMaxScore(Number(e.target.value))}
                disabled={effectiveReadOnly}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          )}

          {/* --- Assignment fields --- */}
          {(assignment.type === 'Assignment' || assignment.type === 'Material') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {assignment.type === 'Material' ? 'Description' : 'Instructions / Questions'}
              </label>
              <textarea
                rows={6}
                value={description}
                onChange={e => setDescription(e.target.value)}
                disabled={effectiveReadOnly}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-gray-800"
              />
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Attachments
                </label>
                {!effectiveReadOnly && (
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                  />
                )}
                {fileError && <p className="text-sm text-red-600 mt-2">{fileError}</p>}
                {attachmentFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {attachmentFiles.map((f, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                        <span className="text-sm text-gray-800 flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                          {typeof f === 'string' ? f : f.name}
                        </span>
                        {!effectiveReadOnly && (
                          <button type="button" onClick={() => setAttachmentFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-600 p-1 flex-shrink-0">
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        {effectiveReadOnly && (
                          <a href={typeof f === 'string' ? f : f.data} download={typeof f === 'string' ? 'attachment' : f.name} className="text-indigo-600 hover:underline text-sm font-medium">Download</a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* --- Quiz fields --- */}
          {assignment.type === 'Quiz' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-800">Quiz Questions</h4>
                <span className="text-xs text-gray-500">{questions.length} question{questions.length !== 1 ? 's' : ''}</span>
              </div>
              {questions.map((q, qi) => (
                <div key={qi} className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-1">
                      {qi + 1}
                    </span>
                    <input
                      type="text"
                      value={q.q}
                      onChange={e => {
                        const nq = [...questions];
                        nq[qi] = { ...nq[qi], q: e.target.value };
                        setQuestions(nq);
                      }}
                      disabled={effectiveReadOnly}
                      placeholder="Question text"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-indigo-500 outline-none text-gray-800"
                    />
                    {!effectiveReadOnly && (
                      <button
                        type="button"
                        onClick={() => setQuestions(questions.filter((_, i) => i !== qi))}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="pl-9 space-y-2">
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`q-${qi}-ans`}
                          checked={q.answer === oi}
                          disabled={effectiveReadOnly}
                          onChange={() => {
                            const nq = [...questions];
                            nq[qi] = { ...nq[qi], answer: oi };
                            setQuestions(nq);
                          }}
                          className="accent-indigo-600 flex-shrink-0"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={e => {
                            const nq = [...questions];
                            const opts = [...nq[qi].options];
                            opts[oi] = e.target.value;
                            nq[qi] = { ...nq[qi], options: opts };
                            setQuestions(nq);
                          }}
                          disabled={effectiveReadOnly}
                          placeholder={`Option ${oi + 1}`}
                          className={`flex-1 border rounded-lg px-3 py-1.5 text-sm outline-none ${
                            q.answer === oi
                              ? 'border-green-400 bg-green-50 text-green-800'
                              : 'border-gray-300 focus:border-indigo-400'
                          }`}
                        />
                        {!effectiveReadOnly && q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              const nq = [...questions];
                              const opts = nq[qi].options.filter((_, i) => i !== oi);
                              nq[qi] = { ...nq[qi], options: opts, answer: Math.min(nq[qi].answer, opts.length - 1) };
                              setQuestions(nq);
                            }}
                            className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    {!effectiveReadOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          const nq = [...questions];
                          nq[qi] = { ...nq[qi], options: [...nq[qi].options, ''] };
                          setQuestions(nq);
                        }}
                        className="text-xs text-indigo-600 font-medium hover:underline flex items-center mt-1"
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add Option
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {!effectiveReadOnly && (
                <button
                  type="button"
                  onClick={() => setQuestions([...questions, { q: '', options: ['', ''], answer: 0 }])}
                  className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-indigo-300 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Question
                </button>
              )}
            </div>
          )}

          {/* --- Coding fields --- */}
          {assignment.type === 'Coding Assignment' && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Problem Statement</label>
                <textarea
                  rows={6}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  disabled={effectiveReadOnly}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-gray-800"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Allowed Language</label>
                <select
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  disabled={effectiveReadOnly}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="all">All Languages</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C / C++</option>
                  <option value="web">HTML / CSS / JS</option>
                </select>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-800 text-sm">Test Cases</h4>
                  <span className="text-xs text-gray-500">{testCases.length} test case{testCases.length !== 1 ? 's' : ''}</span>
                </div>
                {testCases.map((tc, i) => (
                  <div key={i} className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <label className="text-xs text-gray-500 font-medium">Input</label>
                      <input
                        type="text"
                        value={tc.input}
                        onChange={e => {
                          const ntc = [...testCases];
                          ntc[i] = { ...ntc[i], input: e.target.value };
                          setTestCases(ntc);
                        }}
                        disabled={effectiveReadOnly}
                        className="w-full mt-1 border border-gray-300 rounded px-2 py-1.5 text-sm font-mono focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="relative">
                      <label className="text-xs text-gray-500 font-medium">Expected Output</label>
                      <input
                        type="text"
                        value={tc.output}
                        onChange={e => {
                          const ntc = [...testCases];
                          ntc[i] = { ...ntc[i], output: e.target.value };
                          setTestCases(ntc);
                        }}
                        disabled={effectiveReadOnly}
                        className="w-full mt-1 border border-gray-300 rounded px-2 py-1.5 text-sm font-mono focus:ring-indigo-500 outline-none pr-8"
                      />
                      {!effectiveReadOnly && (
                        <button
                          type="button"
                          onClick={() => setTestCases(testCases.filter((_, idx) => idx !== i))}
                          className="absolute right-1 top-6 p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {!effectiveReadOnly && (
                  <button
                    type="button"
                    onClick={() => setTestCases([...testCases, { input: '', output: '' }])}
                    className="text-xs text-indigo-600 font-medium hover:underline flex items-center"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Test Case
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          {!effectiveReadOnly && (
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
