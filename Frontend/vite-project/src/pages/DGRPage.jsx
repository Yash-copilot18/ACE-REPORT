import React, { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import aceLogo from "../assets/logo.jpeg";
import trinityLogo from "../assets/Trinity logo.png";

// =====================================
// CONSTANTS
// =====================================

const START_MINS = 6 * 60;
const END_MINS = 18 * 60 + 30;

// =====================================
// FILTER
// =====================================

const filterByTime = (rows) =>
  rows.filter((r) => {
    if (!r.Time) return false;
    const [h, m] = r.Time.split(":").map(Number);
    const mins = h * 60 + m;
    return mins >= START_MINS && mins <= END_MINS;
  });

// =====================================
// LABEL STYLE
// =====================================

const labelStyle = {
  marginBottom: "4px",
  color: "#38f5ff",
  fontSize: "13px",        // was 10px
  fontWeight: "bold",
};

// =====================================
// DATE PICKER
// =====================================

const DatePickerInput = ({ label, value, isoValue, onChange }) => {
  const inputRef = useRef(null);

  const handleClick = () => {
    try {
      inputRef.current.showPicker();
    } catch {
      inputRef.current.focus();
      inputRef.current.click();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>{label}</label>
      <div
        onClick={handleClick}
        style={{
          position: "relative",
          width: "160px",             // was 140px
          background: "#031224",
          border: "1px solid #38f5ff",
          borderRadius: "8px",
          padding: "8px 12px",        // was 6px 10px
          boxSizing: "border-box",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ color: "white", fontSize: "13px" }}>  {/* was 11px */}
          {value}
        </span>
        <input
          ref={inputRef}
          type="date"
          value={isoValue}
          onChange={onChange}
          style={{ position: "absolute", opacity: 0 }}
        />
      </div>
    </div>
  );
};

// =====================================
// TOOLTIP
// =====================================

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: "#031224",
      border: "1px solid #38f5ff44",
      borderRadius: "8px",
      padding: "8px",
      fontSize: "12px",              // was 10px
    }}>
      <p style={{ color: "#38f5ff", margin: 0, fontWeight: "bold" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(2) : p.value}
        </p>
      ))}
    </div>
  );
};

// =====================================
// MAIN COMPONENT
// =====================================

