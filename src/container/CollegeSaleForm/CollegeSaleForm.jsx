import React, { useState, useCallback, useRef } from "react";
import { Formik, Form } from "formik";
import { useLocation } from "react-router-dom";
import clgActualSaleValidationSchema from "../../components/CollegSaleFormComponents/CollegeActualSaleValidationSchema";

import styles from "./CollegeSaleForm.module.css";

import ApplicationSaleDetails from "../../components/CollegSaleFormComponents/ApplicationDetails/ApplicationSaleDetails";
import PersonalInformation from "../../components/CollegSaleFormComponents/PersonalInformation/PersonalInformation";
import ParentInformation from "../../components/CollegSaleFormComponents/ParentInformation/ParentInformation";
import OrientationInformation from "../../components/CollegSaleFormComponents/OrientationInformation/OrientaionInformation";
import AddressInformation from "../../components/CollegSaleFormComponents/AddressInformation/AddressInformation";
import ConcessionInformation from "../../components/CollegSaleFormComponents/ConcessionInformation/ConcessionInformation";
import ExtraConcession from "../../components/CollegSaleFormComponents/ExtraConcession/ExtraConcession";
import AcademicInformation from "../../components/CollegSaleFormComponents/AcademicInformation/AcademicInformation";
import PaymentPopup from "../../widgets/PaymentPopup/whole-payment-popup/PaymentPopup.jsx";

import leftArrowBlueColor from "../../assets/leftArrowBlueColor";
import applicationSaleicon from "../../assets/applicationSaleicon";
import Button from "../../widgets/Button/Button";
import Popup from "../../widgets/Popup/Popup";

