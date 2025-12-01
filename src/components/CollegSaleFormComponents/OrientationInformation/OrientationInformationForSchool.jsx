import React, { useEffect, useState, useMemo } from "react";
import styles from "./OrientationInformation.module.css";
import { useFormikContext } from "formik";

import {
  orientationInfoFieldsForSchool,
  orientationInfoFieldsLayoutForSchool
} from "./orientationFieldsForSchool";

import { renderField } from "../../../utils/renderField";

// API Hooks
import {
  useGetAllCities,
  useGetCampuesByCity,
  useGetClassesByCampus,
  useGetOrientationByClass,
  useGetStudentTypeByClass,
  useGetOrientationDatesAndFee,
  useGetBranchFeeByCampus,
} from "../../../queires/saleApis/clgSaleApis";

import { formatToDDMMYYYY } from "../../../utils/dateConverter";
import { formatFee } from "../../../utils/feeFormat";

// Helper functions
const cityLabel = (c) => c?.name ?? "";
const cityId = (c) => c?.id ?? null;

const campusLabel = (c) => c?.name ?? "";
const campusId = (c) => c?.id ?? null;

const classLabel = (c) => c?.className ?? c?.name ?? c?.label ?? "";
const classId = (c) => c?.classId ?? c?.id ?? null;

const orientationLabel = (o) => o?.name ?? "";
const orientationId = (o) => o?.id ?? null;

const studentTypeLabel = (s) => s?.name ?? "";
const studentTypeId = (s) => s?.id ?? null;

const asArray = (v) => (Array.isArray(v) ? v : []);