const DGRPage = () => {
  const today = new Date();

  const fmtDate = (d) =>
    `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

  const isoDate = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const [allData, setAllData] = useState([]);
  const [date,    setDate]    = useState(fmtDate(today));
  const [dateISO, setDateISO] = useState(isoDate(today));
  const [loading, setLoading] = useState(false);

  const data = useMemo(() => filterByTime(allData), [allData]);

  // =====================================
  // AVERAGE
  // =====================================

  const avg = (key) => {
    if (!data.length) return 0;
    return data.reduce((s, r) => s + (parseFloat(r[key]) || 0), 0) / data.length;
  };

  const last = data.length > 0 ? data[data.length - 1] : null;

  // =====================================
  // SUMMARY
  // =====================================

  const summaryRow = useMemo(() => {
    if (!data.length) return null;
    const todayGen = parseFloat(last?.INV_TODAY_GENERATION || 0);
    const capacity = 1.58;
    const cuf = ((todayGen / (capacity * 24)) * 100).toFixed(2);
    return {
      todayGen:   todayGen.toFixed(2),
      export:     parseFloat(last?.ICOG_MFM_TODAY_EXP || 0).toFixed(2),
      import:     parseFloat(last?.ICOG_MFM_TODAY_IMP || 0).toFixed(2),
      avgGHI:     avg("GHI").toFixed(2),
      avgGTI:     avg("GTI").toFixed(2),
      avgAmbient: avg("AVG_AMBIENT_TEMP").toFixed(2),
      avgPR:      avg("PLANT_PR").toFixed(2),
      cuf,
      peakPower:  Math.max(...data.map((r) => parseFloat(r.INV1_PEAK_VALUE || 0))).toFixed(2),
    };
  }, [data]);

  // =====================================
  // CHART DATA
  // =====================================

  const chartData = useMemo(() => {
    if (!data.length) return [];
    const step = Math.max(1, Math.floor(data.length / 80));
    return data
      .filter((_, i) => i % step === 0)
      .map((r) => ({
        t:   r.Time?.slice(0, 5) || "",
        Gen: parseFloat(r.INV_TODAY_GENERATION || 0),
        GHI: parseFloat(r.GHI || 0),
      }));
  }, [data]);

  const tickInterval = Math.max(1, Math.floor(chartData.length / 8));

  // =====================================
  // FETCH
  // =====================================

  useEffect(() => { fetchData(); }, []);

  const handleDateChange = (e) => {
    const v = e.target.value;
    if (v) {
      const [y, m, d] = v.split("-");
      setDate(`${d}-${m}-${y}`);
      setDateISO(v);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res    = await fetch(`http://127.0.0.1:8000/dgr-data?from_date=${date}&to_date=${date}&interval=1`);
      const result = await res.json();
      if (result.success) {
        setAllData(result.data || []);
      } else {
        setAllData([]);
      }
    } catch (e) {
      console.log(e);
      setAllData([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // EXCEL EXPORT WITH CHART IMAGE
  // =====================================

  const downloadExcel = async () => {
    if (!summaryRow) return;

    const workbook  = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("DGR Report");

    worksheet.columns = [
      { header: "Date",         key: "date", width: 18 },
      { header: "Today Gen",    key: "gen",  width: 18 },
      { header: "Export",       key: "exp",  width: 18 },
      { header: "Import",       key: "imp",  width: 18 },
      { header: "Avg GHI",      key: "ghi",  width: 18 },
      { header: "Avg GTI",      key: "gti",  width: 18 },
      { header: "Avg Ambient",  key: "amb",  width: 18 },
      { header: "Avg PR",       key: "pr",   width: 15 },
      { header: "CUF",          key: "cuf",  width: 15 },
      { header: "Peak Power",   key: "peak", width: 18 },
    ];

    worksheet.addRow({
      date: date,
      gen:  summaryRow.todayGen,
      exp:  summaryRow.export,
      imp:  summaryRow.import,
      ghi:  summaryRow.avgGHI,
      gti:  summaryRow.avgGTI,
      amb:  summaryRow.avgAmbient,
      pr:   summaryRow.avgPR,
      cuf:  summaryRow.cuf,
      peak: summaryRow.peakPower,
    });

    worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFF" } };
    worksheet.getRow(1).fill = {
      type: "pattern", pattern: "solid",
      fgColor: { argb: "00BCD4" },
    };

    const chart = document.querySelector(".chart-container");
    if (chart) {
      const canvas  = await html2canvas(chart);
      const image   = canvas.toDataURL("image/png");
      const imageId = workbook.addImage({ base64: image, extension: "png" });
      worksheet.addImage(imageId, {
        tl:  { col: 0, row: 5 },
        ext: { width: 900, height: 350 },
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `DGR_Report_${date}.xlsx`);
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div style={{
      height: "100vh",
      overflowY: "auto",
      overflowX: "hidden",
      background: "linear-gradient(to bottom, #020b16, #061a33)",
      padding: "10px 14px",          // was 6px 10px
      color: "white",
      fontFamily: "Arial",
      boxSizing: "border-box",
    }}>

      {/* HEADER */}
      <div style={{
        background: "#031224",
        border: "1px solid #16324f",
        borderRadius: "10px",
        padding: "10px 18px",        // was 6px 14px
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <img src={aceLogo} alt="Ace"
          style={{ width: "110px", height: "50px", objectFit: "contain" }} />  {/* was 70x32 */}

        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#38f5ff", letterSpacing: "6px", fontSize: "13px", margin: 0, fontWeight: "700" }}>  {/* was 8px */}
            SOLAR PLANT
          </p>
          <p style={{ fontSize: "28px", fontWeight: "bold", color: "white", margin: 0 }}>  {/* was 18px */}
            Ace Renew Tech
          </p>
        </div>

        <img src={trinityLogo} alt="Trinity"
          style={{ width: "110px", height: "50px", objectFit: "contain" }} />  {/* was 70x32 */}
      </div>

      {/* TITLE + CONTROLS */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginTop: "12px",           // was 10px
      }}>
        <h2 style={{ color: "#38f5ff", fontSize: "22px", margin: 0 }}>  {/* was 16px */}
          DGR Report
        </h2>

        <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
          <DatePickerInput
            label="Date"
            value={date}
            isoValue={dateISO}
            onChange={handleDateChange}
          />

          <button
            onClick={fetchData}
            style={{
              height: "38px",        // was 30px
              padding: "0 18px",     // was 0 14px
              fontSize: "14px",      // was 11px
              background: "#38f5ff",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Apply Filter
          </button>

          <button
            onClick={downloadExcel}
            style={{
              height: "38px",        // was 30px
              padding: "0 18px",     // was 0 14px
              fontSize: "14px",      // was 11px
              background: "linear-gradient(to right, #8ff7f2, #62f1e5)",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Download Excel
          </button>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div style={{ textAlign: "center", padding: "40px", color: "#38f5ff", fontSize: "16px" }}>
          Loading...
        </div>
      )}

      {/* TABLE + CHART */}
      {!loading && summaryRow && (
        <>

          {/* SUMMARY TABLE */}
          <div style={{
            marginTop: "14px",       // was 12px
            background: "#041425",
            border: "1px solid #16324f",
            borderRadius: "10px",
            overflowX: "auto",
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(to right, #9cf7f1, #79f2ea)", color: "#02101d" }}>
                  {[
                    "Date",
                    "Today Gen (kWh)",
                    "Export (kWh)",
                    "Import (kWh)",
                    "Avg GHI (W/m²)",
                    "Avg GTI (W/m²)",
                    "Avg Ambient (°C)",
                    "Avg PR (%)",
                    "CUF (%)",
                    "Peak Power (kW)",
                  ].map((h) => (
                    <th key={h} style={{
                      padding: "12px 10px",    // was 8px
                      fontSize: "13px",        // was 10px
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      textAlign: "center",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr style={{ background: "#031224" }}>
                  {[
                    date,
                    summaryRow.todayGen,
                    summaryRow.export,
                    summaryRow.import,
                    summaryRow.avgGHI,
                    summaryRow.avgGTI,
                    summaryRow.avgAmbient,
                    summaryRow.avgPR,
                    summaryRow.cuf,
                    summaryRow.peakPower,
                  ].map((v, i) => (
                    <td key={i} style={{
                      padding: "12px 10px",    // was 8px
                      textAlign: "center",
                      fontWeight: "600",
                      fontSize: "14px",        // was 11px
                      whiteSpace: "nowrap",
                    }}>
                      {v}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* CHART */}
          <div
            className="chart-container"
            style={{
              marginTop: "14px",     // was 12px
              background: "#031224",
              border: "1px solid #16324f",
              borderRadius: "10px",
              padding: "14px",       // was 10px
              height: "360px",       // was 320px
            }}
          >
            <p style={{
              color: "#38f5ff",
              fontWeight: "bold",
              fontSize: "15px",      // was 12px
              marginBottom: "8px",
              textAlign: "center",
              marginTop: 0,
            }}>
              Today Generation vs GHI
            </p>

            <div style={{ width: "100%", height: 290 }}>  {/* was 250 */}
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="t"
                    tick={{ fill: "white", fontSize: 11 }}   // was 8
                    interval={tickInterval}
                  />
                  <YAxis
                    tick={{ fill: "white", fontSize: 11 }}   // was 8
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "13px" }} />  {/* was 10px */}
                  <Line type="monotone" dataKey="Gen" stroke="#38f5ff" dot={false} strokeWidth={2} name="Generation" isAnimationActive={false} />
                  <Line type="monotone" dataKey="GHI" stroke="#f59e0b" dot={false} strokeWidth={2} name="GHI"        isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </>
      )}

    </div>
  );
};

export default DGRPage;