import logging
import pyodbc

from datetime import datetime
from contextlib import contextmanager

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

# =========================================
# LOGGING
# =========================================

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger("backend")

# =========================================
# FASTAPI APP
# =========================================

app = FastAPI(
    title="ACE REPORT BACKEND API"
)

# =========================================
# CORS
# =========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================
# DATABASE CONFIG
# =========================================

DB_DRIVER = "ODBC Driver 17 for SQL Server"

DB_SERVER = "SERVICESCADA32\\SQLEXPRESS"

DB_DATABASE = "YFL"

DB_USERNAME = "sa"

DB_PASSWORD = "abc123ABC"

# =========================================
# CONNECTION STRING
# =========================================

CONNECTION_STRING = (
    f"DRIVER={{{DB_DRIVER}}};"
    f"SERVER={DB_SERVER};"
    f"DATABASE={DB_DATABASE};"
    f"UID={DB_USERNAME};"
    f"PWD={DB_PASSWORD};"
    f"TrustServerCertificate=yes;"
)

# =========================================
# DATABASE CONNECTION
# =========================================

@contextmanager
def get_db_connection():

    connection = None

    try:

        connection = pyodbc.connect(CONNECTION_STRING)

        yield connection

    except Exception as error:

        logger.error(error)

        raise Exception(
            f"Database Connection Error: {error}"
        )

    finally:

        if connection:
            connection.close()

# =========================================
# HOME API
# =========================================

@app.get("/")
async def home():

    return {
        "success": True,
        "message": "Backend Running Successfully"
    }

# =========================================
# DB TEST
# =========================================

@app.get("/db-test")
async def db_test():

    try:

        with get_db_connection() as conn:

            cursor = conn.cursor()

            cursor.execute("SELECT 1")

            cursor.fetchone()

        return {
            "success": True,
            "message": "Database Connected Successfully"
        }

    except Exception as error:

        return {
            "success": False,
            "message": str(error)
        }

# =========================================
# LOGIN API
# =========================================

@app.post("/login")
async def login(data: dict):

    username = data.get("username")

    password = data.get("password")

    if username == "admin" and password == "admin123":

        return {
            "success": True,
            "message": "Login Successful"
        }

    return {
        "success": False,
        "message": "Invalid Username or Password"
    }

# =========================================
# DATE FORMAT SUPPORT
# =========================================

def parse_date(date_str):

    try:

        parsed_date = datetime.strptime(
            date_str,
            "%d-%m-%Y"
        )

        return parsed_date.strftime("%Y-%m-%d")

    except Exception as error:

        logger.error(error)

        raise ValueError(
            "Date format must be DD-MM-YYYY"
        )

# =========================================
# INVERTER DATA API
# =========================================

@app.get("/inverter-data")
async def get_inverter_data(

    from_date: str = Query(...),
    to_date: str = Query(...),
    interval: int = Query(1)

):

    try:

        from_date_sql = parse_date(from_date)

        to_date_sql = parse_date(to_date)

        with get_db_connection() as conn:

            cursor = conn.cursor()

            query = f"""

            SELECT

                LocalCol,

                MAIN_VOLTAGE_U_V,
                MAIN_VOLTAGE_V_W,
                MAIN_VOLTAGE_W_U,

                AC_CURRENT,
                AC_VOLTAGE,

                DC_CURRENT,
                DC_VOLTAGE,
                DC_POWER,

                FREQUENCY,
                POWER_FACTOR,

                CABIN_TEMP,
                AMBIENT_TEMP,

                IGBT_1,
                IGBT_2,

                ACTIVE_POWER,
                REACTIVE_POWER,

                YEST_GEN,
                TODAY_GEN

            FROM dbo.INVERTER

            WHERE CAST(LocalCol AS DATE)
            BETWEEN '{from_date_sql}' AND '{to_date_sql}'

            ORDER BY LocalCol ASC

            """

            cursor.execute(query)

            rows = cursor.fetchall()

            filtered_rows = rows[::interval]

            result = []

            for row in filtered_rows:

                result.append({

                    "Date":
                        row[0].strftime("%d-%m-%Y")
                        if row[0] else "",

                    "Time":
                        row[0].strftime("%H:%M:00")
                        if row[0] else "",

                    "UV Volt (V)":
                        round(float(row[1]), 3)
                        if row[1] is not None else 0,

                    "VW Volt (V)":
                        round(float(row[2]), 3)
                        if row[2] is not None else 0,

                    "WV Volt (V)":
                        round(float(row[3]), 3)
                        if row[3] is not None else 0,

                    "AC Current (A)":
                        round(float(row[4]), 3)
                        if row[4] is not None else 0,

                    "AC Volt (V)":
                        round(float(row[5]), 3)
                        if row[5] is not None else 0,

                    "DC Current (A)":
                        round(float(row[6]), 3)
                        if row[6] is not None else 0,

                    "DC Volt (V)":
                        round(float(row[7]), 3)
                        if row[7] is not None else 0,

                    "DC Power (kW)":
                        round(float(row[8]), 3)
                        if row[8] is not None else 0,

                    "Frequency (Hz)":
                        round(float(row[9]), 3)
                        if row[9] is not None else 0,

                    "Power Factor":
                        round(float(row[10]), 3)
                        if row[10] is not None else 0,

                    "Cabin Temp (°C)":
                        round(float(row[11]), 3)
                        if row[11] is not None else 0,

                    "Ambient Temp (°C)":
                        round(float(row[12]), 3)
                        if row[12] is not None else 0,

                    "IGBT 1 (°C)":
                        round(float(row[13]), 3)
                        if row[13] is not None else 0,

                    "IGBT 2 (°C)":
                        round(float(row[14]), 3)
                        if row[14] is not None else 0,

                    "Active PWR (kW)":
                        round(float(row[15]), 3)
                        if row[15] is not None else 0,

                    "Reactive PWR (kVAR)":
                        round(float(row[16]), 3)
                        if row[16] is not None else 0,

                    "Yesterday Gen (kWh)":
                        round(float(row[17]), 3)
                        if row[17] is not None else 0,

                    "Today Gen (kWh)":
                        round(float(row[18]), 3)
                        if row[18] is not None else 0,

                })

        return {
            "success": True,
            "count": len(result),
            "data": result
        }

    except Exception as error:

        logger.exception(error)

        return {
            "success": False,
            "message": str(error)
        }

