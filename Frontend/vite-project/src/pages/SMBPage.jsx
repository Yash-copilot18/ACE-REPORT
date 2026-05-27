import { useSearchParams } from "react-router-dom";
import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as XLSX from "xlsx";

import aceLogo from "../assets/logo.jpeg";
import trinityLogo from "../assets/Trinity logo.png";

// =========================================
// CONSTANTS
// =========================================

const ROW_HEIGHT   = 38;
const VISIBLE_ROWS = 15;
const BUFFER_ROWS  = 8;

// =========================================
// COLUMN LABELS
// =========================================

const COLUMN_LABELS = {
  Date:          "Date",
  Time:          "Time",
  CT1:           "CT1 (A)",
  CT2:           "CT2 (A)",
  CT3:           "CT3 (A)",
  CT4:           "CT4 (A)",
  CT5:           "CT5 (A)",
  CT6:           "CT6 (A)",
  CT7:           "CT7 (A)",
  CT8:           "CT8 (A)",
  CT9:           "CT9 (A)",
  CT10:          "CT10 (A)",
  CT11:          "CT11 (A)",
  CT12:          "CT12 (A)",
  DC_POWER:      "DC Power (kW)",
  DC_VOLTAGE:    "DC Voltage (V)",
  SMB_TEMP:      "SMB Temp (°C)",
  TOTAL_CURRENT: "Total Current (A)",
};

