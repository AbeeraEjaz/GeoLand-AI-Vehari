// ============================================================
// GeoLand AI – Vehari Land Cover Intelligence (2021–2024)
// Google Earth Engine JavaScript Workflow
// Author: Abeera Ejaz
// Description: End-to-end LULC classification and change detection
// ============================================================

// 1. VEHARI DISTRICT BOUNDARY (FAO GAUL 2015 Level 2)
var districts = ee.FeatureCollection('FAO/GAUL/2015/level2');
var vehariFC = districts
  .filter(ee.Filter.eq('ADM0_NAME', 'Pakistan'))
  .filter(ee.Filter.eq('ADM1_NAME', 'Punjab'))
  .filter(ee.Filter.eq('ADM2_NAME', 'Vehari District'));

var studyArea = vehariFC.geometry();
print('Vehari Features:', vehariFC.size());

Map.centerObject(vehariFC, 10);
Map.addLayer(vehariFC, {color: 'red'}, 'Vehari Boundary');

// 2. CLOUD MASKING FUNCTION (SCL-based pixel masking)
function maskS2Clouds(image) {
  var scl = image.select('SCL');
  // SCL values: 4=vegetation, 5=bare, 6=water, 7=unclassified,
  // 8=cloud medium prob, 9=cloud high prob, 10=cirrus, 11=snow
  var mask = scl.neq(8).and(scl.neq(9)).and(scl.neq(10)).and(scl.neq(3));
  return image.updateMask(mask);
}

// 3. SENTINEL-2 COMPOSITE – 2021
var s2_2021 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(studyArea)
  .filterDate('2021-01-01', '2022-01-01')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .map(maskS2Clouds);

print('S2 2021 image count:', s2_2021.size());
var composite2021 = s2_2021.median().clip(studyArea);

// 4. SPECTRAL INDICES – 2021
var ndvi21 = composite2021.normalizedDifference(['B8', 'B4']).rename('NDVI');
var ndwi21 = composite2021.normalizedDifference(['B3', 'B8']).rename('NDWI');
var ndbi21 = composite2021.normalizedDifference(['B11', 'B8']).rename('NDBI');
var img2021 = composite2021.addBands([ndvi21, ndwi21, ndbi21]);

// 5. REFERENCE LABELS (ESA WorldCover v200 2021, 4 classes)
var lc = ee.Image('ESA/WorldCover/v200/2021').clip(studyArea);
var remapped = lc.remap(
  [80, 10, 40, 50],
  [0,  1,  2,  3]
).rename('landcover');
remapped = remapped.updateMask(remapped.gte(0).and(remapped.lte(3)));

// 6. FEATURE STACK + STRATIFIED SAMPLING
var bands = ['B2', 'B3', 'B4', 'B8', 'B11', 'B12', 'NDVI', 'NDWI', 'NDBI'];
var imgWithLabel = img2021.select(bands).addBands(remapped);

var samples = imgWithLabel.stratifiedSample({
  numPoints: 400,
  classBand: 'landcover',
  region: studyArea,
  scale: 20,
  geometries: false,
  tileScale: 4
});
print('Total Samples:', samples.size());

samples = samples.randomColumn('random');
var training = samples.filter(ee.Filter.lt('random', 0.8));
var validation = samples.filter(ee.Filter.gte('random', 0.8));
print('Training Samples:', training.size());
print('Validation Samples:', validation.size());

// 7. RANDOM FOREST TRAINING
var classifier = ee.Classifier.smileRandomForest(150).train({
  features: training,
  classProperty: 'landcover',
  inputProperties: bands
});

// 8. ACCURACY ASSESSMENT
var trainMatrix = classifier.confusionMatrix();
print('Training Accuracy:', trainMatrix.accuracy());
print('Training Kappa:', trainMatrix.kappa());

var validated = validation.classify(classifier);
var valMatrix = validated.errorMatrix('landcover', 'classification');
print('Validation Accuracy:', valMatrix.accuracy());
print('Validation Kappa:', valMatrix.kappa());
print('Confusion Matrix:', valMatrix);