# =========================================
# SMB DATA API
# =========================================

@app.get("/smb-data")
async def get_smb_data(

    from_date: str = Query(...),
    to_date: str = Query(...),
    interval: int = Query(1),
    smb_no: int = Query(1)

):

    try:

        if smb_no not in [1, 2, 3, 4, 5, 6, 7]:

            return {
                "success": False,
                "message": "smb_no must be between 1 and 7"
            }

        from_date_sql = parse_date(from_date)

        to_date_sql = parse_date(to_date)

        table_name = f"dbo.SMB_{smb_no}"

        with get_db_connection() as conn:

            cursor = conn.cursor()

            query = f"""

            SELECT

                LocalCol,

                CT1, CT2, CT3, CT4,
                CT5, CT6, CT7, CT8,
                CT9, CT10, CT11, CT12,

                DC_POWER,
                DC_VOLTAGE,
                SMB_TEMP,
                TOTAL_CURRENT

            FROM {table_name}

            WHERE CAST(LocalCol AS DATE)
            BETWEEN '{from_date_sql}' AND '{to_date_sql}'

            ORDER BY LocalCol ASC

            """

            cursor.execute(query)

            rows = cursor.fetchall()

            filtered_rows = rows[::interval]

            result = []

            for row in filtered_rows:

                result.append({

                    "Date":
                        row[0].strftime("%d-%m-%Y")
                        if row[0] else "",

                    "Time":
                        row[0].strftime("%H:%M:00")
                        if row[0] else "",

                    "CT1 (A)":
                        round(float(row[1]), 3)
                        if row[1] is not None else 0,

                    "CT2 (A)":
                        round(float(row[2]), 3)
                        if row[2] is not None else 0,

                    "CT3 (A)":
                        round(float(row[3]), 3)
                        if row[3] is not None else 0,

                    "CT4 (A)":
                        round(float(row[4]), 3)
                        if row[4] is not None else 0,

                    "CT5 (A)":
                        round(float(row[5]), 3)
                        if row[5] is not None else 0,

                    "CT6 (A)":
                        round(float(row[6]), 3)
                        if row[6] is not None else 0,

                    "CT7 (A)":
                        round(float(row[7]), 3)
                        if row[7] is not None else 0,

                    "CT8 (A)":
                        round(float(row[8]), 3)
                        if row[8] is not None else 0,

                    "CT9 (A)":
                        round(float(row[9]), 3)
                        if row[9] is not None else 0,

                    "CT10 (A)":
                        round(float(row[10]), 3)
                        if row[10] is not None else 0,

                    "CT11 (A)":
                        round(float(row[11]), 3)
                        if row[11] is not None else 0,

                    "CT12 (A)":
                        round(float(row[12]), 3)
                        if row[12] is not None else 0,

                    "DC Power (kW)":
                        round(float(row[13]), 3)
                        if row[13] is not None else 0,

                    "DC Voltage (V)":
                        round(float(row[14]), 3)
                        if row[14] is not None else 0,

                    "SMB Temp (°C)":
                        round(float(row[15]), 3)
                        if row[15] is not None else 0,

                    "Total Current (A)":
                        round(float(row[16]), 3)
                        if row[16] is not None else 0,

                })

        return {
            "success": True,
            "count": len(result),
            "data": result
        }

    except Exception as error:

        logger.exception(error)

        return {
            "success": False,
            "message": str(error)
        }

