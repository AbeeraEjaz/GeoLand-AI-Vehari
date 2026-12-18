# Data Files – GeoLand AI (Vehari)

The GeoTIFF files generated from Google Earth Engine are stored in the Google Drive folder below due to size constraints (10–15 MB each):

🔗 **[Google Drive – GeoLand_AI Folder](https://drive.google.com/drive/folders/1bWuoHP1SBgwDsXkC4whntW66XtJTE3R-?usp=drive_link)**

## Files Available:
- `Vehari_LULC_RF_2021.tif` – Land Cover Classification 2021
- `Vehari_LULC_RF_2024.tif` – Land Cover Classification 2024
- `Vehari_Changed_2021_2024.tif` – Change Detection Map (2021–2024)

## How to Generate
All files were generated in Google Earth Engine using:
- Sentinel-2 Surface Reflectance (10m)
- Random Forest (150 trees)
- ESA WorldCover 2021 reference labels
- Spectral indices: NDVI, NDWI, NDBI

Code is available in `notebooks/GeoLand_AI_Analysis.ipynb`.