const RAW_COLS = [
  { wch: 14 }, { wch: 12 },
  { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
  { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
  { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 },
  { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 18 },
];

// =========================================
// EXCEL HELPER — RAW SHEET ONLY
// =========================================

const buildRawSheet = (rows) => {
  const exportData = rows.map((row) => {
    const renamed = {};
    Object.keys(row).forEach((key) => {
      renamed[COLUMN_LABELS[key] || key] = row[key];
    });
    return renamed;
  });
  const sheet = XLSX.utils.json_to_sheet(exportData);
  sheet["!cols"]   = RAW_COLS;
  sheet["!freeze"] = { xSplit: 0, ySplit: 1 };
  return sheet;
};

// =========================================
// DATE PICKER
// =========================================

const DatePickerInput = ({ label, value, isoValue, onChange }) => {

  const inputRef = useRef(null);

  const handleClick = () => {
    try { inputRef.current.showPicker(); }
    catch (e) { inputRef.current.focus(); inputRef.current.click(); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>{label}</label>
      <div
        onClick={handleClick}
        style={{
          position: "relative",
          width: "160px",
          background: "#031224",
          border: "1px solid #38f5ff",
          borderRadius: "8px",
          padding: "8px 12px",
          boxSizing: "border-box",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ color: "white", fontSize: "13px", userSelect: "none" }}>
          {value}
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="#38f5ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8"  y1="2" x2="8"  y2="6" />
          <line x1="3"  y1="10" x2="21" y2="10" />
        </svg>
        <input
          ref={inputRef}
          type="date"
          value={isoValue}
          onChange={onChange}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "absolute", width: "1px", height: "1px",
            opacity: 0, bottom: 0, left: 0, pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

// =========================================
// SPINNER
// =========================================

const Spinner = ({ message = "Loading data..." }) => (
  <div style={{
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    height: "100%", gap: "12px",
  }}>
    <div style={{
      width: "40px", height: "40px",
      border: "3px solid rgba(56,245,255,0.2)",
      borderTop: "3px solid #38f5ff",
      borderRadius: "50%",
      animation: "spin 0.8s linear infinite",
    }} />
    <span style={{ color: "#38f5ff", fontSize: "13px", fontWeight: "bold" }}>
      {message}
    </span>
    <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
  </div>
);

// =========================================
// VIRTUAL TABLE
// =========================================

const VirtualTable = ({ data, columns }) => {

  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = data.length * ROW_HEIGHT;
  const startIndex  = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
  const endIndex    = Math.min(
    data.length,
    Math.ceil((scrollTop + VISIBLE_ROWS * ROW_HEIGHT) / ROW_HEIGHT) + BUFFER_ROWS
  );
  const visibleRows = data.slice(startIndex, endIndex);
  const offsetY     = startIndex * ROW_HEIGHT;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        overflowY: "auto",
        overflowX: "auto",
        flex: 1,
        height: "100%",
      }}
    >
      <table style={{
        borderCollapse: "collapse",
        tableLayout: "auto",
        width: "max-content",
        minWidth: "100%",
      }}>

        <thead style={{ position: "sticky", top: 0, zIndex: 10 }}>
          <tr style={{
            background: "linear-gradient(to right, #9cf7f1, #79f2ea)",
            color: "#02101d",
          }}>
            {columns.map((key) => (
              <th key={key} style={{
                padding: "11px 14px",
                fontSize: "12px",
                fontWeight: "bold",
                textAlign: "center",
                whiteSpace: "nowrap",
              }}>
                {COLUMN_LABELS[key] || key}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>

          {offsetY > 0 && (
            <tr style={{ height: `${offsetY}px` }}>
              <td colSpan={columns.length} />
            </tr>
          )}

          {visibleRows.map((row, i) => {
            const idx = startIndex + i;
            return (
              <tr key={idx} style={{
                background: idx % 2 === 0 ? "#031224" : "#051a31",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                height: `${ROW_HEIGHT}px`,
              }}>
                {columns.map((key) => (
                  <td key={key} style={{
                    padding: "6px 14px",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    fontSize: "12px",
                    color: "white",
                    fontWeight: "500",
                  }}>
                    {typeof row[key] === "number"
                      ? row[key].toFixed(3)
                      : row[key] || "-"}
                  </td>
                ))}
              </tr>
            );
          })}

          {(() => {
            const bottomSpace = totalHeight - offsetY - visibleRows.length * ROW_HEIGHT;
            return bottomSpace > 0 ? (
              <tr style={{ height: `${bottomSpace}px` }}>
                <td colSpan={columns.length} />
              </tr>
            ) : null;
          })()}

        </tbody>
      </table>
    </div>
  );
};

// =========================================
// EXPORT MODAL — RAW DATA ONLY
// =========================================

const ExportModal = ({ onClose, onSingle, onAll, exporting, exportProgress }) => (
  <div style={{
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000,
    backdropFilter: "blur(4px)",
  }}>
    <div style={{
      background: "#031224",
      border: "1px solid #38f5ff",
      borderRadius: "16px",
      padding: "32px 36px",
      width: "420px",
      boxShadow: "0 0 40px rgba(0,255,255,0.2)",
      textAlign: "center",
    }}>
      <h2 style={{ color: "#38f5ff", margin: "0 0 8px 0", fontSize: "20px", fontWeight: "bold" }}>
        Export Excel Report
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", margin: "0 0 28px 0" }}>
        Choose export type
      </p>

      {exporting ? (
        <div style={{ padding: "10px 0" }}>
          <div style={{
            width: "44px", height: "44px",
            border: "3px solid rgba(56,245,255,0.2)",
            borderTop: "3px solid #38f5ff",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
            margin: "0 auto 16px",
          }} />
          <p style={{ color: "#38f5ff", fontSize: "14px", fontWeight: "bold", margin: "0 0 8px" }}>
            {exportProgress}
          </p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", margin: 0 }}>
            Please wait, generating Excel...
          </p>
          <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* SINGLE */}
          <button
            onClick={onSingle}
            style={{
              background: "linear-gradient(to right, #8ff7f2, #62f1e5)",
              color: "#031224", border: "none",
              padding: "14px 20px", borderRadius: "10px",
              fontSize: "15px", fontWeight: "bold", cursor: "pointer",
            }}
          >
            ↓ Export Current SMB
            <div style={{ fontSize: "11px", fontWeight: "normal", marginTop: "3px", opacity: 0.7 }}>
              Raw data only
            </div>
          </button>

          {/* ALL SMB */}
          <button
            onClick={onAll}
            style={{
              background: "linear-gradient(to right, #667eea, #764ba2)",
              color: "white", border: "none",
              padding: "14px 20px", borderRadius: "10px",
              fontSize: "15px", fontWeight: "bold", cursor: "pointer",
            }}
          >
            ↓ Export All SMB (1–7)
            <div style={{ fontSize: "11px", fontWeight: "normal", marginTop: "3px", opacity: 0.8 }}>
              One workbook · SMB1 to SMB7 raw data
            </div>
          </button>

          {/* CANCEL */}
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              color: "rgba(255,255,255,0.5)",
              border: "1px solid rgba(255,255,255,0.15)",
              padding: "10px 20px", borderRadius: "10px",
              fontSize: "14px", cursor: "pointer",
            }}
          >
            Cancel
          </button>

        </div>
      )}
    </div>
  </div>
);

// =========================================
// MAIN PAGE
// =========================================

const SMBPage = () => {

  const [searchParams]  = useSearchParams();
  const smbNoFromUrl    = searchParams.get("smb_no") || "1";

  const today = new Date();
  const todayFormatted =
    `${String(today.getDate()).padStart(2, "0")}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${today.getFullYear()}`;
  const todayISO =
    `${today.getFullYear()}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${String(today.getDate()).padStart(2, "0")}`;

  const [data,           setData]          = useState([]);
  const [fromDate,       setFromDate]      = useState(todayFormatted);
  const [toDate,         setToDate]        = useState(todayFormatted);
  const [fromDateISO,    setFromDateISO]   = useState(todayISO);
  const [toDateISO,      setToDateISO]     = useState(todayISO);
  const [intervalValue,  setIntervalValue] = useState("1");
  const [smbNo,          setSmbNo]         = useState(smbNoFromUrl);
  const [error,          setError]         = useState("");
  const [loading,        setLoading]       = useState(false);
  const [showModal,      setShowModal]     = useState(false);
  const [exporting,      setExporting]     = useState(false);
  const [exportProgress, setExportProgress] = useState("");

  const columns = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  useEffect(() => { setSmbNo(smbNoFromUrl); }, [smbNoFromUrl]);
  useEffect(() => { fetchData(smbNoFromUrl); }, [smbNoFromUrl]);

  const handleFromDateChange = (e) => {
    const iso = e.target.value;
    if (iso) {
      const [y, m, d] = iso.split("-");
      setFromDate(`${d}-${m}-${y}`);
      setFromDateISO(iso);
    }
  };

  const handleToDateChange = (e) => {
    const iso = e.target.value;
    if (iso) {
      const [y, m, d] = iso.split("-");
      setToDate(`${d}-${m}-${y}`);
      setToDateISO(iso);
    }
  };

  // =========================================
  // FETCH DATA
  // =========================================

  const fetchData = async (smb) => {
    const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
    if (!dateRegex.test(fromDate) || !dateRegex.test(toDate)) {
      setError("Please enter dates in DD-MM-YYYY format");
      return;
    }
    setError("");
    setLoading(true);
    setData([]);
    try {
      const res    = await fetch(
        `http://127.0.0.1:8000/smb-data?from_date=${fromDate}&to_date=${toDate}&interval=${intervalValue}&smb_no=${smb}`
      );
      const result = await res.json();
      if (result.success) {
        const sorted = (result.data || []).sort((a, b) => {
          const aDT = new Date(`${a.Date.split("-").reverse().join("-")}T${a.Time}`);
          const bDT = new Date(`${b.Date.split("-").reverse().join("-")}T${b.Time}`);
          return aDT - bDT;
        });
        setData(sorted);
      } else {
        setData([]);
      }
    } catch (err) {
      console.log(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => fetchData(smbNo);

  // =========================================
  // FETCH FOR EXPORT
  // =========================================

  const fetchSmbForExport = async (smb) => {
    const res    = await fetch(
      `http://127.0.0.1:8000/smb-data?from_date=${fromDate}&to_date=${toDate}&interval=${intervalValue}&smb_no=${smb}`
    );
    const result = await res.json();
    if (result.success) {
      return (result.data || []).sort((a, b) => {
        const aDT = new Date(`${a.Date.split("-").reverse().join("-")}T${a.Time}`);
        const bDT = new Date(`${b.Date.split("-").reverse().join("-")}T${b.Time}`);
        return aDT - bDT;
      });
    }
    return [];
  };

  // =========================================
  // EXPORT SINGLE — RAW DATA ONLY
  // =========================================

  const exportSingle = async () => {
    setExporting(true);
    setExportProgress("Preparing data...");
    try {
      const workbook = XLSX.utils.book_new();
      setExportProgress("Building Raw Data sheet...");
      XLSX.utils.book_append_sheet(workbook, buildRawSheet(data), "SMB Raw Data");
      setExportProgress("Saving file...");
      XLSX.writeFile(workbook, `SMB_${smbNo}_Report_${fromDate}.xlsx`);
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
      setShowModal(false);
    }
  };

  // =========================================
  // EXPORT ALL SMB 1-7 — RAW DATA ONLY
  // =========================================

  const exportAll = async () => {
    setExporting(true);
    try {
      const workbook = XLSX.utils.book_new();
      const allData  = {};

      for (let n = 1; n <= 7; n++) {
        setExportProgress(`Fetching SMB ${n} data...`);
        allData[n] = await fetchSmbForExport(n);
      }

      for (let n = 1; n <= 7; n++) {
        setExportProgress(`Building SMB ${n} sheet...`);
        XLSX.utils.book_append_sheet(
          workbook,
          buildRawSheet(allData[n]),
          `SMB${n} Raw Data`
        );
      }

      setExportProgress("Saving file...");
      XLSX.writeFile(workbook, `SMB_All_Report_${fromDate}_to_${toDate}.xlsx`);
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
      setShowModal(false);
    }
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div style={{
      height: "100vh",
      overflow: "hidden",
      background: "linear-gradient(to bottom, #020b16, #061a33)",
      padding: "12px 16px",
      color: "white",
      fontFamily: "Arial",
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box",
    }}>

      {/* EXPORT MODAL */}
      {showModal && (
        <ExportModal
          onClose={() => setShowModal(false)}
          onSingle={exportSingle}
          onAll={exportAll}
          exporting={exporting}
          exportProgress={exportProgress}
        />
      )}

      {/* HEADER */}
      <div style={{
        background: "#031224",
        border: "1px solid #16324f",
        borderRadius: "12px",
        padding: "10px 20px",
        marginBottom: "10px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 0 20px rgba(0,255,255,0.08)",
        flexShrink: 0,
      }}>
        <img src={aceLogo} alt="Ace"
          style={{ width: "110px", height: "50px", objectFit: "contain" }} />
        <div style={{ textAlign: "center" }}>
          <h3 style={{
            color: "#38f5ff", letterSpacing: "6px",
            marginBottom: "4px", fontSize: "13px", marginTop: 0,
          }}>
            SOLAR PLANT
          </h3>
          <h1 style={{
            fontSize: "32px", fontWeight: "bold",
            color: "white", margin: 0,
            textShadow: "0px 0px 14px rgba(255,255,255,0.3)",
          }}>
            Ace Renew Tech
          </h1>
        </div>
        <img src={trinityLogo} alt="Trinity"
          style={{ width: "110px", height: "50px", objectFit: "contain" }} />
      </div>

      {/* TITLE + DOWNLOAD */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "8px", flexShrink: 0,
      }}>
        <h1 style={{
          color: "#38f5ff", fontSize: "28px", margin: 0,
          fontWeight: "bold",
          textShadow: "0px 0px 14px rgba(0,255,255,0.3)",
        }}>
          SMB {smbNo} Live Data
        </h1>
        <button
          onClick={() => setShowModal(true)}
          disabled={data.length === 0}
          style={{
            background: data.length === 0
              ? "rgba(56,245,255,0.3)"
              : "linear-gradient(to right, #8ff7f2, #62f1e5)",
            color: "#031224", border: "none", padding: "8px 16px",
            borderRadius: "8px", fontSize: "13px", fontWeight: "bold",
            cursor: data.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          ↓ Download Excel
        </button>
      </div>

      {/* FILTERS */}
      <div style={{
        display: "flex", gap: "12px", alignItems: "flex-end",
        marginBottom: "10px", flexWrap: "wrap", flexShrink: 0,
      }}>

        <DatePickerInput
          label="From Date" value={fromDate}
          isoValue={fromDateISO} onChange={handleFromDateChange}
        />
        <DatePickerInput
          label="To Date" value={toDate}
          isoValue={toDateISO} onChange={handleToDateChange}
        />

        {/* SMB DISPLAY */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label style={labelStyle}>SMB</label>
          <div style={{
            ...filterStyle,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#38f5ff", fontWeight: "bold", fontSize: "14px",
            letterSpacing: "1px", cursor: "default",
          }}>
            SMB {smbNo}
          </div>
        </div>

        {/* INTERVAL */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label style={labelStyle}>Interval</label>
          <select
            value={intervalValue}
            onChange={(e) => setIntervalValue(e.target.value)}
            style={filterStyle}
          >
            <option value="1">1 Min</option>
            <option value="15">15 Min</option>
            <option value="30">30 Min</option>
            <option value="45">45 Min</option>
            <option value="60">60 Min</option>
          </select>
        </div>

        {/* APPLY */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <button
            onClick={applyFilter}
            disabled={loading}
            style={{
              background: loading ? "rgba(56,245,255,0.4)" : "#38f5ff",
              color: "#02101d", border: "none",
              padding: "8px 18px", borderRadius: "8px",
              fontWeight: "bold", 
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "14px", height: "36px",
            }}
          >
            {loading ? "Loading..." : "Apply Filter"}
          </button>
        </div>

      </div>

      {/* ERROR */}
      {error && (
        <div style={{ color: "#ff6b6b", fontSize: "12px", marginBottom: "6px", flexShrink: 0 }}>
          ⚠ {error}
        </div>
      )}

      {/* TABLE */}
      <div style={{
        borderRadius: "12px",
        border: "1px solid #16324f",
        background: "#041425",
        boxShadow: "0 0 16px rgba(0,255,255,0.05)",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        minHeight: 0,
      }}>
        {loading ? (
          <Spinner />
        ) : data.length > 0 ? (
          <VirtualTable data={data} columns={columns} />
        ) : (
          <div style={{
            color: "#38f5ff", textAlign: "center",
            padding: "30px", fontSize: "16px",
          }}>
            No data found. Apply filter to load data.
          </div>
        )}
      </div>

    </div>
  );
};

// =========================================
// STYLES
// =========================================

const labelStyle = {
  marginBottom: "4px",
  color: "#38f5ff",
  fontSize: "12px",
  fontWeight: "bold",
};

const filterStyle = {
  background: "#031224",
  border: "1px solid #38f5ff",
  color: "white",
  padding: "8px 12px",
  borderRadius: "8px",
  fontSize: "13px",
  outline: "none",
  width: "160px",
  height: "36px",
};

export default SMBPage;