# =========================================
# WMS DATA API
# =========================================

@app.get("/wms-data")
async def get_wms_data(

    from_date: str = Query(...),
    to_date: str = Query(...),
    interval: int = Query(1)

):

    try:

        from_date_sql = parse_date(from_date)

        to_date_sql = parse_date(to_date)

        with get_db_connection() as conn:

            cursor = conn.cursor()

            query = f"""

            SELECT

                LocalCol,
                AIR_PRESSURE,
                AMBIENT_TEMP,
                AVG_AMBIENT_TEMP,
                AVG_MODUEL_TEMP,
                CUMM_HORIZANDAL_RADIATION,
                CUMM_TILT_IRRADIATION,
                HORIZANDAL_RADIATION,
                HUMIDITY,
                MODUEL_TEMP,
                PEAK_GHI,
                PEAK_TILT_IRRADIATION,
                TILT_IRRADIATION,
                WIND_DIRECTION,
                WIND_SPEED,
                RAIN

            FROM dbo.WMS

            WHERE CAST(LocalCol AS DATE)
            BETWEEN '{from_date_sql}' AND '{to_date_sql}'

            ORDER BY LocalCol ASC

            """

            cursor.execute(query)

            rows = cursor.fetchall()

            filtered_rows = rows[::interval]

            result = []

            for row in filtered_rows:

                result.append({

                    "Date":
                        row[0].strftime("%d-%m-%Y")
                        if row[0] else "",

                    "Time":
                        row[0].strftime("%H:%M:00")
                        if row[0] else "",

                    "Air Pressure":
                        round(float(row[1]), 3)
                        if row[1] is not None else 0,

                    "Ambient Temp":
                        round(float(row[2]), 3)
                        if row[2] is not None else 0,

                    "Avg Ambient Temp":
                        round(float(row[3]), 3)
                        if row[3] is not None else 0,

                    "Avg Moduel Temp":
                        round(float(row[4]), 3)
                        if row[4] is not None else 0,

                    "Cumm Horizontal Radiation":
                        round(float(row[5]), 3)
                        if row[5] is not None else 0,

                    "Cumm Tilt Irradiation":
                        round(float(row[6]), 3)
                        if row[6] is not None else 0,

                    "Horizontal Radiation":
                        round(float(row[7]), 3)
                        if row[7] is not None else 0,

                    "Humidity":
                        round(float(row[8]), 3)
                        if row[8] is not None else 0,

                    "Moduel Temp":
                        round(float(row[9]), 3)
                        if row[9] is not None else 0,

                    "Peak GHI":
                        round(float(row[10]), 3)
                        if row[10] is not None else 0,

                    "Peak Tilt Irradiation":
                        round(float(row[11]), 3)
                        if row[11] is not None else 0,

                    "Tilt Irradiation":
                        round(float(row[12]), 3)
                        if row[12] is not None else 0,

                    "Wind Direction":
                        round(float(row[13]), 3)
                        if row[13] is not None else 0,

                    "Wind Speed":
                        round(float(row[14]), 3)
                        if row[14] is not None else 0,

                    "Rain":
                        round(float(row[15]), 3)
                        if row[15] is not None else 0,

                })

        return {
            "success": True,
            "count": len(result),
            "data": result
        }

    except Exception as error:

        logger.exception(error)

        return {
            "success": False,
            "message": str(error)
        }



        # =========================================
# DGR DATA API
# =========================================

