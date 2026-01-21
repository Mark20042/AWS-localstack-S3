import { useState, useEffect } from "react";
import api from "../utils/api";

const S3Upload = () => {
  const [status, setStatus] = useState("READY TO TRANSMIT DATA");
  const [statusType, setStatusType] = useState("idle"); // idle, loading, success, error
  const [fileName, setFileName] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Fetch files
  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await api.get("/api/s3/files");
      if (response.data.success) {
        setFiles(response.data.files);
      }
    } catch (err) {
      console.error("Failed to fetch files:", err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleDownload = async (fileKey) => {
    try {
      const response = await api.get(
        `/api/s3/download/${encodeURIComponent(fileKey)}`,
        {
          responseType: "blob",
        },
      );

      // blob url to trigger download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileKey;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setStatus(`✓ DOWNLOADED: ${fileKey}`);
      setStatusType("success");
    } catch (err) {
      console.error("Download failed:", err);
      setStatus(
        `>>> ERROR DOWNLOADING: ${err.response?.data?.error || "Download failed"}`,
      );
      setStatusType("error");
    }
  };

  const handleDelete = async (fileKey) => {
    if (!window.confirm(`Are you sure you want to delete "${fileKey}"?`)) {
      return;
    }

    try {
      const response = await api.delete(
        `/api/s3/delete/${encodeURIComponent(fileKey)}`,
      );

      if (response.data.success) {
        setStatus(`✓ DELETED: ${fileKey}`);
        setStatusType("success");
        fetchFiles(); // Refresh the file list
      } else {
        setStatus(`>>> ERROR: ${response.data.error}`);
        setStatusType("error");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      setStatus(
        `>>> ERROR DELETING: ${err.response?.data?.error || "Delete failed"}`,
      );
      setStatusType("error");
    }
  };

  const handleUpload = async () => {
    if (!fileName.trim() || !content.trim()) {
      setStatus("ERROR: FILENAME AND CONTENT REQUIRED");
      setStatusType("error");
      return;
    }

    setStatus(">>> INITIATING SECURE UPLOAD...");
    setStatusType("loading");

    try {
      const response = await api.post("/api/s3/upload", {
        fileName: fileName.trim(),
        content: content.trim(),
      });

      if (response.data.success) {
        setStatus(`✓ SUCCESS: ${response.data.fileName} UPLOADED TO S3`);
        setStatusType("success");
        setFileName("");
        setContent("");
        fetchFiles();
      } else {
        setStatus(">>> ERROR: " + response.data.error);
        setStatusType("error");
      }
    } catch (err) {
      console.error(err);
      setStatus(
        ">>> CRITICAL FAILURE: " +
          (err.response?.data?.error || "HOST UNREACHABLE"),
      );
      setStatusType("error");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-linear-to-r from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl"></div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(6, 182, 212, 0.5) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(6, 182, 212, 0.5) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        ></div>
      </div>

      <div className="w-full max-w-5xl grid lg:grid-cols-5 gap-6 relative z-10">
        <div className="lg:col-span-3 relative group">
          <div className="absolute -inset-1 bg-linear-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500 animate-gradient"></div>

          {/* Card */}
          <div className="relative glass border border-slate-700/50 rounded-2xl p-8 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div
                className="absolute w-full h-32 bg-linear-to-b from-cyan-500/10 to-transparent"
                style={{ animation: "scan-line 4s linear infinite" }}
              ></div>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-8 border-b border-slate-700/50 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
                <span className="text-xs font-mono text-slate-400 tracking-widest">
                  LOCALSTACK S3
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="mb-8">
              <h1 className="text-3xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent tracking-tight mb-2">
                S3 FILE UPLOADER
              </h1>
              <p className="text-slate-400 text-sm">
                Secure file transmission to AWS S3 via LocalStack
              </p>
            </div>

            {/* File Name Input */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-3 uppercase tracking-widest">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Filename
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full bg-slate-900/80 text-slate-200 border border-slate-600/50 rounded-xl py-4 px-5 pr-16 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 font-mono transition-all placeholder:text-slate-500"
                  placeholder="Enter your filename..."
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm bg-slate-800 px-2 py-1 rounded">
                  .txt
                </span>
              </div>
            </div>

            {/* Content Input */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-3 uppercase tracking-widest">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h7"
                  />
                </svg>
                File Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-900/80 text-slate-200 border border-slate-600/50 rounded-xl p-5 h-40 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 font-mono resize-none transition-all placeholder:text-slate-500"
                placeholder="Enter file content here..."
              />
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={statusType === "loading"}
              className="w-full relative overflow-hidden bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/50 disabled:shadow-none group"
            >
              <span className="relative z-10 flex items-center justify-center gap-3 text-lg">
                {statusType === "loading" ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    TRANSMITTING...
                  </>
                ) : (
                  <>
                    UPLOAD TO S3
                    <svg
                      className="w-5 h-5 group-hover:translate-y-[-2px] transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                      />
                    </svg>
                  </>
                )}
              </span>
              {/* Shimmer effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </button>

            {/* Status Display */}
            <div className="mt-6 p-5 bg-slate-900/80 rounded-xl border border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-2 h-2 rounded-full ${
                    statusType === "loading"
                      ? "bg-yellow-500 animate-pulse"
                      : statusType === "success"
                        ? "bg-green-500"
                        : statusType === "error"
                          ? "bg-red-500"
                          : "bg-cyan-500 animate-pulse"
                  }`}
                ></div>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  System Status
                </span>
              </div>
              <p
                className={`font-mono text-sm ${
                  statusType === "error"
                    ? "text-red-400"
                    : statusType === "success"
                      ? "text-green-400"
                      : statusType === "loading"
                        ? "text-yellow-400"
                        : "text-cyan-400"
                }`}
              >
                {status}
              </p>
            </div>
          </div>
        </div>

        {/* Files List Panel */}
        <div className="lg:col-span-2 relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-500"></div>

          <div className="relative glass border border-slate-700/50 rounded-2xl p-6 h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"
                  />
                </svg>
                Bucket Files
              </h2>
              <button
                onClick={fetchFiles}
                disabled={isLoadingFiles}
                className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-colors"
              >
                <svg
                  className={`w-4 h-4 text-slate-400 ${isLoadingFiles ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {files.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <svg
                    className="w-12 h-12 mx-auto mb-3 opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                  <p className="font-mono text-sm">No files in bucket</p>
                </div>
              ) : (
                files.map((file, index) => (
                  <div
                    key={file.key}
                    className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/30 hover:border-purple-500/30 transition-colors group/file"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-500/10 rounded-lg">
                        <svg
                          className="w-4 h-4 text-purple-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-200 font-mono truncate group-hover/file:text-purple-300 transition-colors">
                          {file.key}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-slate-500">
                            {formatFileSize(file.size)}
                          </span>
                          <span className="text-xs text-slate-600">•</span>
                          <span className="text-xs text-slate-500">
                            {new Date(file.lastModified).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownload(file.key)}
                        className="p-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors group/btn"
                        title="Download file"
                      >
                        <svg
                          className="w-4 h-4 text-cyan-400 group-hover/btn:text-cyan-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(file.key)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors group/del"
                        title="Delete file"
                      >
                        <svg
                          className="w-4 h-4 text-red-400 group-hover/del:text-red-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {files.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-700/50 text-center">
                <span className="text-xs font-mono text-slate-500">
                  {files.length} file(s) in bucket
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default S3Upload;