// 9. 2021 CLASSIFICATION MAP
var classified2021 = img2021.select(bands).classify(classifier).clip(studyArea);
var palette = ['0000FF','006400','FFFF00','FF0000']; // Water, Tree, Crop, Built-up
Map.addLayer(classified2021, {min: 0, max: 3, palette: palette}, 'Vehari RF 2021');

// 10. 2021 AREA STATISTICS (30m grid within district boundary)
var class2021_30 = classified2021.reproject({crs: 'EPSG:4326', scale: 30});
var hist2021 = class2021_30.reduceRegion({
  reducer: ee.Reducer.frequencyHistogram(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e13,
  tileScale: 4
});
var pixelCounts21 = ee.Dictionary(hist2021.get('classification'));
var pixelSizeKm2 = ee.Number(900).divide(1e6);
var areas2021 = pixelCounts21.map(function(k, v) {
  return ee.Number(v).multiply(pixelSizeKm2);
});
print('=== Vehari 2021 Class Areas (km²) ===', areas2021);

// 11. SENTINEL-2 COMPOSITE – 2024
var s2_2024 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(studyArea)
  .filterDate('2024-01-01', '2025-01-01')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .map(maskS2Clouds);

print('S2 2024 image count:', s2_2024.size());
var composite2024 = s2_2024.median().clip(studyArea);

// 12. SPECTRAL INDICES – 2024
var ndvi24 = composite2024.normalizedDifference(['B8', 'B4']).rename('NDVI');
var ndwi24 = composite2024.normalizedDifference(['B3', 'B8']).rename('NDWI');
var ndbi24 = composite2024.normalizedDifference(['B11', 'B8']).rename('NDBI');
var img2024 = composite2024.addBands([ndvi24, ndwi24, ndbi24]);

// 13. 2024 CLASSIFICATION (same trained classifier)
var classified2024 = img2024.select(bands).classify(classifier).clip(studyArea);
Map.addLayer(classified2024, {min: 0, max: 3, palette: palette}, 'Vehari RF 2024');

// 14. 2024 AREA STATISTICS
var class2024_30 = classified2024.reproject({crs: 'EPSG:4326', scale: 30});
var hist2024 = class2024_30.reduceRegion({
  reducer: ee.Reducer.frequencyHistogram(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e13,
  tileScale: 4
});
var pixelCounts24 = ee.Dictionary(hist2024.get('classification'));
var areas2024 = pixelCounts24.map(function(k, v) {
  return ee.Number(v).multiply(pixelSizeKm2);
});
print('=== Vehari 2024 Class Areas (km²) ===', areas2024);

// 15. CHANGE DETECTION (2021 vs 2024)
var changed = classified2024.neq(classified2021).clip(studyArea);
Map.addLayer(changed, {min: 0, max: 1, palette: ['white', 'red']}, 'Changed Pixels 2021-2024');

var changedArea = changed.reproject({crs: 'EPSG:4326', scale: 30})
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: studyArea,
    scale: 30,
    maxPixels: 1e13,
    tileScale: 4
  });
print('Total Changed Area (km²):', ee.Number(changedArea.get('classification')).divide(1e6));

// 16. EXPORT TASKS TO GOOGLE DRIVE
Export.image.toDrive({
  image: classified2021,
  description: 'Vehari_LULC_RF_2021',
  fileNamePrefix: 'Vehari_LULC_RF_2021',
  region: studyArea,
  scale: 10,
  maxPixels: 1e13,
  folder: 'GeoLand_AI'
});

Export.image.toDrive({
  image: classified2024,
  description: 'Vehari_LULC_RF_2024',
  fileNamePrefix: 'Vehari_LULC_RF_2024',
  region: studyArea,
  scale: 10,
  maxPixels: 1e13,
  folder: 'GeoLand_AI'
});

Export.image.toDrive({
  image: changed,
  description: 'Vehari_Changed_2021_2024',
  fileNamePrefix: 'Vehari_Changed_2021_2024',
  region: studyArea,
  scale: 30,
  maxPixels: 1e13,
  folder: 'GeoLand_AI'
});

print('Export tasks created! Check Tasks tab.');