@app.get("/dgr-data")
async def get_dgr_data(

    from_date: str = Query(...),
    to_date:   str = Query(...),
    interval:  int = Query(1)

):

    try:

        from_date_sql = parse_date(from_date)
        to_date_sql   = parse_date(to_date)

        with get_db_connection() as conn:

            cursor = conn.cursor()

            query = f"""

            SELECT

                LocalCol,
                ICOG_MFM_TODAY_EXP,
                ICOG_MFM_TODAY_IMP,
                INV_TODAY_GENERATION,
                ACDB_TODAY_ENERGY,
                GTI,
                GHI,
                CUMM_GTI,
                CUMM_GHI,
                INV_TOTAL_ENERGY,
                PLANT_PR,
                ICOG_MFM_TOTAL_ENERGY,
                AVG_AMBIENT_TEMP,
                AVG_MODULE_TEMP,
                GHI_PEAK,
                GHI_PEAK_HR,
                GHI_PEAK_MIN,
                GTI_PEAK,
                GTI_PEAK_HR,
                GTI_PEAK_MIN,
                ICOG_MFM_PEAK_HR,
                ICOG_MFM_PEAK_MIN,
                INV1_PEAK_HR,
                INV1_PEAK_MIN,
                INV1_PEAK_VALUE,
                MFM_ACT_PWR_PEAK,
                STP_HR,
                STP_MIN,
                STRT_HR,
                STRT_MIN,
                CO2

            FROM dbo.DGR

            WHERE CAST(LocalCol AS DATE)
            BETWEEN '{from_date_sql}' AND '{to_date_sql}'

            ORDER BY LocalCol ASC

            """

            cursor.execute(query)
            rows = cursor.fetchall()

            filtered_rows = rows[::interval]

            result = []

            for row in filtered_rows:

                result.append({

                    "Date":
                        row[0].strftime("%d-%m-%Y")
                        if row[0] else "",

                    "Time":
                        row[0].strftime("%H:%M:00")
                        if row[0] else "",

                    "ICOG_MFM_TODAY_EXP":
                        round(float(row[1]), 3)
                        if row[1] is not None else 0,

                    "ICOG_MFM_TODAY_IMP":
                        round(float(row[2]), 3)
                        if row[2] is not None else 0,

                    "INV_TODAY_GENERATION":
                        round(float(row[3]), 3)
                        if row[3] is not None else 0,

                    "ACDB_TODAY_ENERGY":
                        round(float(row[4]), 3)
                        if row[4] is not None else 0,

                    "GTI":
                        round(float(row[5]), 3)
                        if row[5] is not None else 0,

                    "GHI":
                        round(float(row[6]), 3)
                        if row[6] is not None else 0,

                    "CUMM_GTI":
                        round(float(row[7]), 3)
                        if row[7] is not None else 0,

                    "CUMM_GHI":
                        round(float(row[8]), 3)
                        if row[8] is not None else 0,

                    "INV_TOTAL_ENERGY":
                        round(float(row[9]), 3)
                        if row[9] is not None else 0,

                    "PLANT_PR":
                        round(float(row[10]), 3)
                        if row[10] is not None else 0,

                    "ICOG_MFM_TOTAL_ENERGY":
                        round(float(row[11]), 3)
                        if row[11] is not None else 0,

                    "AVG_AMBIENT_TEMP":
                        round(float(row[12]), 3)
                        if row[12] is not None else 0,

                    "AVG_MODULE_TEMP":
                        round(float(row[13]), 3)
                        if row[13] is not None else 0,

                    "GHI_PEAK":
                        round(float(row[14]), 3)
                        if row[14] is not None else 0,

                    "GHI_PEAK_HR":
                        round(float(row[15]), 3)
                        if row[15] is not None else 0,

                    "GHI_PEAK_MIN":
                        round(float(row[16]), 3)
                        if row[16] is not None else 0,

                    "GTI_PEAK":
                        round(float(row[17]), 3)
                        if row[17] is not None else 0,

                    "GTI_PEAK_HR":
                        round(float(row[18]), 3)
                        if row[18] is not None else 0,

                    "GTI_PEAK_MIN":
                        round(float(row[19]), 3)
                        if row[19] is not None else 0,

                    "ICOG_MFM_PEAK_HR":
                        round(float(row[20]), 3)
                        if row[20] is not None else 0,

                    "ICOG_MFM_PEAK_MIN":
                        round(float(row[21]), 3)
                        if row[21] is not None else 0,

                    "INV1_PEAK_HR":
                        round(float(row[22]), 3)
                        if row[22] is not None else 0,

                    "INV1_PEAK_MIN":
                        round(float(row[23]), 3)
                        if row[23] is not None else 0,

                    "INV1_PEAK_VALUE":
                        round(float(row[24]), 3)
                        if row[24] is not None else 0,

                    "MFM_ACT_PWR_PEAK":
                        round(float(row[25]), 3)
                        if row[25] is not None else 0,

                    "STP_HR":
                        round(float(row[26]), 3)
                        if row[26] is not None else 0,

                    "STP_MIN":
                        round(float(row[27]), 3)
                        if row[27] is not None else 0,

                    "STRT_HR":
                        round(float(row[28]), 3)
                        if row[28] is not None else 0,

                    "STRT_MIN":
                        round(float(row[29]), 3)
                        if row[29] is not None else 0,

                    "CO2":
                        round(float(row[30]), 3)
                        if row[30] is not None else 0,

                })

        return {
            "success": True,
            "count":   len(result),
            "data":    result
        }

    except Exception as error:

        logger.exception(error)

        return {
            "success": False,
            "message": str(error)
        }

# =========================================
# RUN SERVER
# =========================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=True
    )