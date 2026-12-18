import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image
import os

# Page config
st.set_page_config(page_title="GeoLand AI – Vehari Land Cover Intelligence", layout="wide", page_icon="🌍")

st.title("🌍 GeoLand AI – Vehari Land Cover Intelligence (2021–2024)")
st.markdown("**Multi-Temporal Land Use and Land Cover Mapping & Change Detection in Vehari District, Punjab, Pakistan**")

# Sidebar
st.sidebar.header("Navigation")
section = st.sidebar.radio("Go to:", ["📊 Overview", "🗺️ Maps", "📈 Charts", "🔢 Data Tables", "⚠️ Limitations"])

# Data (from your actual GEE results)
classes = ['Water', 'Tree Cover', 'Cropland', 'Built-up']
area_2021 = [42.64, 1422.06, 2969.64, 778.35]
area_2024 = [51.67, 2323.69, 1846.12, 991.22]
total_2021 = sum(area_2021)
total_2024 = sum(area_2024)

# Calculate changes
changes = [a24 - a21 for a21, a24 in zip(area_2021, area_2024)]
pct_changes = [(c / a21) * 100 for c, a21 in zip(changes, area_2021)]

# Metrics data
accuracy = 0.7663
kappa = 0.689
train_acc = 0.9952

# --- OVERVIEW ---
if section == "📊 Overview":
    st.header("Project Overview")
    st.markdown("""
    **GeoLand AI** is a geospatial research project that maps land use and land cover (LULC) and detects multi-temporal changes in **Vehari District, Punjab, Pakistan**.
    
    - **Satellite Data:** Sentinel-2 Surface Reflectance (10m), 2021 & 2024
    - **Cloud Masking:** SCL-based pixel masking
    - **Features:** 6 spectral bands + NDVI, NDWI, NDBI (9 features)
    - **Classifier:** Random Forest (150 trees)
    - **Reference Labels:** ESA WorldCover 2021
    - **Validation Accuracy:** 76.63% (Kappa 0.689)
    """)
    
    col1, col2, col3 = st.columns(3)
    col1.metric("Validation Accuracy", f"{accuracy*100:.2f}%")
    col2.metric("Validation Kappa", f"{kappa:.3f}")
    col3.metric("Training Accuracy", f"{train_acc*100:.2f}%")
    
    st.info("⚠️ Results represent relative change analysis; independent ground-truth validation is ongoing.")

# --- MAPS ---
elif section == "🗺️ Maps":
    st.header("Spatial Maps")
    map_choice = st.selectbox("Select Map:", ["Vehari 2021 LULC", "Vehari 2024 LULC", "Change Detection 2021–2024"])
    
    # Paths (relative to repo root)
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if map_choice == "Vehari 2021 LULC":
        img_path = os.path.join(base, "outputs", "Vehari_2021_map.png")
    elif map_choice == "Vehari 2024 LULC":
        img_path = os.path.join(base, "outputs", "Vehari_2024_map.png")
    else:
        img_path = os.path.join(base, "outputs", "Vehari_Change_map.png")
    
    if os.path.exists(img_path):
        st.image(Image.open(img_path), caption=map_choice, use_column_width=True)
    else:
        st.warning(f"Image not found: {img_path}")
    
    st.markdown("""
    **Legend:** 💧 Water (Blue) · 🌳 Tree Cover (Green) · 🌾 Cropland (Yellow) · 🏙️ Built-up (Red)
    """)

# --- CHARTS ---
elif section == "📈 Charts":
    st.header("Area Statistics & Charts")
    
    # Bar chart
    fig, ax = plt.subplots(figsize=(10, 5))
    x = np.arange(len(classes))
    width = 0.35
    colors = ['#0000FF', '#006400', '#FFFF00', '#FF0000']
    ax.bar(x - width/2, area_2021, width, label='2021', color=colors, alpha=0.7, edgecolor='black')
    ax.bar(x + width/2, area_2024, width, label='2024', color=colors, alpha=1.0, edgecolor='black')
    ax.set_ylabel('Area (km²)')
    ax.set_title('Vehari Land Cover Area: 2021 vs 2024')
    ax.set_xticks(x)
    ax.set_xticklabels(classes)
    ax.legend()
    st.pyplot(fig)
    
    # Pie charts
    fig2, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))
    ax1.pie(area_2021, labels=classes, colors=colors, autopct='%1.1f%%', startangle=90)
    ax1.set_title('2021 Distribution')
    ax2.pie(area_2024, labels=classes, colors=colors, autopct='%1.1f%%', startangle=90)
    ax2.set_title('2024 Distribution')
    st.pyplot(fig2)

# --- DATA TABLES ---
elif section == "🔢 Data Tables":
    st.header("Land Cover Area Statistics")
    
    df = pd.DataFrame({
        'Class': classes,
        '2021 (km²)': area_2021,
        '2021 %': [round(a/total_2021*100, 2) for a in area_2021],
        '2024 (km²)': area_2024,
        '2024 %': [round(a/total_2024*100, 2) for a in area_2024],
        'Change (km²)': [round(c, 2) for c in changes],
        'Change %': [round(p, 2) for p in pct_changes]
    })
    st.dataframe(df, use_container_width=True)
    
    st.subheader("Summary")
    st.markdown(f"""
    - **Total Analyzed Area:** {total_2021:.2f} km²
    - **Dominant Class (2021):** Cropland ({area_2021[2]/total_2021*100:.2f}%)
    - **Largest Increase:** Tree Cover (+{changes[1]:.2f} km², +{pct_changes[1]:.2f}%)
    - **Largest Decrease:** Cropland ({changes[2]:.2f} km², {pct_changes[2]:.2f}%)
    """)

# --- LIMITATIONS ---
elif section == "⚠️ Limitations":
    st.header("Limitations & Scientific Note")
    st.warning("""
    **Important Limitations:**
    
    1. **Reference Labels:** Validation used ESA WorldCover 2021 labels, not independent field ground truth.
    2. **Temporal Mismatch:** 2021 and 2024 crop cycles (Rabi/Kharif) differ, influencing class transitions.
    3. **Validation Accuracy:** 76.63% (Kappa 0.689) introduces ~23% uncertainty in per-pixel change detection.
    4. **Boundary Note:** Analysed area (5,212.69 km²) is ~19.4% larger than official district area (4,364 km²) due to GAUL boundary generalization.
    
    **Interpretation:**
    - Built-up (+27.35%) and Water (+21.18%) changes are consistent with urban expansion and hydrological variability.
    - Cropland (−37.83%) and Tree Cover (+63.40%) shifts are heavily influenced by temporal crop-cycle differences, not actual land transformation.
    """)
