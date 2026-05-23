import React, { useState, useEffect } from "react";
import { JAVA_FILES, MYSQL_SCHEMA, MYSQL_ADVANCED, SEED_DATA, NETBEANS_SETUP, CodeFile } from "../data/javaSourceData";
import { Play, Database, FileCode, CheckSquare, Terminal, Copy, Check, Info, HelpCircle } from "lucide-react";

export default function DeveloperPortal() {
  const [activeTab, setActiveTab] = useState<"java" | "sql" | "console" | "guide">("java");
  const [selectedJavaFile, setSelectedJavaFile] = useState<CodeFile>(JAVA_FILES[0]);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  
  // Console state
  const [customQuery, setCustomQuery] = useState<string>("SELECT * FROM Users");
  const [sqlResult, setSqlResult] = useState<{ columns: string[]; rows: any[] } | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [loadingQuery, setLoadingQuery] = useState<boolean>(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const runPresetQuery = (query: string) => {
    setCustomQuery(query);
    executeSQLStatement(query);
  };

  const executeSQLStatement = async (queryToRun: string) => {
    setLoadingQuery(true);
    setSqlError(null);
    setSqlResult(null);
    try {
      const response = await fetch("/api/db/run-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: queryToRun })
      });
      const data = await response.json();
      if (!response.ok) {
        setSqlError(data.error || "Execution terminated unexpectedly.");
      } else {
        setSqlResult(data);
      }
    } catch (err: any) {
      setSqlError(err.message || "Fail to connect to full-stack SQL processor.");
    } finally {
      setLoadingQuery(false);
    }
  };

  useEffect(() => {
    if (activeTab === "console" && !sqlResult) {
      executeSQLStatement("SELECT * FROM Users");
    }
  }, [activeTab]);

  return (
    <div className="w-full max-w-7xl mx-auto rounded-2xl border border-blue-100 bg-white shadow-xl overflow-hidden font-sans my-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-700">
        <div>
          <span className="bg-blue-500 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded mr-2">Viva Playground</span>
          <h1 className="text-2xl font-bold mt-1 text-white">Smart Skill Swap - Developer Hub</h1>
          <p className="text-xs text-slate-300 mt-1">MySQL Database Tables (3NF), Advanced Triggers, ACID Transactions, and Java Swing Source Codes</p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 mt-4 md:mt-0">
          <Terminal size={14} className="text-blue-400" />
          <span className="text-xs font-mono text-slate-200">MySQL Server Status: Connected Localhost</span>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 bg-slate-50 overflow-x-auto">
        <button
          onClick={() => setActiveTab("java")}
          className={`flex items-center space-x-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "java" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <FileCode size={16} />
          <span>Java Swing Source Codes</span>
        </button>
        <button
          onClick={() => setActiveTab("sql")}
          className={`flex items-center space-x-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "sql" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Database size={16} />
          <span>MySQL Relational DDL & Triggers</span>
        </button>
        <button
          onClick={() => setActiveTab("console")}
          className={`flex items-center space-x-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "console" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <Terminal size={16} />
          <span className="flex items-center">
            Live SQL terminal Command
            <span className="ml-1.5 px-1 bg-red-100 text-red-700 text-[9px] rounded-full font-mono uppercase font-bold px-1.5">Interactive</span>
          </span>
        </button>
        <button
          onClick={() => setActiveTab("guide")}
          className={`flex items-center space-x-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "guide" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          <CheckSquare size={16} />
          <span>NetBeans IDE Setup Instructions</span>
        </button>
      </div>

      {/* Content Canvas */}
      <div className="p-6 bg-white min-h-[480px]">
        
        {/* Tab 1: Java swing code view */}
        {activeTab === "java" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar list items */}
            <div className="lg:col-span-1 space-y-2 border-r border-gray-100 pr-4">
              <span className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">Class Packages (NetBeans)</span>
              {JAVA_FILES.map((file) => (
                <button
                  key={file.name}
                  onClick={() => setSelectedJavaFile(file)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between ${
                    selectedJavaFile.name === file.name
                      ? "bg-blue-50 border-blue-200 text-blue-700"
                      : "bg-white hover:bg-gray-50 border-gray-100 text-gray-600"
                  }`}
                >
                  <span className="truncate">{file.name}</span>
                  <FileCode size={14} className={selectedJavaFile.name === file.name ? "text-blue-500" : "text-gray-300"} />
                </button>
              ))}
            </div>

            {/* Code Box Area */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div>
                  <h3 className="font-bold text-gray-900 text-base flex items-center">
                    <span className="font-mono text-blue-600 bg-blue-100 text-xs px-2 py-0.5 rounded mr-2">CODE</span>
                    {selectedJavaFile.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{selectedJavaFile.description}</p>
                </div>
                <button
                  onClick={() => handleCopy(selectedJavaFile.content)}
                  className="mt-3 sm:mt-0 flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-gray-100 text-gray-700 active:bg-gray-200 rounded-lg text-xs font-semibold border border-gray-200 shadow-sm transition-all self-end"
                >
                  {copiedText ? (
                    <>
                      <Check size={14} className="text-emerald-500" />
                      <span className="text-emerald-600 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} className="text-gray-400" />
                      <span>Copy Java Source</span>
                    </>
                  )}
                </button>
              </div>

              {/* Code Editor Frame */}
              <div className="relative rounded-xl border border-slate-200 bg-slate-950 p-4 overflow-hidden shadow-inner">
                <div className="absolute top-2.5 right-4 flex space-x-1.5 opacity-60">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                </div>
                <pre className="overflow-auto text-[13px] text-slate-100 font-mono leading-relaxed max-h-[480px] p-2">
                  <code>{selectedJavaFile.content}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: MySQL Schema view */}
        {activeTab === "sql" && (
          <div className="space-y-6">
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 text-amber-900 flex items-start space-x-3 text-sm leading-relaxed">
              <Info className="text-amber-500 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="font-semibold block text-amber-950 mb-0.5">Database Constraints & Normalization (3NF)</strong>
                This SQL script implements primary keys, custom auto-increment counters, strict not-null parameters, and cascading foreign keys. Junction tables like <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-xs">User_Skills</code> eliminate redundant multi-value columns, putting our schema fully in **Third Normal Form (3NF)** suitable for direct database integration.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Box 1 DDL SCHEMA */}
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-slate-100 px-4 py-2.5 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-slate-800 flex items-center">
                    <Database size={14} className="text-blue-500 mr-2" />
                    1. Re-runable MySQL Schema definition (DDL)
                  </span>
                  <button
                    onClick={() => handleCopy(MYSQL_SCHEMA)}
                    className="p-1 hover:bg-white hover:text-blue-600 rounded text-slate-500 transition-colors"
                    title="Copy full schema"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-900 p-4">
                  <pre className="overflow-auto text-[11px] text-emerald-400 font-mono max-h-[360px]">
                    <code>{MYSQL_SCHEMA}</code>
                  </pre>
                </div>
              </div>

              {/* Box 2 Advanced Logic */}
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-slate-100 px-4 py-2.5 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-slate-800 flex items-center">
                    <Play size={14} className="text-emerald-500 mr-2" />
                    2. Advanced DBMS triggers, procedures & transactions
                  </span>
                  <button
                    onClick={() => handleCopy(MYSQL_ADVANCED)}
                    className="p-1 hover:bg-white hover:text-blue-600 rounded text-slate-500 transition-colors"
                    title="Copy Advanced features code"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-900 p-4">
                  <pre className="overflow-auto text-[11px] text-amber-300 font-mono max-h-[360px]">
                    <code>{MYSQL_ADVANCED}</code>
                  </pre>
                </div>
              </div>
            </div>

            {/* SEED DATA VIEW */}
            <div className="space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-extrabold text-gray-400 tracking-wider uppercase">Sample Table Data Seeds</h4>
                <button
                  onClick={() => handleCopy(SEED_DATA)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center"
                >
                  <Copy size={12} className="mr-1" /> Copy Seed Scripts
                </button>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <pre className="overflow-auto text-[11px] text-gray-600 font-mono max-h-[140px]">
                  <code>{SEED_DATA}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Interactive Console */}
        {activeTab === "console" && (
          <div className="space-y-6">
            <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100 text-blue-900 flex items-start space-x-3 text-sm">
              <Terminal className="text-blue-500 shrink-0 mt-0.5" size={18} />
              <div>
                <strong className="font-semibold block text-blue-950 mb-0.5">Interactive Multi-table Query Compiler Terminal</strong>
                This custom shell emulates standard SQL commands against our live full-stack database. Try choosing from the optimized viva presets below, or write custom relational commands like <code className="bg-blue-100 font-mono text-xs px-1 rounded text-blue-800">SELECT * FROM Skills</code> or join queries. Perfect for demonstrating live querying outcomes!
              </div>
            </div>

            {/* Query presets bank */}
            <div className="space-y-2">
              <span className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">Evaluation Board Query Presets (Click to Execute):</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => runPresetQuery("SELECT * FROM Users")}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-mono font-medium transition-all"
                >
                  SELECT * FROM Users;
                </button>
                <button
                  onClick={() => runPresetQuery("SELECT * FROM Skills")}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-mono font-medium transition-all"
                >
                  SELECT * FROM Skills;
                </button>
                <button
                  onClick={() => runPresetQuery("SELECT * FROM Sessions JOIN Users ON Sessions.mentor_id = Users.id")}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-mono font-medium transition-all"
                >
                  SELECT * FROM Sessions JOIN Users;
                </button>
                <button
                  onClick={() => runPresetQuery("SELECT * FROM Feedback")}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-mono font-medium transition-all"
                >
                  SELECT * FROM Feedback;
                </button>
                <button
                  onClick={() => runPresetQuery("BEGIN TRANSACTION; -- Emulate ACID safeguards")}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 hover:border-blue-200 rounded-lg text-xs font-mono font-medium transition-all"
                >
                  Test ACID Transaction
                </button>
              </div>
            </div>

            {/* Input Line */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-gray-700">Write Custom SQL Command:</label>
                {loadingQuery && <span className="text-xs text-blue-600 animate-pulse font-medium">Processing queries against dataset...</span>}
              </div>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && executeSQLStatement(customQuery)}
                  className="flex-1 bg-slate-900 border border-slate-700 text-emerald-400 font-mono text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                  placeholder="SELECT * FROM Users;"
                />
                <button
                  onClick={() => executeSQLStatement(customQuery)}
                  disabled={loadingQuery}
                  className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 text-white font-bold px-6 py-3 rounded-xl shadow transition-colors flex items-center space-x-2 shrink-0 text-sm"
                >
                  <Terminal size={16} />
                  <span>Execute SQL</span>
                </button>
              </div>
            </div>

            {/* Console Screen logs */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-slate-500 font-mono ml-2">Console Output Shell - SmartSkillSwapDB</span>
                </div>
              </div>

              {/* Data Table View */}
              {sqlResult && (
                <div className="overflow-x-auto select-all max-h-[340px]">
                  {sqlResult.rows.length === 0 ? (
                    <div className="text-slate-400 font-mono text-center py-6 text-sm">
                      Query executed successfully. Empty set (0 rows).
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse font-mono text-xs text-slate-200">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 uppercase font-bold">
                          {sqlResult.columns.map((col, idx) => (
                            <th key={idx} className="p-2.5 border-r border-slate-900">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sqlResult.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="border-b border-slate-900 hover:bg-slate-900/40 text-emerald-300">
                            {sqlResult.columns.map((col, colIdx) => (
                              <td key={colIdx} className="p-2.5 border-r border-slate-900">
                                {Array.isArray(row[col]) ? JSON.stringify(row[col]) : String(row[col] ?? "NULL")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div className="text-[10px] text-slate-500 font-mono mt-3 text-right">
                    Result set size: {sqlResult.rows.length} rows returned.
                  </div>
                </div>
              )}

              {/* Error messages */}
              {sqlError && (
                <div className="bg-red-950/40 border border-red-900 rounded-lg p-4 text-red-400 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                  ⚠️ DBMS RUNTIME ERROR: {sqlError}
                </div>
              )}

              {!sqlResult && !sqlError && (
                <div className="text-slate-500 font-mono text-center py-10 text-xs">
                  Run standard SELECT commands or click matching presets above to show tables.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Guide Setup */}
        {activeTab === "guide" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
                <span className="text-sm font-bold text-gray-800 flex items-center">
                  <CheckSquare size={16} className="text-blue-500 mr-2" />
                  NetBeans IDE Step-by-Step Viva Compile Guide
                </span>
                <button
                  onClick={() => handleCopy(NETBEANS_SETUP)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center space-x-1"
                >
                  <Copy size={13} />
                  <span>Copy Clean Guide Text</span>
                </button>
              </div>
              <div className="rounded-xl border border-gray-200 bg-slate-950 p-5 shadow-inner">
                <pre className="overflow-auto text-[11.5px] text-amber-200 font-mono leading-relaxed max-h-[480px]">
                  <code>{NETBEANS_SETUP}</code>
                </pre>
              </div>
            </div>

            {/* Checklist panels for viva */}
            <div className="space-y-6">
              <div className="p-5 border border-blue-100 rounded-xl bg-blue-50/40 space-y-4 text-sm leading-relaxed">
                <h4 className="font-bold text-blue-950 flex items-center">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center mr-2">Q&A</span>
                  Viva Exam Cheat Sheet
                </h4>
                <div className="space-y-3.5 text-xs text-gray-700">
                  <div>
                    <strong className="block text-gray-900 font-semibold mb-0.5">Q1: How is matching performed in SQL?</strong>
                    <p className="text-gray-600">Matching uses standard multi-level inner joins on the portfolios of user's teaching goals and peer's learning wants: <code className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-mono text-[10px]">WHERE s_teach.skill_name = s_learn.skill_name</code> and vice versa, targeting non-banned profiles (<code className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-mono text-[10px]">u1.id != u2.id</code>).</p>
                  </div>
                  <div>
                    <strong className="block text-gray-900 font-semibold mb-0.5">Q2: Why use triggers?</strong>
                    <p className="text-gray-600">Triggers enforce relational business invariants. E.g. <code className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-mono text-[10px]">before_sessions_insert</code> automatically calculates study durations, and <code className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-mono text-[10px]">after_sessions_insert</code> sets up targeted peer announcements and notifications seamlessly.</p>
                  </div>
                  <div>
                    <strong className="block text-gray-900 font-semibold mb-0.5">Q3: What makes this 3NF compliant?</strong>
                    <p className="text-gray-600">Skills are detached into atomic lookup directories. Junction table <code className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-mono text-[10px]">User_Skills</code> prevents repeating skill lists under user records, satisfying First, Second, and Third Normal Form standards.</p>
                  </div>
                </div>
              </div>

              <div className="p-5 border border-emerald-100 rounded-xl bg-emerald-50/40 space-y-3 text-sm">
                <h4 className="font-bold text-emerald-950 flex items-center">
                  <CheckSquare size={16} className="text-emerald-500 mr-2" />
                  Required Files Checklist
                </h4>
                <ul className="space-y-2 text-xs text-emerald-900 font-medium">
                  <li className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span>mysql-connector-j-8.x.x.jar attached</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span>DBConnection local credentials set</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span>MySQL Service running in background</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span>Tables preloaded with seed script</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
