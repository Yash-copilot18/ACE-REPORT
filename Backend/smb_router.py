from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse
import pyodbc
from datetime import datetime

router = APIRouter()

# =========================================
# DATABASE CONNECTION
# =========================================

def get_connection():
    conn = pyodbc.connect(
        "DRIVER={ODBC Driver 17 for SQL Server};"
        "SERVER=localhost;"
        "DATABASE=YFL;"
        "Trusted_Connection=yes;"
    )
    return conn

# =========================================
# HELPER — parse DD-MM-YYYY to datetime
# =========================================

def parse_date(date_str: str) -> datetime:
    return datetime.strptime(date_str, "%d-%m-%Y")

# =========================================
# SMB DATA ENDPOINT
# =========================================

@router.get("/smb-data")
def get_smb_data(
    from_date: str = Query(..., description="DD-MM-YYYY"),
    to_date:   str = Query(..., description="DD-MM-YYYY"),
    interval:  int = Query(1,   description="Interval in minutes"),
    smb_no:    int = Query(1,   description="SMB number 1–7"),
):
    # ---- validate smb_no ----
    if smb_no not in range(1, 8):
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "smb_no must be between 1 and 7"},
        )

    # ---- validate dates ----
    try:
        from_dt = parse_date(from_date)
        to_dt   = parse_date(to_date)
    except ValueError:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "Date must be in DD-MM-YYYY format"},
        )

    table_name = f"dbo.SMB_{smb_no}"

    # =========================================
    # SQL QUERY
    # interval = 1  → every row
    # interval > 1  → one row per N-minute bucket
    # =========================================

    if interval == 1:
        query = f"""
            SELECT
                CONVERT(VARCHAR(10), LocalCol, 105)  AS [Date],
                CONVERT(VARCHAR(8),  LocalCol, 108)  AS [Time],
                CT1,  CT2,  CT3,  CT4,
                CT5,  CT6,  CT7,  CT8,
                CT9,  CT10, CT11, CT12,
                DC_POWER,
                DC_VOLTAGE,
                SMB_TEMP,
                TOTAL_CURRENT
            FROM {table_name}
            WHERE CAST(LocalCol AS DATE)
                  BETWEEN CAST(? AS DATE) AND CAST(? AS DATE)
            ORDER BY LocalCol ASC
        """
        params = (from_dt, to_dt)
    else:
        # Group into N-minute buckets using DATEADD/DATEDIFF trick
        query = f"""
            SELECT
                CONVERT(VARCHAR(10), MIN(LocalCol), 105)  AS [Date],
                CONVERT(VARCHAR(8),  MIN(LocalCol), 108)  AS [Time],
                AVG(CT1)   AS CT1,  AVG(CT2)   AS CT2,
                AVG(CT3)   AS CT3,  AVG(CT4)   AS CT4,
                AVG(CT5)   AS CT5,  AVG(CT6)   AS CT6,
                AVG(CT7)   AS CT7,  AVG(CT8)   AS CT8,
                AVG(CT9)   AS CT9,  AVG(CT10)  AS CT10,
                AVG(CT11)  AS CT11, AVG(CT12)  AS CT12,
                AVG(DC_POWER)      AS DC_POWER,
                AVG(DC_VOLTAGE)    AS DC_VOLTAGE,
                AVG(SMB_TEMP)      AS SMB_TEMP,
                AVG(TOTAL_CURRENT) AS TOTAL_CURRENT
            FROM {table_name}
            WHERE CAST(LocalCol AS DATE)
                  BETWEEN CAST(? AS DATE) AND CAST(? AS DATE)
            GROUP BY
                DATEADD(
                    MINUTE,
                    (DATEDIFF(MINUTE, '2000-01-01', LocalCol) / ?) * ?,
                    '2000-01-01'
                )
            ORDER BY MIN(LocalCol) ASC
        """
        params = (from_dt, to_dt, interval, interval)

    # =========================================
    # EXECUTE & BUILD RESPONSE
    # =========================================

    try:
        conn   = get_connection()
        cursor = conn.cursor()
        cursor.execute(query, params)

        columns = [col[0] for col in cursor.description]
        rows    = cursor.fetchall()

        data = []
        for row in rows:
            record = {}
            for i, col in enumerate(columns):
                val = row[i]
                if isinstance(val, float):
                    record[col] = round(val, 3)
                else:
                    record[col] = val
            data.append(record)

        cursor.close()
        conn.close()

        return {
            "success": True,
            "count":   len(data),
            "data":    data,
        }

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"success": False, "message": str(e)},
        )