const CollegeSalePage = () => {
  const location = useLocation();
  const applicationData = location.state?.applicationData;
  const [joiningClass, setJoiningClass] = useState("");
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [formValues, setFormValues] = useState(null);
  const [academicFormValues, setAcademicFormValues] = useState(null);
  
  // State to store data from ApplicationSaleDetails
  const [applicationDetailsData, setApplicationDetailsData] = useState(null);
  
  // Ref to store formik instance for stable callback
  const formikRef = useRef(null);

  // All form fields initial values
  const initialValues = {
    firstName: "",
    surName: "",
    gender: "",
    genderId: null, // Backend ID for gender
    aaparNo: "",
    dob: "",
    aadharCardNo: "",
    quotaAdmissionReferredBy: "",
    quotaId: null, // Backend ID for quota
    employeeId: "",
    admissionType: "",
    appTypeId: null, // Backend ID for admission type

    // Parent Information
    fatherName: "",
    mobileNumber: "",
    email: "",
    fatherSector: "", // Display label for father sector
    fatherSectorId: null, // Backend ID for father sector
    fatherOccupation: "", // Display label for father occupation
    fatherOccupationId: null, // Backend ID for father occupation
    fatherOther: "",
    motherName: "",
    motherSector: "",
    motherSectorId: null, // Backend ID for mother sector
    motherOccupation: "",
    motherOccupationId: null, // Backend ID for mother occupation
    motherOther: "",

    // Orientation
    academicYear: "",
    academicYearId: null, // Backend ID for academic year
    branchName: "",
    branchId: null, // Backend ID for branch (same as campusId)
    branchType: "",
    orientationName: "",
    orientationId: null, // Backend ID for orientation
    city: "",
    cityId: null, // Backend ID for city
    campusName: "",
    campusId: null, // Backend ID for campus/branch
    joiningClass: "",
    classId: null, // Backend ID for class
    joiningClassId: null, // Backend ID for joining class (same as classId)
    studentType: "",
    studentTypeId: null, // Backend ID for student type

    // Academic
    hallTicketNo: "",
    schoolState: "",
    schoolStateId: null, // Backend ID for school state
    schoolDistrict: "",
    schoolDistrictId: null, // Backend ID for school district
    schoolType: "",
    schoolTypeId: null, // Backend ID for school type
    schoolName: "",
    tenthHallTicketNo: "",
    interFirstYearHallTicketNo: "",
    interHallTicketNo: "",
    clgState: "",
    preCollegeStateId: null, // Backend ID for college state
    clgDistrict: "",
    preCollegeDistrictId: null, // Backend ID for college district
    clgType: "",
    preCollegeTypeId: null, // Backend ID for college type
    collegeName: "",
    scoreAppNo: "",
    scoreMarks: "",
    foodType: "",
    foodTypeId: null, // Backend ID for food type
    bloodGroup: "",
    bloodGroupId: null, // Backend ID for blood group
    caste: "",
    casteId: null, // Backend ID for caste
    religion: "",
    religionId: null, // Backend ID for religion

    // Address
    doorNo: "",
    streetName: "",
    landmark: "",
    area: "",
    pincode: "",
    state: "",
    stateId: null, // Backend ID for state
    district: "",
    districtId: null, // Backend ID for district
    mandal: "",
    mandalId: null, // Backend ID for mandal
    cityAddress: "",
    gpin: "",

    // Concession
    firstYearConcession: "",
    firstYearConcessionTypeId: null, // Backend ID for "1st year" concession type
    secondYearConcession: "",
    secondYearConcessionTypeId: null, // Backend ID for "2nd year" concession type
    referredBy: "",
    description: "",
    authorizedBy: "",
    concessionReason: "",
    concessionReasonId: null, // Backend ID for concession reason

    siblings: []
  };

  // API Call Function (Will replace placeholder)
  const handleSubmitAPI = async (values) => {
    console.log("📤 Final Submit API Payload:", values);

    // TODO: Replace this with your actual POST API call
    alert("API submitted successfully!");
  };

  // Stable callback that uses ref to access formik
  const handleDataLoaded = useCallback((data) => {
    setApplicationDetailsData((prevData) => {
      // Only update if data actually changed
      if (prevData && JSON.stringify(prevData) === JSON.stringify(data)) {
        return prevData;
      }
      return data;
    });
    // Pre-populate Formik values if not already set
    if (formikRef.current) {
      // Set academic year and ID
      if (data.academicYear && !formikRef.current.values.academicYear) {
        formikRef.current.setFieldValue("academicYear", data.academicYear);
      }
      if (data.academicYearId !== null && data.academicYearId !== undefined && !formikRef.current.values.academicYearId) {
        console.log("✅ Setting academicYearId in Formik (for backend):", data.academicYearId);
        formikRef.current.setFieldValue("academicYearId", data.academicYearId);
      } else if (data.academicYearId === null || data.academicYearId === undefined) {
        console.warn("⚠️ academicYearId is null/undefined - check API response");
      }
      
      // Set campus name and ID
      if (data.campusName && !formikRef.current.values.campusName) {
        formikRef.current.setFieldValue("campusName", data.campusName);
      }
      if (data.campusId !== null && data.campusId !== undefined && !formikRef.current.values.campusId) {
        console.log("✅ Setting campusId in Formik (for backend):", data.campusId);
        formikRef.current.setFieldValue("campusId", data.campusId);
        formikRef.current.setFieldValue("branchId", data.campusId); // Also set branchId
      } else if (data.campusId === null || data.campusId === undefined) {
        console.warn("⚠️ campusId is null/undefined - check API response");
      }
      
      // Set city name and ID
      if (data.cityName && !formikRef.current.values.city) {
        formikRef.current.setFieldValue("city", data.cityName);
      }
      if (data.cityId !== null && data.cityId !== undefined && !formikRef.current.values.cityId) {
        console.log("✅ Setting cityId in Formik (for backend):", data.cityId);
        formikRef.current.setFieldValue("cityId", data.cityId);
      }
      
      // Log final Formik values to verify IDs are stored
      console.log("📋 Formik values after setting IDs:", {
        academicYear: formikRef.current.values.academicYear,
        academicYearId: formikRef.current.values.academicYearId,
        campusName: formikRef.current.values.campusName,
        campusId: formikRef.current.values.campusId,
        branchId: formikRef.current.values.branchId,
        city: formikRef.current.values.city,
        cityId: formikRef.current.values.cityId
      });
    }
  }, []);

  return (
    <>
    <Formik
      initialValues={initialValues}
      validationSchema={clgActualSaleValidationSchema()}
      onSubmit={(values) => {
        // Popup YES triggers actual POST
        handleSubmitAPI(values);
      }}
    >
      {(formik) => {
        // Store formik instance in ref
        formikRef.current = formik;

        return (
          <Form className={styles.clgSalePageWrapper}>
            <ApplicationSaleDetails 
              saleName={"Sale"}
              onDataLoaded={handleDataLoaded}
            />

          <div className={styles.clgAppSaleFormMiddleSection}>
            <PersonalInformation />
            <ParentInformation />
            <OrientationInformation
              initialAcademicYear={applicationDetailsData?.academicYear}
              initialAcademicYearId={applicationDetailsData?.academicYearId}
              initialCampusName={applicationDetailsData?.campusName}
              initialCampusId={applicationDetailsData?.campusId}
            />
            <AcademicInformation joiningClass={formik.values.joiningClass} />
            <AddressInformation />
            <ConcessionInformation />
            <ExtraConcession />
          </div>

          <div className={styles.clgAppSaleButtons}>
            <Button
              buttonname={"Back"}
              variant={"secondaryWithExtraPadding"}
              lefticon={leftArrowBlueColor}
              type="button"
            />

            {/* Application Sale Trigger */}
            <Button
              buttonname={"Application Sale"}
              variant={"primary"}
              lefticon={applicationSaleicon}
              type="button"
              onClick={() => {
                // Store all form values (make a deep copy to ensure latest state)
                const values = JSON.parse(JSON.stringify(formik.values));
                
                // Log concession data before passing to PaymentPopup
                console.log('📋 ===== COLLEGE SALE FORM VALUES (Before PaymentPopup) =====');
                console.log('Concession Data:', {
                  firstYearConcession: values.firstYearConcession,
                  firstYearConcessionTypeId: values.firstYearConcessionTypeId,
                  secondYearConcession: values.secondYearConcession,
                  secondYearConcessionTypeId: values.secondYearConcessionTypeId,
                  concessionReason: values.concessionReason,
                  authorizedBy: values.authorizedBy,
                  referredBy: values.referredBy,
                  description: values.description,
                });
                console.log('============================================================');
                
                // Separate academic/orientation data (collegeAcademicFormData)
                // Include both labels (for display) and IDs (for backend)
                const academicData = {
                  // Labels (for display/logging)
                  academicYear: values.academicYear || "",
                  branchName: values.branchName || "",
                  branchType: values.branchType || "",
                  orientationName: values.orientationName || "",
                  city: values.city || "",
                  joiningClass: values.joiningClass || "",
                  // IDs (for backend submission)
                  academicYearId: values.academicYearId || 0,
                  joiningClassId: values.joiningClassId || values.classId || 0,
                  branchId: values.branchId || values.campusId || 0,
                  studentTypeId: values.studentTypeId || 0,
                  cityId: values.cityId || 0,
                  orientationId: values.orientationId || 0,
                  courseNameId: values.orientationId || 0,
                };
                
                // Store all form data for college application sale (includes all concession fields)
                setFormValues(values);
                setAcademicFormValues(academicData);
                
                // Open payment popup (validation will be handled in the popup if needed)
                setShowPaymentPopup(true);
              }}
            />
          </div>

          {/* POPUP */}
          <Popup
            isOpen={isPopupOpen}
            onClose={() => setIsPopupOpen(false)}
            onConfirm={() => {
              setIsPopupOpen(false);
              formik.handleSubmit(); // triggers POST API
            }}
          />
          </Form>
        );
      }}
    </Formik>

    {/* Payment Popup */}
    {showPaymentPopup && (
      <PaymentPopup
        onClose={() => setShowPaymentPopup(false)}
        title="Complete Application Sale & Confirmation"
        formData={formValues || {}}
        siblings={formValues?.siblings || []}
        detailsObject={applicationData}
        type="college"
        collegeFormData={formValues}
        collegeAcademicFormData={academicFormValues}
        saleType="regular"
      />
    )}
    </>
  );
};

export default CollegeSalePage;
