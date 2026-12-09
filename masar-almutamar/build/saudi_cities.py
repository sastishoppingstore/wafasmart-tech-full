# Comprehensive list of major cities in Saudi Arabia (all 24 governorates covered).
SAUDI_CITIES = [
    "Riyadh", "Jeddah", "Makkah", "Madinah", "Dammam", "Khobar", "Dhahran",
    "Al Ahsa", "Hofuf", "Qatif", "Jubail", "Hafar Al-Batin", "Ras Tanura",
    "Tabuk", "Duba", "Buraidah", "Unaizah", "Al Rass", "Mithnab", "Dawadmi",
    "Al Majmaah", "Al Kharj", "Diriyah", "Shaqra", "Hail", "Baqa'a",
    "Arar", "Rafha", "Sakaka", "Qurayyat", "Turaif", "Najran", "Sharurah",
    "Jazan", "Sabya", "Abu Arish", "Samtah", "Abha", "Khamis Mushait",
    "Bisha", "Mahayel", "Namas", "Sarat Abidah", "Taif", "Ranyah", "Turbah",
    "Al Baha", "Baljurashi", "Al Mandaq", "Al Ula", "Madain Saleh", "Yanbu",
    "Rabigh", "Jeddah East", "Riyadh North", "King Abdullah Economic City",
    "Jeddah Airport City", "Dammam North", "King Fahd International Airport",
    "Prince Mohammad Bin Abdulaziz Airport", "King Abdulaziz International Airport",
    "King Abdullah Bin Abdulaziz Airport", "King Faisal Airport",
    "Al Mashair", "Mina", "Muzdalifah", "Arafat", "Mount Arafat",
    "Jabal Uhud", "Masjid Quba", "Qiblatain", "Masjid an-Nabawi", "Masjid al-Haram",
]

AREA_SERVED = (
    [{"@type": "Country", "name": "Saudi Arabia"}]
    + [{"@type": "City", "name": c} for c in SAUDI_CITIES]
)
