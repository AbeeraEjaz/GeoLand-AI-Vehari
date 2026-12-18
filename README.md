# 🌍 GeoLand AI

### Vehari Land Cover Intelligence (2021–2024)

**Multi-Temporal Land Use and Land Cover Mapping & Change Detection in Vehari District, Punjab, Pakistan**

[![Google Earth Engine](https://img.shields.io/badge/Google%20Earth%20Engine-4285F4?style=flat-square&logo=google&logoColor=white)](https://earthengine.google.com/)
[![Sentinel-2](https://img.shields.io/badge/Sentinel--2-ESA%20Copernicus-003399?style=flat-square)](https://www.copernicus.eu/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)

---

## 📖 Abstract

**GeoLand AI** is a geospatial research project that maps land use and land cover (LULC) and detects multi-temporal land cover transitions in **Vehari District, Punjab, Pakistan**.

Using **Sentinel-2 Surface Reflectance (10m)** imagery and **Google Earth Engine**, a **Random Forest classifier (150 trees)** was trained on **ESA WorldCover 2021** reference labels with spectral features including **NDVI, NDWI, and NDBI**.

The trained model was applied to **2021** and **2024** imagery to quantify class-wise area changes and produce transition statistics.

---

## 🗺️ Study Area

| Attribute | Details |
|---|---|
| **District** | Vehari, Punjab, Pakistan |
| **Coordinates** | ~29.5°N – 30.4°N, 71.6°E – 72.7°E |
| **Total Classified Area** | 5,212.69 km² |
| **Dominant Land Cover** | Cropland (~57% in 2021) |

---

## 🛠️ Methodology

1. **Satellite Data:** Sentinel-2 Surface Reflectance Harmonized (10m), 2021 & 2024
2. **Cloud Masking:** SCL-based pixel masking
3. **Spectral Indices:** NDVI, NDWI, NDBI
4. **Features:** 6 spectral bands (B2, B3, B4, B8, B11, B12) + 3 indices = 9 features
5. **Reference Labels:** ESA WorldCover v200 (2021), remapped to 4 classes
6. **Sampling:** Stratified sampling — 400 points per class (total 1,600)
7. **Train/Test Split:** 80% training / 20% validation
8. **Classifier:** Random Forest (`smileRandomForest`, 150 trees)
9. **Validation:** Confusion matrix, Overall Accuracy, Kappa coefficient
10. **Change Detection:** Transition matrix (2021 → 2024) + area statistics

---

## 📊 Results

### Model Performance

| Metric | Value |
|---|---|
| Training Accuracy | 99.52% |
| Training Kappa | 0.994 |
| **Validation Accuracy** | **76.63%** |
| **Validation Kappa** | **0.689** |

### Validation Confusion Matrix

| Reference ↓ / Predicted → | Water | Tree | Crop | Built-up |
|---|---|---|---|---|
| **Water** | 80 | 0 | 0 | 4 |
| **Tree Cover** | 1 | 54 | 23 | 3 |
| **Cropland** | 0 | 25 | 54 | 9 |
| **Built-up** | 2 | 11 | 1 | 71 |

---

## 🌾 Land Cover Distribution

| Class | 2021 (km²) | 2021 % | 2024 (km²) | 2024 % | Change (km²) | Change (%) |
|---|---|---|---|---|---|---|
| 💧 Water | 42.64 | 0.82% | 51.67 | 0.99% | +9.03 | +21.18% |
| 🌳 Tree Cover | 1,422.06 | 27.28% | 2,323.69 | 44.58% | +901.63 | +63.40% |
| 🌾 Cropland | 2,969.64 | 56.97% | 1,846.12 | 35.42% | −1,123.52 | −37.83% |
| 🏙️ Built-up | 778.35 | 14.93% | 991.22 | 19.02% | +212.87 | +27.35% |
| **Total** | **5,212.69** | **100%** | **5,212.69** | **100%** | — | — |

---

## 🔍 Interpretation

- **Built-up (+27.35%)** and **Water (+21.18%)** changes are consistent with urban expansion and hydrological variability.
- **Cropland (−37.83%)** and **Tree Cover (+63.40%)** shifts are influenced by **temporal crop-cycle differences** and **classification uncertainty**.
- Results represent **relative change analysis**, not independently validated absolute change.

---

## ⚠️ Limitations

- Validation used **ESA WorldCover 2021 reference labels**, not independent field ground truth.
- Temporal mismatch between **2021 and 2024 crop cycles** affects class transitions.
- **Validation accuracy (76.63%)** introduces uncertainty in per-pixel change detection.

---

## 📁 Repository Structure

| Path | Description |
|---|---|
| `notebooks/GeoLand_AI_Analysis.ipynb` | Python analysis: area stats, charts |
| `outputs/Vehari_2021_map.png` | 2021 LULC map (GEE) |
| `outputs/Vehari_2024_map.png` | 2024 LULC map (GEE) |
| `outputs/Vehari_Change_map.png` | Change detection map |
| `outputs/bar_chart_final.png` | 2021 vs 2024 area comparison |
| `outputs/pie_charts_final.png` | Class distribution |
| `data/README.md` | Google Drive links (GeoTIFFs) |

---

## 💻 Tech Stack

| Layer | Tools |
|---|---|
| Cloud Processing | Google Earth Engine (JavaScript API) |
| Satellite Data | Sentinel-2 SR Harmonized (ESA Copernicus) |
| Reference Labels | ESA WorldCover 2021 |
| Machine Learning | Random Forest (`smileRandomForest`, 150 trees) |
| Python Analysis | `rasterio`, `numpy`, `pandas`, `matplotlib`, `pyproj` |
| Environment | Google Colab |
| Version Control | Git & GitHub |

---

## 🚀 Future Work

- [ ] Independent ground-truth validation (field samples / high-res imagery)
- [ ] Dynamic World integration for temporal consistency
- [ ] Interactive **Streamlit Dashboard**
- [ ] Multi-year time series (2019–2024)
- [ ] Comparison with SVM, XGBoost, and CNN classifiers

---

## 👩‍💻 Author

**Abeera Ejaz**  
Computer Science Background · Aspiring Geospatial AI Researcher  
📍 Punjab, Pakistan

- GitHub: [@AbeeraEjaz](https://github.com/AbeeraEjaz)

---

## 📜 License & Acknowledgements

This project is developed for **academic and research purposes** (CDE Master's application portfolio).

**Data Acknowledgements:**
- **Sentinel-2** — European Space Agency (ESA) Copernicus Programme
- **ESA WorldCover** — ESA WorldCover project
- **Google Earth Engine** — Google Earth Engine platform

---

⭐ *If you find this project useful, please consider starring the repository!*
