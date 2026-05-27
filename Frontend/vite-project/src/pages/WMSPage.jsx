import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as XLSX from "xlsx";

import aceLogo    from "../assets/logo.jpeg";
import trinityLogo from "../assets/Trinity logo.png";

// =========================================
// CONSTANTS
// =========================================

const ROW_HEIGHT   = 38;
const VISIBLE_ROWS = 15;
const BUFFER_ROWS  = 8;

// =========================================
// COLUMN LABELS WITH UNITS
// =========================================

const COLUMN_LABELS = {
  Date:                        "Date",
  Time:                        "Time",
  "Air Pressure":              "Air Pressure (hPa)",
  "Ambient Temp":              "Ambient Temp (°C)",
  "Avg Ambient Temp":          "Avg Ambient Temp (°C)",
  "Avg Moduel Temp":           "Avg Module Temp (°C)",
  "Cumm Horizontal Radiation": "Cumm Horiz Radiation (Wh/m²)",
  "Cumm Tilt Irradiation":     "Cumm Tilt Irradiation (Wh/m²)",
  "Horizontal Radiation":      "Horizontal Radiation (W/m²)",
  "Humidity":                  "Humidity (%)",
  "Moduel Temp":               "Module Temp (°C)",
  "Peak GHI":                  "Peak GHI (W/m²)",
  "Peak Tilt Irradiation":     "Peak Tilt Irradiation (W/m²)",
  "Tilt Irradiation":          "Tilt Irradiation (W/m²)",
  "Wind Direction":            "Wind Direction (°)",
  "Wind Speed":                "Wind Speed (m/s)",
  "Rain":                      "Rain (mm)",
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

const Spinner = () => (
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
      Loading data...
    </span>
    <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
  </div>
);

// =========================================
// VIRTUAL TABLE
// =========================================

const VirtualTable = ({ data, columns }) => {

  const containerRef = useRef(null);
  const [scrollTop,  setScrollTop]  = useState(0);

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

        {/* STICKY HEADER */}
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

          {/* TOP SPACER */}
          {offsetY > 0 && (
            <tr style={{ height: `${offsetY}px` }}>
              <td colSpan={columns.length} />
            </tr>
          )}

          {/* VISIBLE ROWS */}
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

          {/* BOTTOM SPACER */}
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
// MAIN PAGE
// =========================================

const WMSPage = () => {

  const today = new Date();
  const todayFormatted =
    `${String(today.getDate()).padStart(2, "0")}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${today.getFullYear()}`;
  const todayISO =
    `${today.getFullYear()}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${String(today.getDate()).padStart(2, "0")}`;

  const [data,          setData]          = useState([]);
  const [fromDate,      setFromDate]      = useState(todayFormatted);
  const [toDate,        setToDate]        = useState(todayFormatted);
  const [fromDateISO,   setFromDateISO]   = useState(todayISO);
  const [toDateISO,     setToDateISO]     = useState(todayISO);
  const [intervalValue, setIntervalValue] = useState("1");
  const [error,         setError]         = useState("");
  const [loading,       setLoading]       = useState(false);

  const columns = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  useEffect(() => { fetchData(); }, []);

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

  const fetchData = async () => {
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
        `http://127.0.0.1:8000/wms-data?from_date=${fromDate}&to_date=${toDate}&interval=${intervalValue}`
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

  // =========================================
  // DOWNLOAD EXCEL — RAW DATA ONLY
  // =========================================

  const downloadExcel = () => {
    const exportData = data.map((row) => {
      const renamed = {};
      Object.keys(row).forEach((key) => {
        renamed[COLUMN_LABELS[key] || key] = row[key];
      });
      return renamed;
    });
    const worksheet      = XLSX.utils.json_to_sheet(exportData);
    worksheet["!cols"]   = [
      { wch: 14 }, { wch: 12 },
      { wch: 20 }, { wch: 18 }, { wch: 22 }, { wch: 20 },
      { wch: 28 }, { wch: 26 }, { wch: 24 }, { wch: 14 },
      { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 20 },
      { wch: 18 }, { wch: 16 }, { wch: 12 },
    ];
    worksheet["!freeze"] = { xSplit: 0, ySplit: 1 };
    const workbook       = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "WMS Data");
    XLSX.writeFile(workbook, `WMS_Report_${fromDate}_to_${toDate}.xlsx`);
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
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px",
        flexShrink: 0,
      }}>
        <h1 style={{
          color: "#38f5ff", fontSize: "28px", margin: 0,
          fontWeight: "bold",
          textShadow: "0px 0px 14px rgba(0,255,255,0.3)",
        }}>
          WMS Live Data
        </h1>
        <button
          onClick={downloadExcel}
          disabled={data.length === 0}
          style={{
            background: data.length === 0
              ? "rgba(56,245,255,0.3)"
              : "linear-gradient(to right, #8ff7f2, #62f1e5)",
            color: "#031224", border: "none",
            padding: "8px 16px", borderRadius: "8px",
            fontSize: "13px", fontWeight: "bold",
            cursor: data.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          ↓ Download Excel
        </button>
      </div>

      {/* FILTERS */}
      <div style={{
        display: "flex",
        gap: "12px",
        alignItems: "flex-end",
        marginBottom: "10px",
        flexWrap: "wrap",
        flexShrink: 0,
      }}>

        <DatePickerInput
          label="From Date" value={fromDate}
          isoValue={fromDateISO} onChange={handleFromDateChange}
        />
        <DatePickerInput
          label="To Date" value={toDate}
          isoValue={toDateISO} onChange={handleToDateChange}
        />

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
            onClick={fetchData}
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
        <div style={{
          color: "#ff6b6b", fontSize: "12px",
          marginBottom: "6px", flexShrink: 0,
        }}>
          ⚠ {error}
        </div>
      )}

      {/* TABLE CONTAINER */}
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

export default WMSPage;