const OrientationInformationForSchool = ({ initialAcademicYear, initialAcademicYearId, initialCampusName, initialCampusId, initialCityName, initialCityId }) => {
  const { values, setFieldValue } = useFormikContext();

  // Selected IDs for cascading dropdowns - Initialize with function to ensure immediate setting
  const [selectedCityId, setSelectedCityId] = useState(() => {
    const cityId = initialCityId ? Number(initialCityId) : null;
    console.log("🏫 Initializing selectedCityId:", cityId, "from initialCityId:", initialCityId);
    return cityId;
  });
  const [selectedCampusId, setSelectedCampusId] = useState(() => {
    const campusId = initialCampusId ? Number(initialCampusId) : null;
    console.log("🏫 Initializing selectedCampusId:", campusId, "from initialCampusId:", initialCampusId);
    return campusId;
  });
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedOrientationId, setSelectedOrientationId] = useState(null);

  console.log("🏫 OrientationInformationForSchool - Component rendered");
  console.log("📥 Props received:", {
    initialAcademicYear,
    initialAcademicYearId,
    initialCampusName,
    initialCampusId
  });
  console.log("📋 Current Formik values:", values);
  console.log("🔑 Selected IDs:", {
    selectedCityId,
    selectedCampusId,
    selectedClassId,
    selectedOrientationId
  });

  // API calls for dynamic dropdowns
  const { data: citiesRaw = [] } = useGetAllCities();
  const { data: campusesRaw } = useGetCampuesByCity(selectedCityId);
  
  // Use effectiveCampusId to ensure API is called even if state hasn't updated
  const effectiveCampusId = selectedCampusId || (values.campusId ? Number(values.campusId) : null) || (initialCampusId ? Number(initialCampusId) : null);
  console.log("🔍 Effective Campus ID for API:", {
    selectedCampusId,
    valuesCampusId: values.campusId,
    initialCampusId,
    effectiveCampusId
  });
  
  const { data: classesRaw, isLoading: classesLoading, error: classesError } = useGetClassesByCampus(effectiveCampusId);
  console.log("📚 Classes API Response:", {
    effectiveCampusId,
    classesRaw,
    classesLoading,
    classesError,
    classesCount: Array.isArray(classesRaw) ? classesRaw.length : 0
  });
  
  const { data: orientationRaw } = useGetOrientationByClass(
    selectedClassId,
    effectiveCampusId
  );
  const { data: studentTypeRaw } = useGetStudentTypeByClass(
    effectiveCampusId,
    selectedClassId
  );
  const { data: orientationExtra } = useGetOrientationDatesAndFee(
    selectedOrientationId
  );
  
  // Get branch fee when campus is selected
  const { data: branchFeeData } = useGetBranchFeeByCampus(effectiveCampusId);
  console.log("💰 Branch Fee API Response:", {
    effectiveCampusId,
    branchFeeData,
    fee: branchFeeData?.fee || branchFeeData?.branchFee || branchFeeData
  });

  console.log("📊 API Data:", {
    cities: citiesRaw?.length || 0,
    campuses: campusesRaw?.length || 0,
    classes: classesRaw?.length || 0,
    orientations: orientationRaw?.length || 0,
    studentTypes: studentTypeRaw?.length || 0,
    orientationExtra: orientationExtra ? "Available" : "Not available"
  });

  // Normalize API results
  const cities = useMemo(() => asArray(citiesRaw), [citiesRaw]);
  const campuses = useMemo(() => {
    const campusesArray = asArray(campusesRaw);
    console.log("🏢 Processed Campuses Array:", campusesArray);
    console.log("🏢 First campus example:", campusesArray[0]);
    return campusesArray;
  }, [campusesRaw]);
  const classes = useMemo(() => {
    const classesArray = asArray(classesRaw);
    console.log("📚 Processed Classes Array:", classesArray);
    console.log("📚 First class example:", classesArray[0]);
    return classesArray;
  }, [classesRaw]);
  const orientations = useMemo(() => asArray(orientationRaw), [orientationRaw]);
  const studentTypes = useMemo(() => asArray(studentTypeRaw), [studentTypeRaw]);

  // Label lists for dropdowns
  const cityNames = useMemo(() => cities.map(cityLabel), [cities]);
  const campusNames = useMemo(() => campuses.map(campusLabel), [campuses]);
  const classNames = useMemo(() => {
    const names = classes.map(classLabel).filter(name => name !== "");
    console.log("📚 Class Names for Dropdown:", names);
    return names;
  }, [classes]);
  const orientationNames = useMemo(
    () => orientations.map(orientationLabel),
    [orientations]
  );
  const studentTypeNames = useMemo(
    () => studentTypes.map(studentTypeLabel),
    [studentTypes]
  );

  // Reverse maps: label → ID
  const cityNameToId = useMemo(() => {
    const m = new Map();
    cities.forEach((c) => m.set(cityLabel(c), cityId(c)));
    return m;
  }, [cities]);

  const campusNameToId = useMemo(() => {
    const m = new Map();
    campuses.forEach((c) => m.set(campusLabel(c), campusId(c)));
    return m;
  }, [campuses]);

  const classNameToId = useMemo(() => {
    const m = new Map();
    classes.forEach((c) => {
      const label = classLabel(c);
      const id = classId(c);
      if (label && id !== null) {
        m.set(label, id);
      }
    });
    console.log("📚 classNameToId Map:", Array.from(m.entries()));
    return m;
  }, [classes]);

  const orientationNameToId = useMemo(() => {
    const m = new Map();
    orientations.forEach((o) => m.set(orientationLabel(o), orientationId(o)));
    return m;
  }, [orientations]);

  const studentTypeNameToId = useMemo(() => {
    const m = new Map();
    studentTypes.forEach((s) => m.set(studentTypeLabel(s), studentTypeId(s)));
    return m;
  }, [studentTypes]);

  // Pre-populate fields from ApplicationSaleDetails
  useEffect(() => {
    console.log("🔄 useEffect - Pre-populating academicYear and academicYearId");
    if (initialAcademicYear && !values.academicYear) {
      console.log("✅ Setting academicYear:", initialAcademicYear);
      setFieldValue("academicYear", initialAcademicYear);
    }
    if (initialAcademicYearId && !values.academicYearId) {
      console.log("✅ Setting academicYearId:", initialAcademicYearId);
      setFieldValue("academicYearId", initialAcademicYearId);
    }
  }, [initialAcademicYear, initialAcademicYearId, values.academicYear, values.academicYearId, setFieldValue]);

  useEffect(() => {
    console.log("🔄 useEffect - Pre-populating city, branchName and campusId");
    const cityIdNum = initialCityId ? Number(initialCityId) : null;
    const campusIdNum = initialCampusId ? Number(initialCampusId) : null;
    
    if (cityIdNum && cityIdNum !== selectedCityId) {
      console.log("✅ Setting selectedCityId:", cityIdNum);
      setSelectedCityId(cityIdNum);
    }
    if (initialCityName && initialCityName !== "-" && !values.city) {
      console.log("✅ Setting city:", initialCityName);
      setFieldValue("city", initialCityName);
    }
    if (initialCampusName && initialCampusName !== "-" && !values.branchName) {
      console.log("✅ Setting branchName:", initialCampusName);
      setFieldValue("branchName", initialCampusName);
    }
    if (cityIdNum) {
      // Store cityId in form values
      if (values.cityId !== cityIdNum) {
        console.log("✅ Setting cityId in form:", cityIdNum);
        setFieldValue("cityId", cityIdNum);
      }
    }
    if (campusIdNum) {
      // Always ensure campusId and branchId are set in form values
      if (values.campusId !== campusIdNum) {
        console.log("✅ Setting campusId in form:", campusIdNum);
        setFieldValue("campusId", campusIdNum);
      }
      if (values.branchId !== campusIdNum) {
        console.log("✅ Setting branchId in form:", campusIdNum);
        setFieldValue("branchId", campusIdNum);
      }
      // Always ensure selectedCampusId is set to trigger API
      if (campusIdNum !== selectedCampusId) {
        console.log("✅ Setting selectedCampusId:", campusIdNum);
        setSelectedCampusId(campusIdNum);
      }
    }
  }, [initialCityName, initialCityId, initialCampusName, initialCampusId, values.city, values.branchName, values.campusId, selectedCityId, setFieldValue]);

  // Sync branchName dropdown and branch fee when campuses load and we have initialCampusId
  useEffect(() => {
    if (initialCampusId && campuses.length > 0) {
      const matchingCampus = campuses.find(c => campusId(c) === Number(initialCampusId));
      if (matchingCampus) {
        const campusLabelValue = campusLabel(matchingCampus);
        // Set branch name if not already set
        if (!values.branchName || values.branchName !== campusLabelValue) {
          console.log("✅ Found matching campus in list, setting branchName:", campusLabelValue);
          setFieldValue("branchName", campusLabelValue);
        }
        // Try to get fee from campus data if available
        if (matchingCampus?.fee || matchingCampus?.branchFee) {
          const fee = matchingCampus.fee || matchingCampus.branchFee;
          console.log("✅ Found fee in initial campus data:", fee);
          const formattedFee = typeof fee === 'number' ? formatFee(fee) : fee;
          setFieldValue("orientationFee", formattedFee);
        }
      }
    }
  }, [initialCampusId, campuses, values.branchName, setFieldValue]);

  // Handle cascading dropdown changes
  const onValuesChange = (vals) => {
    console.log("🔄 UI Change:", vals);

    // City change
    if (vals.city && cityNameToId.has(vals.city)) {
      const ctId = cityNameToId.get(vals.city);
      if (ctId !== selectedCityId) {
        setSelectedCityId(ctId);
        // Store cityId in form values
        setFieldValue("cityId", ctId);
        setFieldValue("branchName", "");
        setFieldValue("campusId", "");
        setFieldValue("branchId", "");
        setFieldValue("joiningClass", "");
        setFieldValue("classId", "");
        setFieldValue("joiningClassId", "");
        setFieldValue("orientationName", "");
        setFieldValue("orientationId", "");
        setFieldValue("studentType", "");
        setFieldValue("studentTypeId", "");
      }
    }

    // Campus/Branch change
    if (vals.branchName && campusNameToId.has(vals.branchName)) {
      const cmpsId = campusNameToId.get(vals.branchName);
      if (cmpsId !== selectedCampusId) {
        setSelectedCampusId(cmpsId);
        // Store campusId and branchId in form for backend
        setFieldValue("campusId", cmpsId);
        setFieldValue("branchId", cmpsId);
        
        // Try to get fee from campus data first (if available)
        const selectedCampus = campuses.find(c => campusId(c) === cmpsId);
        if (selectedCampus?.fee || selectedCampus?.branchFee) {
          const fee = selectedCampus.fee || selectedCampus.branchFee;
          console.log("✅ Found fee in campus data:", fee);
          const formattedFee = typeof fee === 'number' ? formatFee(fee) : fee;
          setFieldValue("orientationFee", formattedFee);
        } else {
          // Clear branch fee - it will be auto-filled when new branch fee API responds
          setFieldValue("orientationFee", "");
        }
        
        // Clear dependent fields
        setFieldValue("joiningClass", "");
        setFieldValue("classId", "");
        setFieldValue("joiningClassId", "");
        setFieldValue("orientationName", "");
        setFieldValue("orientationId", "");
        setFieldValue("studentType", "");
        setFieldValue("studentTypeId", "");
      }
    }

    // Class change
    if (vals.joiningClass && classNameToId.has(vals.joiningClass)) {
      const clsId = classNameToId.get(vals.joiningClass);
      if (clsId !== selectedClassId) {
        setSelectedClassId(clsId);
        // Store classId and joiningClassId in form values
        setFieldValue("classId", clsId);
        setFieldValue("joiningClassId", clsId);
        setFieldValue("orientationName", "");
        setFieldValue("studentType", "");
        setFieldValue("orientationFee", "");
      }
    }

    // Orientation change
    if (vals.orientationName && orientationNameToId.has(vals.orientationName)) {
      const orId = orientationNameToId.get(vals.orientationName);
      if (orId !== selectedOrientationId) {
        setSelectedOrientationId(orId);
        // Store orientationId in form values
        setFieldValue("orientationId", orId);
        setFieldValue("studentType", "");
        setFieldValue("studentTypeId", "");
      }
    }

    // Student Type change
    if (vals.studentType && studentTypeNameToId.has(vals.studentType)) {
      const stId = studentTypeNameToId.get(vals.studentType);
      // Store studentTypeId in form values
      setFieldValue("studentTypeId", stId);
    }
  };

  // Auto-fill branch fee when campus/branch is selected
  useEffect(() => {
    if (branchFeeData && effectiveCampusId) {
      // Extract fee from different possible response structures
      const fee = branchFeeData?.fee || branchFeeData?.branchFee || branchFeeData?.amount || branchFeeData;
      if (fee !== null && fee !== undefined && fee !== "") {
        console.log("✅ Auto-filling branch fee:", fee);
        // Format the fee if it's a number
        const formattedFee = typeof fee === 'number' ? formatFee(fee) : fee;
        setFieldValue("orientationFee", formattedFee);
      }
    } else if (effectiveCampusId && !branchFeeData) {
      // Clear fee if campus changes but no fee data yet
      // Don't clear if we're still loading
    }
  }, [branchFeeData, effectiveCampusId, setFieldValue]);

  // Auto-fill dates + fee when orientation is selected
  useEffect(() => {
    if (orientationExtra) {
      const o = orientationExtra;
      console.log("✅ Auto-filling orientation dates and fee:", o);
      setFieldValue("orientationStartDate", formatToDDMMYYYY(o.startDate));
      setFieldValue("orientationEndDate", formatToDDMMYYYY(o.endDate));
      // Only set orientationFee if it's not already set from branch fee
      if (o.fee && !values.orientationFee) {
        setFieldValue("orientationFee", formatFee(o.fee));
      }
    }
  }, [orientationExtra, values.orientationFee, setFieldValue]);

  // Sync IDs when labels are present but IDs are missing (for pre-populated data)
  useEffect(() => {
    // Sync cityId
    if (values.city && !values.cityId && cityNameToId.has(values.city)) {
      const id = cityNameToId.get(values.city);
      console.log("🔄 Syncing cityId:", id, "for city:", values.city);
      setFieldValue("cityId", id);
    }
    
    // Sync branchId/campusId
    if (values.branchName && (!values.branchId || !values.campusId) && campusNameToId.has(values.branchName)) {
      const id = campusNameToId.get(values.branchName);
      console.log("🔄 Syncing branchId/campusId:", id, "for branchName:", values.branchName);
      setFieldValue("branchId", id);
      setFieldValue("campusId", id);
    }
    
    // Sync classId/joiningClassId
    if (values.joiningClass && (!values.classId || !values.joiningClassId) && classNameToId.has(values.joiningClass)) {
      const id = classNameToId.get(values.joiningClass);
      console.log("🔄 Syncing classId/joiningClassId:", id, "for joiningClass:", values.joiningClass);
      setFieldValue("classId", id);
      setFieldValue("joiningClassId", id);
    }
    
    // Sync orientationId
    if (values.orientationName && !values.orientationId && orientationNameToId.has(values.orientationName)) {
      const id = orientationNameToId.get(values.orientationName);
      console.log("🔄 Syncing orientationId:", id, "for orientationName:", values.orientationName);
      setFieldValue("orientationId", id);
    }
    
    // Sync studentTypeId
    if (values.studentType && !values.studentTypeId && studentTypeNameToId.has(values.studentType)) {
      const id = studentTypeNameToId.get(values.studentType);
      console.log("🔄 Syncing studentTypeId:", id, "for studentType:", values.studentType);
      setFieldValue("studentTypeId", id);
    }
  }, [
    values.city, values.cityId,
    values.branchName, values.branchId, values.campusId,
    values.joiningClass, values.classId, values.joiningClassId,
    values.orientationName, values.orientationId,
    values.studentType, values.studentTypeId,
    cityNameToId, campusNameToId, classNameToId, orientationNameToId, studentTypeNameToId,
    setFieldValue
  ]);

  // Build dynamic options for dropdowns
  const dynamicOptions = useMemo(
    () => ({
      city: cityNames,
      branchName: campusNames,
      joiningClass: classNames,
      orientationName: orientationNames,
      studentType: studentTypeNames,
    }),
    [cityNames, campusNames, classNames, orientationNames, studentTypeNames]
  );

  // Build final field map with dynamic options
  const fieldMap = useMemo(() => {
    const fm = {};
    orientationInfoFieldsForSchool.forEach((field) => {
      fm[field.name] = {
        ...field,
        options: dynamicOptions[field.name] || field.options || [],
      };
    });
    console.log("🗺️ Field map with options:", Object.keys(fm).map(key => ({
      name: key,
      optionsCount: fm[key].options?.length || 0
    })));
    return fm;
  }, [dynamicOptions]);

  return (
    <div className={styles.clgAppSaleOrientationWrapper}>
      <div className={styles.clgAppSaleOrientationInfoTop}>
        <p className={styles.clgAppSaleOrientationHeading}>
          Orientation Information
        </p>
        <div className={styles.clgAppSalePersonalInfoSeperationLine}></div>
      </div>

      <div className={styles.clgAppSaleOrientationInfoBottom}>
        {orientationInfoFieldsLayoutForSchool.map((row) => {
          console.log("📦 Rendering row:", row.id, "with fields:", row.fields);
          return (
            <div key={row.id} className={styles.clgAppSalerow}>
              {row.fields.map((fname) => {
                if (!fname) return null; // Skip empty fields
                const fieldValue = values[fname] ?? "";
                const fieldConfig = fieldMap[fname];
                const optionsCount = fieldConfig?.options?.length || 0;
                console.log(`  📝 Field: ${fname}, Value: ${fieldValue}, Options: ${optionsCount}`);
                return (
                  <div key={fname} className={styles.clgAppSaleFieldCell}>
                    {renderField(fname, fieldMap, {
                      value: fieldValue,
                      onChange: (e) => {
                        const selectedValue = e.target.value;
                        console.log(`🔄 Field ${fname} changed to:`, selectedValue);
                        setFieldValue(fname, selectedValue);
                        
                        // Immediately store the ID when a dropdown option is selected
                        if (fname === "city" && cityNameToId.has(selectedValue)) {
                          const id = cityNameToId.get(selectedValue);
                          console.log(`✅ Storing cityId: ${id}`);
                          setFieldValue("cityId", id);
                        } else if (fname === "branchName" && campusNameToId.has(selectedValue)) {
                          const id = campusNameToId.get(selectedValue);
                          console.log(`✅ Storing branchId/campusId: ${id}`);
                          setFieldValue("branchId", id);
                          setFieldValue("campusId", id);
                        } else if (fname === "joiningClass" && classNameToId.has(selectedValue)) {
                          const id = classNameToId.get(selectedValue);
                          console.log(`✅ Storing classId/joiningClassId: ${id}`);
                          setFieldValue("classId", id);
                          setFieldValue("joiningClassId", id);
                        } else if (fname === "orientationName" && orientationNameToId.has(selectedValue)) {
                          const id = orientationNameToId.get(selectedValue);
                          console.log(`✅ Storing orientationId: ${id}`);
                          setFieldValue("orientationId", id);
                        } else if (fname === "studentType" && studentTypeNameToId.has(selectedValue)) {
                          const id = studentTypeNameToId.get(selectedValue);
                          console.log(`✅ Storing studentTypeId: ${id}`);
                          setFieldValue("studentTypeId", id);
                        }
                        
                        // Handle cascading dropdowns (skip for readOnly/disabled fields)
                        if (fieldConfig?.readOnly || fieldConfig?.disabled) return;
                        
                        onValuesChange({ ...values, [fname]: selectedValue });
                      }
                    })}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrientationInformationForSchool;
