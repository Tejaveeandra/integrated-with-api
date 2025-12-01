import React, { useMemo, useEffect, useState, useCallback } from "react";
import styles from "./OrientationInformation.module.css";

import {
  orientationInfoFields,
  orientationInfoFieldsLayout,
} from "./orientationInfoFields";

import { renderField } from "../../../utils/renderField";

// API Hooks
import {
  useGetAllCities,
  useGetCampuesByCity,
  useGetClassesByCampus,
  useGetOrientationByClass,
  useGetStudentTypeByClass,
  useGetOrientationDatesAndFee,
} from "../../../queires/saleApis/clgSaleApis";

import { formatToDDMMYYYY } from "../../../utils/dateConverter";
import {formatFee} from "../../../utils/feeFormat";

import { useFormikContext } from "formik";
import {toTitleCase} from "../../../utils/toTitleCase";

// =======================
// LABEL + ID Helpers
// =======================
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

const OrientationInformation = ({ initialAcademicYear, initialAcademicYearId, initialCampusName, initialCampusId }) => {
  const { values, setFieldValue } = useFormikContext();

  // Selected IDs - Initialize with initialCampusId to trigger API immediately
  const [selectedCityId, setSelectedCityId] = useState(null);
  const [selectedCampusId, setSelectedCampusId] = useState(() => {
    // Initialize with initialCampusId if provided, to trigger API call immediately
    return initialCampusId || null;
  });
  const [selectedClassId, setSelectedClassId] = useState(null);
  const [selectedOrientationId, setSelectedOrientationId] = useState(null);

  // API calls
  const { data: citiesRaw = [] } = useGetAllCities();
  const { data: campusesRaw } = useGetCampuesByCity(selectedCityId);
  // Use selectedCampusId to trigger classes API - this will be set from initialCampusId
  // Also check form values.campusId as fallback
  const effectiveCampusId = selectedCampusId || values.campusId || initialCampusId;
  const { data: classesRaw, isLoading: classesLoading, error: classesError } = useGetClassesByCampus(effectiveCampusId);
  console.log("Classes API Debug:", {
    selectedCampusId,
    valuesCampusId: values.campusId,
    initialCampusId,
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
  console.log("OrientationExtra 1: ", orientationExtra);
  // Normalize API results
  const cities = useMemo(() => asArray(citiesRaw), [citiesRaw]);
  const campuses = useMemo(() => asArray(campusesRaw), [campusesRaw]);
  const classes = useMemo(() => {
    const classesArray = asArray(classesRaw);
    console.log("Processed Classes Array:", classesArray);
    console.log("First class example:", classesArray[0]);
    return classesArray;
  }, [classesRaw]);
  const orientations = useMemo(() => asArray(orientationRaw), [orientationRaw]);
  const studentTypes = useMemo(() => asArray(studentTypeRaw), [studentTypeRaw]);

  // Label lists
  const cityNames = useMemo(() => cities.map(cityLabel), [cities]);
  const campusNames = useMemo(() => campuses.map(campusLabel), [campuses]);
  const classNames = useMemo(() => {
    const names = classes.map(classLabel).filter(name => name !== "");
    console.log("Class Names for Dropdown:", names);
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
    console.log("classNameToId Map:", Array.from(m.entries()));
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

  // ==============================
  // Handle UI Change (Cascading)
  // ==============================
  const onValuesChange = useCallback((vals) => {
    console.log("UI Change:", vals);

    /** ================= CITY UPDATE ================== **/
    if (vals.city && cityNameToId.has(vals.city)) {
      const ctId = cityNameToId.get(vals.city);

      if (ctId !== selectedCityId) {
        setSelectedCityId(ctId);
        // Store cityId in form values
        setFieldValue("cityId", ctId);

        // RESET CHILD FORM FIELDS
        setFieldValue("campusName", "");
        setFieldValue("joiningClass", "");
        setFieldValue("orientationName", "");
        setFieldValue("studentType", "");
        setFieldValue("orientationStartDate", "");
        setFieldValue("orientationEndDate", "");
        setFieldValue("orientationFee", "");

        // RESET CHILD STATES AND IDS
        setSelectedCampusId(null);
        setSelectedClassId(null);
        setSelectedOrientationId(null);
        setFieldValue("campusId", "");
        setFieldValue("branchId", "");
        setFieldValue("classId", "");
        setFieldValue("joiningClassId", "");
        setFieldValue("orientationId", "");
        setFieldValue("studentTypeId", "");
      }
    }

    /** ================= CAMPUS UPDATE ================== **/
    if (vals.campusName && campusNameToId.has(vals.campusName)) {
      const cpId = campusNameToId.get(vals.campusName);

      if (cpId !== selectedCampusId) {
        setSelectedCampusId(cpId);
        // Store campusId and branchId in form values
        setFieldValue("campusId", cpId);
        setFieldValue("branchId", cpId);

        // RESET CHILD FORM FIELDS
        setFieldValue("joiningClass", "");
        setFieldValue("orientationName", "");
        setFieldValue("studentType", "");
        setFieldValue("orientationStartDate", "");
        setFieldValue("orientationEndDate", "");
        setFieldValue("orientationFee", "");

        // RESET CHILD STATES AND IDS
        setSelectedClassId(null);
        setSelectedOrientationId(null);
        setFieldValue("classId", "");
        setFieldValue("joiningClassId", "");
        setFieldValue("orientationId", "");
        setFieldValue("studentTypeId", "");
      }
    }

    /** ================= CLASS UPDATE ================== **/
    if (vals.joiningClass && classNameToId.has(vals.joiningClass)) {
      const clId = classNameToId.get(vals.joiningClass);

      if (clId !== selectedClassId) {
        setSelectedClassId(clId);
        // Store classId and joiningClassId in form values
        setFieldValue("classId", clId);
        setFieldValue("joiningClassId", clId);

        // RESET CHILD FORM FIELDS
        setFieldValue("orientationName", "");
        setFieldValue("studentType", "");
        setFieldValue("orientationStartDate", "");
        setFieldValue("orientationEndDate", "");
        setFieldValue("orientationFee", "");

        // RESET CHILD STATE AND IDS
        setSelectedOrientationId(null);
        setFieldValue("orientationId", "");
        setFieldValue("studentTypeId", "");
      }
    }

    /** ================= ORIENTATION UPDATE ================== **/
    if (vals.orientationName && orientationNameToId.has(vals.orientationName)) {
      const oId = orientationNameToId.get(vals.orientationName);
      if (oId !== selectedOrientationId) {
        setSelectedOrientationId(oId);
        // Store orientationId in form values
        setFieldValue("orientationId", oId);
      }
    }

    /** ================= STUDENT TYPE UPDATE ================== **/
    if (vals.studentType && studentTypeNameToId.has(vals.studentType)) {
      const stId = studentTypeNameToId.get(vals.studentType);
      // Store studentTypeId in form values
      setFieldValue("studentTypeId", stId);
    }
  }, [cityNameToId, campusNameToId, classNameToId, orientationNameToId, studentTypeNameToId, selectedCityId, selectedCampusId, selectedClassId, selectedOrientationId, setFieldValue]);


  // ========================================
  // Pre-populate fields from ApplicationSaleDetails
  // ========================================
  useEffect(() => {
    if (initialAcademicYear && !values.academicYear) {
      setFieldValue("academicYear", initialAcademicYear);
    }
    // Store academicYearId when available
    if (initialAcademicYearId && !values.academicYearId) {
      setFieldValue("academicYearId", initialAcademicYearId);
    }
  }, [initialAcademicYear, initialAcademicYearId, values.academicYear, values.academicYearId, setFieldValue]);

  // Set selectedCampusId and campus name immediately when initial values are provided
  useEffect(() => {
    if (initialCampusId) {
      // Set selectedCampusId immediately to trigger classes API - use Number to ensure it's not a string
      const campusIdNum = Number(initialCampusId);
      if (campusIdNum && campusIdNum !== selectedCampusId) {
        console.log("Setting selectedCampusId to:", campusIdNum);
        setSelectedCampusId(campusIdNum);
      }
      // Store campusId/branchId in form values immediately
      if (values.campusId !== campusIdNum) {
        setFieldValue("campusId", campusIdNum);
        setFieldValue("branchId", campusIdNum);
      }
      // Set campus name from initialCampusName if provided
      if (initialCampusName && initialCampusName !== "-" && values.campusName !== initialCampusName) {
        setFieldValue("campusName", initialCampusName);
      }
    }
  }, [initialCampusId, initialCampusName, selectedCampusId, values.campusId, values.campusName, setFieldValue]);

  // Update campus name from loaded campuses list if it matches the ID (more accurate)
  useEffect(() => {
    if (initialCampusId && campuses.length > 0 && values.campusId === initialCampusId) {
      // Find the campus by ID in the campuses list
      const matchingCampus = campuses.find(c => campusId(c) === initialCampusId);
      if (matchingCampus) {
        const campusLabelValue = campusLabel(matchingCampus);
        // Update the label if it's different (more accurate than initialCampusName)
        if (values.campusName !== campusLabelValue) {
          setFieldValue("campusName", campusLabelValue);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCampusId, campuses.length, values.campusId]);

  // ========================================
  // Auto-fill dates + fee using formatter
  // ========================================
  useEffect(() => {
    if (orientationExtra) {
      const o = orientationExtra;
      console.log("O orientation values: ", o);
      setFieldValue("orientationStartDate", formatToDDMMYYYY(o.startDate));
      setFieldValue("orientationEndDate", formatToDDMMYYYY(o.endDate));
      setFieldValue("orientationFee", formatFee(o.fee));
    }
  }, [orientationExtra, setFieldValue]);

  // Final dropdown options
  const dynamicOptions = useMemo(
    () => ({
      city: cityNames,
      campusName: campusNames,
      joiningClass: classNames,
      orientationName: orientationNames,
      studentType: studentTypeNames,
    }),
    [cityNames, campusNames, classNames, orientationNames, studentTypeNames]
  );

  // Build final field map
  const fieldMap = useMemo(() => {
    const fm = {};
    orientationInfoFields.forEach((field) => {
      fm[field.name] = {
        ...field,
        options: dynamicOptions[field.name] || field.options || [],
      };
    });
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
        {orientationInfoFieldsLayout.map((row) => (
          <div key={row.id} className={styles.clgAppSalerow}>
            {row.fields.map((fname) => (
              <div key={fname} className={styles.clgAppSaleFieldCell}>
                {renderField(fname, fieldMap, {
                  value: values[fname] ?? "",
                  onChange: (e) => {
                    setFieldValue(fname, e.target.value);

                    // ❌ do NOT cascade for readOnly fields
                    if (fieldMap[fname]?.readOnly) return;

                    onValuesChange({ ...values, [fname]: e.target.value });
                  },
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrientationInformation;
